// Evolution Engine · analysis & diagnostics over the live architecture graph.

import type { OperationId, World } from "../../core/types";
import { byKind, entitiesOf, linksOf, totalCapacity } from "../../core/world";
import { OPERATIONS } from "../intelligence/operations";

export type FindingCode =
  | "cycle"
  | "process_error"
  | "not_connected"
  | "missing_tool"
  | "missing_agent"
  | "single_agent"
  | "capacity"
  | "orphan"
  | "robustness";

export type Severity = "high" | "medium" | "low";

export interface Finding {
  id: string;
  code: FindingCode;
  severity: Severity;
  title: string;
  detail: string;
  refs: string[];
  operations?: OperationId[];
  conditional?: boolean;
}

export function findCycles(w: World): string[][] {
  const next = new Map<string, string[]>();
  for (const l of Object.values(w.links)) {
    if (l.type !== "depends") continue;
    next.set(l.from, [...(next.get(l.from) ?? []), l.to]);
  }
  const cycles: string[][] = [];
  const state = new Map<string, 1 | 2>();
  const stack: string[] = [];
  const visit = (n: string) => {
    state.set(n, 1);
    stack.push(n);
    for (const m of next.get(n) ?? []) {
      if (state.get(m) === 1) cycles.push(stack.slice(stack.indexOf(m)));
      else if (!state.get(m)) visit(m);
    }
    stack.pop();
    state.set(n, 2);
  };
  for (const n of next.keys()) if (!state.get(n)) visit(n);
  return cycles;
}

const RANK: Record<Severity, number> = { high: 0, medium: 1, low: 2 };

export function analyzeArchitecture(w: World): Finding[] {
  const out: Finding[] = [];
  const name = (id: string) => w.entities[id]?.name ?? id;
  const processes = byKind(w, "process");
  const agents = byKind(w, "agent");
  const tools = byKind(w, "tool");

  for (const c of findCycles(w)) {
    out.push({
      id: `cycle:${c.join(">")}`,
      code: "cycle",
      severity: "high",
      title: "Цикл зависимостей процессов",
      detail: `Процессы ждут друг друга: ${c.map(name).join(" → ")}`,
      refs: c,
    });
  }
  for (const p of processes.filter((p) => p.state === "ERROR")) {
    out.push({
      id: `err:${p.id}`,
      code: "process_error",
      severity: "high",
      title: `Ошибка процесса «${p.name}»`,
      detail: p.process!.error ?? "Неизвестная причина",
      refs: [p.id],
    });
  }
  for (const p of processes.filter((p) => p.state === "NOT_CONNECTED")) {
    out.push({
      id: `nc:${p.id}`,
      code: "not_connected",
      severity: "medium",
      title: `«${p.name}» не может выполниться`,
      detail: p.process!.waitReason ?? "Нет подключения",
      refs: [p.id],
    });
  }

  const usedOps = new Set(processes.map((p) => p.process!.operation));
  const sole = new Map<string, OperationId[]>(); // agentId → capabilities nobody else has
  for (const op of usedOps) {
    const def = OPERATIONS[op];
    const users = processes.filter((p) => p.process!.operation === op);
    if (!def.connector && !tools.some((t) => t.tool!.operation === op)) {
      out.push({
        id: `tool:${op}`,
        code: "missing_tool",
        severity: "high",
        title: `Нет инструмента «${def.label}»`,
        detail: `${users.length} процесс(ов) требуют эту способность`,
        refs: users.map((u) => u.id),
        operations: [op],
      });
    }
    const capable = agents.filter((a) => a.agent!.capabilities.includes(op));
    if (capable.length === 0) {
      out.push({
        id: `agent0:${op}`,
        code: "missing_agent",
        severity: "high",
        title: `Нет агента для «${def.label}»`,
        detail: "Задачи этого типа навсегда останутся в WAITING",
        refs: users.map((u) => u.id),
        operations: [op],
      });
    } else if (capable.length === 1) {
      sole.set(capable[0].id, [...(sole.get(capable[0].id) ?? []), op]);
    }
  }
  for (const [agentId, ops] of sole) {
    const users = processes.filter((p) => ops.includes(p.process!.operation));
    out.push({
      id: `spof:${agentId}`,
      code: "single_agent",
      severity: "medium",
      title: `Единая точка отказа: ${name(agentId)}`,
      detail: `Только этот агент умеет: ${ops.map((o) => OPERATIONS[o].label.toLowerCase()).join(", ")} (зависимых процессов: ${users.length})`,
      refs: [agentId, ...users.map((u) => u.id)],
      operations: ops,
    });
  }

  const demand = processes.filter((p) => p.process!.launched && p.state !== "COMPLETED" && p.state !== "ERROR").length;
  const cap = totalCapacity(w);
  if (demand > cap) {
    out.push({
      id: "capacity",
      code: "capacity",
      severity: "medium",
      title: "Нехватка вычислительных слотов",
      detail: `Запущено задач: ${demand}, слотов: ${cap}`,
      refs: byKind(w, "compute").map((c) => c.id),
    });
  }

  for (const e of entitiesOf(w)) {
    if (!["knowledge", "module", "data"].includes(e.kind) || linksOf(w, e.id).length) continue;
    out.push({
      id: `orphan:${e.id}`,
      code: "orphan",
      severity: "low",
      title: `Изолированный объект «${e.name}»`,
      detail: "Не связан с нейротканью и не участвует в выводах",
      refs: [e.id],
    });
  }

  if (!out.length) {
    out.push({
      id: "robustness",
      code: "robustness",
      severity: "low",
      conditional: true,
      title: "Условная проблема: нет запаса мощности",
      detail: "Демонстрационный сценарий: при пиковой нагрузке слотов может не хватить",
      refs: byKind(w, "compute").map((c) => c.id),
    });
  }

  return out.sort((a, b) => RANK[a.severity] - RANK[b.severity]);
}
