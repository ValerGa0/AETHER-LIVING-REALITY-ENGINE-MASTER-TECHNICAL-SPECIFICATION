// Autonomous Mechanics — a pure step function over the world.
// (world, runtime, dt) → events. The same function drives live reality and sandbox simulations.

import type { Entity, EventDraft, Op, World } from "../../core/types";
import { applyOps, byKind, entitiesOf, findDomain, totalCapacity } from "../../core/world";
import { linkIdOf, makeId } from "../../core/rng";
import { KIND_META } from "../../core/meta";
import { executeOperation, OPERATIONS } from "./operations";

export interface Runtime {
  elapsed: Map<string, number>;
}

export const createRuntime = (): Runtime => ({ elapsed: new Map() });

const ENGINE = "Intelligence Engine";

/** Explicit inputs plus the latest outputs of dependency processes (pipeline semantics). */
export function collectInputs(world: World, proc: Entity): Entity[] {
  const spec = proc.process!;
  const ids = [...spec.inputs];
  for (const dep of spec.dependencies) {
    const d = world.entities[dep];
    if (d?.process) ids.push(...d.process.outputs.slice(-1));
  }
  return [...new Set(ids)].map((id) => world.entities[id]).filter(Boolean);
}

export function findTool(world: World, operation: string): Entity | null {
  const tools = byKind(world, "tool").filter((t) => t.tool?.operation === operation);
  return tools.sort((a, b) => b.createdAt - a.createdAt)[0] ?? null;
}

export function liveProgress(world: World, runtime: Runtime, id: string): number {
  const p = world.entities[id];
  if (!p?.process) return 0;
  if (p.state === "COMPLETED") return 1;
  const def = OPERATIONS[p.process.operation];
  const frac = p.state === "ACTIVE" ? Math.min(1, (runtime.elapsed.get(id) ?? 0) / def.stepMs) : 0;
  return Math.min(1, (p.process.step + frac) / def.steps.length);
}

export function stepSimulation(world: World, runtime: Runtime, dt: number): EventDraft[] {
  let w = world;
  const drafts: EventDraft[] = [];
  const emit = (d: EventDraft) => {
    w = applyOps(w, d.ops);
    drafts.push(d);
  };

  // Release agents whose process vanished or is no longer running.
  for (const a of byKind(w, "agent")) {
    const pid = a.agent!.processId;
    if (pid && w.entities[pid]?.state !== "ACTIVE") {
      emit({
        actor: ENGINE,
        category: "process",
        title: `${a.name} освободился`,
        refs: [a.id],
        ops: [{ op: "patch", id: a.id, patch: { state: "IDLE", agent: { processId: null } } }],
      });
    }
  }

  const queue = byKind(w, "process")
    .filter((p) => p.process!.launched && p.state !== "COMPLETED" && p.state !== "ERROR")
    .sort((a, b) => (a.state === "ACTIVE" ? -1 : 0) - (b.state === "ACTIVE" ? -1 : 0) || a.createdAt - b.createdAt);

  for (const { id } of queue) {
    const p = w.entities[id];
    const spec = p.process!;
    const def = OPERATIONS[spec.operation];
    const fail = (message: string) => {
      runtime.elapsed.delete(id);
      const ops: Op[] = [{ op: "patch", id, patch: { state: "ERROR", process: { error: message, waitReason: null, agentId: null } } }];
      if (spec.agentId && w.entities[spec.agentId]?.agent?.processId === id) {
        ops.push({ op: "patch", id: spec.agentId, patch: { state: "IDLE", agent: { processId: null } } });
      }
      emit({ actor: ENGINE, category: "process", title: `Ошибка «${p.name}»: ${message}`, refs: [id, ...(spec.agentId ? [spec.agentId] : [])], ops });
    };
    const wait = (state: "WAITING" | "NOT_CONNECTED", reason: string) => {
      if (p.state === state && spec.waitReason === reason) return;
      emit({
        actor: ENGINE,
        category: "process",
        title: `«${p.name}» → ${state === "WAITING" ? "WAITING" : "NOT CONNECTED"}: ${reason}`,
        refs: [id],
        ops: [{ op: "patch", id, patch: { state, process: { waitReason: reason } } }],
      });
    };

    const missing = [...spec.inputs, ...spec.dependencies].filter((x) => !w.entities[x]);
    if (missing.length) {
      fail(`Удалены входы или зависимости: ${missing.join(", ")}`);
      continue;
    }

    if (p.state === "ACTIVE") {
      const agent = spec.agentId ? w.entities[spec.agentId] : undefined;
      if (!agent?.agent) {
        runtime.elapsed.delete(id);
        wait("WAITING", "Агент удалён, ищем замену");
        continue;
      }
      const elapsed = (runtime.elapsed.get(id) ?? 0) + dt * agent.agent.speed;
      if (elapsed < def.stepMs) {
        runtime.elapsed.set(id, elapsed);
        continue;
      }
      runtime.elapsed.set(id, 0);
      const step = spec.step + 1;
      if (spec.faultInjection && step === Math.ceil(def.steps.length / 2)) {
        fail("Симулированный сбой (fault injection)");
        continue;
      }
      if (step < def.steps.length) {
        emit({
          actor: agent.name,
          category: "process",
          title: `«${p.name}» · шаг ${step}/${def.steps.length}: ${def.steps[step - 1]}`,
          refs: [id, agent.id],
          ops: [{ op: "patch", id, patch: { process: { step } } }],
        });
        continue;
      }
      // Final step: run the real computation.
      try {
        const tool = spec.toolId ? (w.entities[spec.toolId] ?? null) : findTool(w, spec.operation);
        const out = executeOperation({ process: p, inputs: collectInputs(w, p), tool });
        const home = out.kind === "knowledge" ? findDomain(w, "memory")?.id : p.domainId;
        const result: Entity = {
          id: makeId(KIND_META[out.kind].prefix),
          kind: out.kind,
          name: out.name,
          state: "COMPLETED",
          domainId: home ?? p.domainId,
          purpose: out.purpose,
          createdAt: Date.now(),
          synthetic: true,
          payload: out.payload,
        };
        const ops: Op[] = [
          { op: "add", entity: result },
          { op: "link", link: { id: linkIdOf("produces", id, result.id), type: "produces", from: id, to: result.id, createdAt: Date.now() } },
          {
            op: "patch",
            id,
            patch: { state: "COMPLETED", process: { step: def.steps.length, outputs: [...spec.outputs, result.id], runs: spec.runs + 1, waitReason: null, error: null, launched: false } },
          },
          { op: "patch", id: agent.id, patch: { state: "IDLE", agent: { processId: null, completed: agent.agent.completed + 1 } } },
        ];
        if (tool?.tool) ops.push({ op: "patch", id: tool.id, patch: { tool: { uses: tool.tool.uses + 1 } } });
        runtime.elapsed.delete(id);
        emit({ actor: agent.name, category: "process", title: `«${p.name}» завершён → ${result.name}`, refs: [id, result.id, agent.id], ops });
      } catch (err) {
        fail((err as Error).message);
      }
      continue;
    }

    // Not yet running — check what it is waiting for.
    const pending = spec.dependencies.filter((d) => w.entities[d].state !== "COMPLETED");
    if (pending.length) {
      const names = pending.map((d) => `«${w.entities[d].name}»`).join(", ");
      wait("WAITING", `Ожидает завершения: ${names}`);
      continue;
    }
    // For external operations the connector is the tool.
    const tool = def.connector ? (byKind(w, "connector").find((c) => c.connector!.connected) ?? null) : findTool(w, spec.operation);
    if (!tool) {
      wait("NOT_CONNECTED", def.connector ? "Внешний коннектор не подключён" : `Нет инструмента для операции «${def.label}»`);
      continue;
    }
    const capacity = totalCapacity(w);
    const active = entitiesOf(w).filter((e) => e.kind === "process" && e.state === "ACTIVE").length;
    if (active >= capacity) {
      wait("WAITING", `Нет свободных вычислительных слотов (${active}/${capacity})`);
      continue;
    }
    const agent = byKind(w, "agent")
      .filter((a) => !a.agent!.processId && a.agent!.capabilities.includes(spec.operation))
      .sort((a, b) => a.agent!.completed - b.agent!.completed)[0];
    if (!agent) {
      const exists = byKind(w, "agent").some((a) => a.agent!.capabilities.includes(spec.operation));
      wait("WAITING", exists ? "Все подходящие агенты заняты" : "Нет агента с нужной способностью");
      continue;
    }

    runtime.elapsed.set(id, 0);
    const now = Date.now();
    const inputs = collectInputs(w, p);
    const ops: Op[] = [
      { op: "patch", id, patch: { state: "ACTIVE", process: { agentId: agent.id, toolId: tool.id, waitReason: null, error: null, step: 0 } } },
      { op: "patch", id: agent.id, patch: { state: "ACTIVE", agent: { processId: id } } },
      { op: "link", link: { id: linkIdOf("executes", agent.id, id), type: "executes", from: agent.id, to: id, createdAt: now } },
      { op: "link", link: { id: linkIdOf("uses", tool.id, id), type: "uses", from: tool.id, to: id, createdAt: now } },
    ];
    for (const inp of inputs) {
      const lid = linkIdOf("feeds", inp.id, id);
      if (!w.links[lid]) ops.push({ op: "link", link: { id: lid, type: "feeds", from: inp.id, to: id, createdAt: now } });
    }
    emit({ actor: ENGINE, category: "process", title: `${agent.name} принял «${p.name}»`, refs: [id, agent.id, tool.id], ops });
  }

  return drafts;
}
