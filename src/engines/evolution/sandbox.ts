// Evolution Engine · proposals, isolated prototypes and verification.
// Nothing here ever touches the live world: a prototype is an immutable fork of it.

import type { Op, World } from "../../core/types";
import { applyOps, byKind, entitiesOf, findDomain, totalCapacity } from "../../core/world";
import { linkIdOf } from "../../core/rng";
import { createRuntime, stepSimulation } from "../intelligence/scheduler";
import { draftAgent, draftCompute, draftTool } from "../intelligence/factory";
import { OPERATIONS, similarity } from "../intelligence/operations";
import { analyzeArchitecture, findCycles, type Finding } from "./analyzer";

export interface Proposal {
  findingId: string;
  title: string;
  rationale: string;
  changes: string[];
  ops: Op[];
}

const AGENT_NAMES = ["Nova", "Sol", "Echo", "Iris", "Atlas", "Mira", "Kepler", "Noor"];

function freshAgentName(w: World) {
  const used = new Set(byKind(w, "agent").map((a) => a.name));
  return AGENT_NAMES.find((n) => !used.has(n)) ?? `Агент ${used.size + 1}`;
}

export function proposeFor(w: World, f: Finding): Proposal | null {
  const base = { findingId: f.id };
  const computeFix = (title: string, rationale: string): Proposal => {
    const d = draftCompute(w, { name: `CPU-резерв ${byKind(w, "compute").length + 1}`, capacity: 1 });
    return { ...base, title, rationale, changes: [`+ ${d.entity.name} (1 слот)`], ops: d.draft.ops };
  };

  switch (f.code) {
    case "capacity":
    case "robustness":
      return computeFix("Добавить резервный вычислительный узел", "Дополнительный слот сокращает ожидание и даёт запас при пиках.");

    case "missing_tool": {
      const op = f.operations![0];
      const d = draftTool(w, { name: `${OPERATIONS[op].label} (восстановленный)`, operation: op, formula: "x" });
      return { ...base, title: "Создать недостающий инструмент", rationale: "Без инструмента процессы остаются NOT CONNECTED.", changes: [`+ инструмент «${d.entity.name}»`], ops: d.draft.ops };
    }

    case "missing_agent":
    case "single_agent": {
      const ops = f.operations!;
      const labels = ops.map((o) => OPERATIONS[o].label).join(", ");
      const name = freshAgentName(w);
      const d = draftAgent(w, { name, role: `Резерв: ${labels}`, capabilities: ops, speed: 1.1 });
      return {
        ...base,
        title: `Ввести резервного агента «${name}»`,
        rationale: "Дублирование способностей устраняет единую точку отказа и разгружает очередь.",
        changes: [`+ агент ${name} [${labels}]`],
        ops: d.draft.ops,
      };
    }

    case "process_error": {
      const p = w.entities[f.refs[0]];
      if (!p?.process) return null;
      const changes: string[] = [];
      const ops: Op[] = [];
      let inputs = p.process.inputs.filter((i) => w.entities[i]);
      if (inputs.length < p.process.inputs.length) {
        const sub = byKind(w, "data").find((d) => !inputs.includes(d.id));
        if (sub) {
          inputs = [...inputs, sub.id];
          ops.push({ op: "link", link: { id: linkIdOf("feeds", sub.id, p.id), type: "feeds", from: sub.id, to: p.id, createdAt: Date.now() } });
          changes.push(`~ подставить вход «${sub.name}» вместо удалённого`);
        }
      }
      if (p.process.faultInjection) changes.push("~ отключить fault injection");
      changes.push("~ перезапустить процесс с чистого состояния");
      ops.push({
        op: "patch",
        id: p.id,
        patch: {
          state: "WAITING",
          process: { inputs, dependencies: p.process.dependencies.filter((d) => w.entities[d]), faultInjection: false, error: null, step: 0, launched: true, waitReason: "Перезапуск после диагностики" },
        },
      });
      return { ...base, title: `Восстановить «${p.name}»`, rationale: "Устранить причину сбоя и повторить выполнение под контролем.", changes, ops };
    }

    case "not_connected": {
      const p = w.entities[f.refs[0]];
      if (!p?.process) return null;
      const def = OPERATIONS[p.process.operation];
      if (def.connector) {
        const c = byKind(w, "connector")[0];
        if (!c) return null;
        return {
          ...base,
          title: `Включить DEMO-эмуляцию «${c.name}»`,
          rationale: "Реальная внешняя модель недоступна; эмулятор позволяет проверить конвейер. Результаты будут помечены как эмуляция.",
          changes: [`~ ${c.name}: NOT CONNECTED → DEMO`],
          ops: [{ op: "patch", id: c.id, patch: { state: "DEMO", connector: { connected: true } } }],
        };
      }
      return proposeFor(w, { ...f, code: "missing_tool", operations: [p.process.operation] });
    }

    case "orphan": {
      const e = w.entities[f.refs[0]];
      if (!e) return null;
      let ranked = entitiesOf(w)
        .filter((o) => o.id !== e.id && (o.kind === "knowledge" || o.kind === "data"))
        .map((o) => ({ o, s: similarity(e, o) }))
        .sort((a, b) => b.s - a.s);
      ranked = ranked.filter((r) => r.s > 0).slice(0, 2).length ? ranked.filter((r) => r.s > 0).slice(0, 2) : ranked.slice(0, 1);
      if (!ranked.length) return null;
      return {
        ...base,
        title: `Вплести «${e.name}» в нейроткань`,
        rationale: "Связи построены по пересечению понятий (семантическое сходство).",
        changes: ranked.map((r) => `+ связь с «${r.o.name}» (сходство ${(r.s * 100).toFixed(0)}%)`),
        ops: ranked.map((r) => ({ op: "link", link: { id: linkIdOf("relates", e.id, r.o.id), type: "relates", from: e.id, to: r.o.id, createdAt: Date.now() } })),
      };
    }

    case "cycle": {
      const [a] = f.refs;
      const l = Object.values(w.links).find((l) => l.type === "depends" && l.to === a && f.refs.includes(l.from));
      const p = w.entities[a];
      if (!l || !p?.process) return null;
      return {
        ...base,
        title: "Разорвать цикл зависимостей",
        rationale: "Удаляется одно ребро, замыкающее цикл.",
        changes: [`− зависимость «${w.entities[l.from]?.name}» → «${p.name}»`],
        ops: [
          { op: "unlink", id: l.id },
          { op: "patch", id: a, patch: { process: { dependencies: p.process.dependencies.filter((d) => d !== l.from) } } },
        ],
      };
    }
  }
}

export function buildPrototype(w: World, p: Proposal): World {
  return applyOps(w, p.ops);
}

// ---------------------------------------------------------------- simulation

export interface SimMetrics {
  completed: number;
  errors: number;
  blocked: number;
  seconds: number;
  capacity: number;
  findings: number;
}

/** Launch every unfinished process inside a fork of the world and run the scheduler on virtual time. */
export function simulateWorld(world: World, horizonMs = 90_000): SimMetrics {
  let w = world;
  const reset: Op[] = [];
  for (const a of byKind(w, "agent")) reset.push({ op: "patch", id: a.id, patch: { state: "IDLE", agent: { processId: null } } });
  for (const p of byKind(w, "process")) {
    if (p.state === "COMPLETED") continue;
    reset.push({ op: "patch", id: p.id, patch: { state: "WAITING", process: { launched: true, step: 0, error: null, agentId: null, waitReason: null } } });
  }
  w = applyOps(w, reset);
  const targets = byKind(w, "process").filter((p) => p.state !== "COMPLETED").map((p) => p.id);
  const runtime = createRuntime();
  const dt = 400;
  let t = 0;
  for (; t < horizonMs; t += dt) {
    const drafts = stepSimulation(w, runtime, dt);
    w = applyOps(w, drafts.flatMap((d) => d.ops));
    const pending = targets.filter((id) => ["ACTIVE", "WAITING"].includes(w.entities[id]?.state ?? ""));
    const running = targets.some((id) => w.entities[id]?.state === "ACTIVE");
    if (!pending.length || (!running && !drafts.length && t > 4000)) break;
  }
  const states = targets.map((id) => w.entities[id]?.state);
  return {
    completed: states.filter((s) => s === "COMPLETED").length,
    errors: states.filter((s) => s === "ERROR").length,
    blocked: states.filter((s) => s === "WAITING" || s === "NOT_CONNECTED").length,
    seconds: Math.round(t / 100) / 10,
    capacity: totalCapacity(world),
    findings: analyzeArchitecture(world).length,
  };
}

// ---------------------------------------------------------------- checks

export type CheckStatus = "pending" | "running" | "pass" | "warn" | "fail";

export interface Check {
  id: string;
  title: string;
  status: CheckStatus;
  detail: string;
}

export interface CheckContext {
  base: World;
  proto: World;
  proposal: Proposal;
  baseSim?: SimMetrics;
  protoSim?: SimMetrics;
}

interface CheckDef {
  id: string;
  title: string;
  run: (ctx: CheckContext) => { status: CheckStatus; detail: string };
}

export const CHECKS: CheckDef[] = [
  {
    id: "schema",
    title: "Структурная целостность",
    run: ({ proto }) => {
      const list = entitiesOf(proto);
      const bad = list.filter((e) => !e.id || !e.kind || !e.name || !e.state);
      return bad.length
        ? { status: "fail", detail: `Неполные объекты: ${bad.length}` }
        : { status: "pass", detail: `${list.length} объектов с уникальными ID и состояниями` };
    },
  },
  {
    id: "refs",
    title: "Ссылочная целостность и зависимости",
    run: ({ proto }) => {
      const broken = Object.values(proto.links).filter((l) => !proto.entities[l.from] || !proto.entities[l.to]).length;
      const missing = byKind(proto, "process").filter(
        (p) => p.state !== "COMPLETED" && [...p.process!.inputs, ...p.process!.dependencies].some((i) => !proto.entities[i]),
      ).length;
      return broken || missing
        ? { status: "fail", detail: `Битых связей: ${broken}, процессов с потерянными входами: ${missing}` }
        : { status: "pass", detail: `${Object.keys(proto.links).length} связей проверено` };
    },
  },
  {
    id: "cycles",
    title: "Ацикличность зависимостей",
    run: ({ proto }) => {
      const c = findCycles(proto).length;
      return c ? { status: "fail", detail: `Обнаружено циклов: ${c}` } : { status: "pass", detail: "Циклов нет" };
    },
  },
  {
    id: "safety",
    title: "Изоляция и обратная совместимость",
    run: ({ base, proto, proposal }) => {
      const removed = Object.keys(base.entities).filter((id) => !proto.entities[id]);
      const core = byKind(base, "domain").filter((d) => d.protected && !findDomain(proto, d.domain!.archetype));
      if (core.length || removed.length) return { status: "fail", detail: `Изменение удаляет объекты: ${removed.join(", ")}` };
      return { status: "pass", detail: `${proposal.ops.length} операций, основная система не изменялась` };
    },
  },
  {
    id: "load",
    title: "Симуляция нагрузки в песочнице",
    run: (ctx) => {
      ctx.baseSim = simulateWorld(ctx.base);
      ctx.protoSim = simulateWorld(ctx.proto);
      const a = ctx.baseSim;
      const b = ctx.protoSim;
      const detail = `Завершено ${a.completed} → ${b.completed}, ошибок ${a.errors} → ${b.errors}, время ${a.seconds}с → ${b.seconds}с`;
      if (b.completed < a.completed || b.errors > a.errors) return { status: "fail", detail };
      const better = b.completed > a.completed || b.errors < a.errors || b.seconds < a.seconds;
      return { status: better ? "pass" : "warn", detail: better ? detail : `${detail} — без измеримого ускорения` };
    },
  },
  {
    id: "resolve",
    title: "Проблема устранена",
    run: ({ proto, proposal }) => {
      const left = analyzeArchitecture(proto).some((f) => f.id === proposal.findingId && !f.conditional);
      return left
        ? { status: "warn", detail: "Диагностика всё ещё видит проблему (может требовать выполнения процессов)" }
        : { status: "pass", detail: "Повторная диагностика прототипа не находит проблему" };
    },
  },
];
