// Factory — turns intentions ("create X", "launch Y") into event drafts.
// Also used to build holographic previews before anything is committed.

import type { Entity, EntityKind, EventDraft, Link, LinkType, OperationId, Op, World } from "../../core/types";
import { byKind, entitiesOf, findDomain, linksOf } from "../../core/world";
import { hashString, linkIdOf, makeId } from "../../core/rng";
import { ARCHETYPE_META, KIND_META, LINK_META } from "../../core/meta";
import { findFreeDomainPosition } from "../reality/layout";
import { generateSeries, OPERATIONS, similarity, type SeriesShape } from "./operations";

const USER = "Пользователь";

export interface Draft {
  entity: Entity;
  links: Link[];
  draft: EventDraft;
}

function make(kind: EntityKind, fields: Partial<Entity> & { name: string }, id?: string): Entity {
  return {
    id: id ?? makeId(KIND_META[kind].prefix),
    kind,
    state: "IDLE",
    domainId: null,
    purpose: "",
    createdAt: Date.now(),
    synthetic: true,
    ...fields,
  };
}

const link = (type: LinkType, from: string, to: string): Link => ({ id: linkIdOf(type, from, to), type, from, to, createdAt: Date.now() });

function pack(entity: Entity, links: Link[], title: string, category: EventDraft["category"] = "creation"): Draft {
  return {
    entity,
    links,
    draft: {
      actor: USER,
      category,
      title,
      refs: [entity.id, ...links.flatMap((l) => [l.from, l.to]).filter((x) => x !== entity.id)],
      ops: [{ op: "add", entity }, ...links.map<Op>((l) => ({ op: "link", link: l }))],
    },
  };
}

const defaultDomain = (w: World, archetype: Parameters<typeof findDomain>[1]) =>
  findDomain(w, archetype)?.id ?? byKind(w, "domain")[0]?.id ?? null;

export function draftDomain(w: World, p: { name: string; purpose: string; connectTo: string[] }, id?: string): Draft {
  const name = p.name.trim() || "Новая область";
  const seed = hashString(name + p.purpose);
  const hue = seed % 360;
  const color = hslToHex(hue, 70, 68);
  const entity = make(
    "domain",
    {
      name,
      purpose: p.purpose.trim() || ARCHETYPE_META.custom.purpose,
      domain: { archetype: "custom", color, position: findFreeDomainPosition(byKind(w, "domain"), seed) },
    },
    id,
  );
  const links = p.connectTo.filter((t) => w.entities[t]).map((t) => link("relates", t, entity.id));
  return pack(entity, links, `Новая функциональная область «${name}»`);
}

export function draftModule(
  w: World,
  p: { name: string; typeName: string; purpose: string; domainId: string; autoLink: boolean },
  id?: string,
): Draft {
  const typeName = p.typeName.trim() || "Модуль";
  const name = p.name.trim() || `${typeName} ${byKind(w, "module").length + 1}`;
  const entity = make("module", { name, typeName, purpose: p.purpose.trim(), domainId: p.domainId }, id);
  const links: Link[] = [];
  if (p.autoLink) {
    entitiesOf(w)
      .filter((e) => e.kind !== "domain" && e.kind !== "compute" && e.kind !== "agent")
      .map((e) => ({ e, s: similarity(entity, e) }))
      .filter((x) => x.s > 0.06)
      .sort((a, b) => b.s - a.s)
      .slice(0, 3)
      .forEach(({ e }) => links.push(link("relates", e.id, entity.id)));
  }
  return pack(entity, links, `Сгенерирован компонент «${name}» (тип: ${typeName})`);
}

export function draftAgent(
  w: World,
  p: { name: string; role: string; capabilities: OperationId[]; speed: number },
  id?: string,
): Draft {
  const name = p.name.trim() || `Агент ${byKind(w, "agent").length + 1}`;
  const entity = make(
    "agent",
    {
      name,
      purpose: p.role.trim() || "Исполнитель задач",
      domainId: defaultDomain(w, "agents"),
      agent: { role: p.role.trim() || "Универсал", capabilities: p.capabilities, speed: p.speed, processId: null, completed: 0 },
    },
    id,
  );
  return pack(entity, [], `Агент «${name}» инициализирован`);
}

export function draftData(w: World, p: { name: string; shape: SeriesShape; purpose: string }, id?: string): Draft {
  const name = p.name.trim() || `Источник ${byKind(w, "data").length + 1}`;
  const entity = make(
    "data",
    {
      name,
      state: "DEMO",
      purpose: p.purpose.trim() || "Демонстрационный синтетический ряд",
      domainId: defaultDomain(w, "memory"),
      payload: {
        series: generateSeries(p.shape, hashString(name + p.shape)),
        text: `Синтетический ряд (DEMO), форма: ${p.shape}.`,
        tags: ["источник", p.shape],
      },
    },
    id,
  );
  return pack(entity, [], `Источник данных «${name}» (DEMO) загружен в память`);
}

export function draftKnowledge(w: World, p: { name: string; text: string; relatedTo: string[] }, id?: string): Draft {
  const name = p.name.trim() || `Знание ${byKind(w, "knowledge").length + 1}`;
  const entity = make(
    "knowledge",
    {
      name,
      state: "DEMO",
      purpose: "Фрагмент знания",
      domainId: defaultDomain(w, "memory"),
      payload: { text: p.text.trim() || name, tags: ["заметка"] },
    },
    id,
  );
  const links = p.relatedTo.filter((t) => w.entities[t]).map((t) => link("relates", t, entity.id));
  return pack(entity, links, `Новое знание «${name}»`);
}

export function draftTool(w: World, p: { name: string; operation: OperationId; formula: string }, id?: string): Draft {
  const def = OPERATIONS[p.operation];
  const name = p.name.trim() || `Инструмент: ${def.label}`;
  const entity = make(
    "tool",
    {
      name,
      purpose: def.description,
      domainId: defaultDomain(w, def.archetype),
      tool: { operation: p.operation, formula: p.operation === "transform" ? p.formula : undefined, uses: 0 },
    },
    id,
  );
  return pack(entity, [], `Инструмент «${name}» добавлен в структуру`);
}

export function draftCompute(w: World, p: { name: string; capacity: number }, id?: string): Draft {
  const name = p.name.trim() || `Узел CPU-${byKind(w, "compute").length + 1}`;
  const entity = make(
    "compute",
    { name, purpose: "Вычислительные слоты для процессов", domainId: defaultDomain(w, "computation"), compute: { capacity: p.capacity } },
    id,
  );
  return pack(entity, [], `Вычислительный узел «${name}» (+${p.capacity})`);
}

export function draftProcess(
  w: World,
  p: { name: string; operation: OperationId; goal: string; inputs: string[]; dependencies: string[]; faultInjection: boolean },
  id?: string,
): Draft {
  const def = OPERATIONS[p.operation];
  const name = p.name.trim() || `${def.label} #${byKind(w, "process").length + 1}`;
  const entity = make(
    "process",
    {
      name,
      purpose: p.goal.trim() || def.description,
      domainId: defaultDomain(w, def.archetype),
      process: {
        operation: p.operation,
        goal: p.goal.trim() || def.description,
        inputs: p.inputs,
        outputs: [],
        dependencies: p.dependencies,
        step: 0,
        launched: false,
        agentId: null,
        toolId: null,
        waitReason: null,
        error: null,
        faultInjection: p.faultInjection,
        runs: 0,
      },
    },
    id,
  );
  const links = [
    ...p.inputs.filter((x) => w.entities[x]).map((x) => link("feeds", x, entity.id)),
    ...p.dependencies.filter((x) => w.entities[x]).map((x) => link("depends", x, entity.id)),
  ];
  return pack(entity, links, `Задача «${name}» создана`, "process");
}

export function validateProcess(w: World, operation: OperationId, inputs: string[], dependencies: string[]): string | null {
  const def = OPERATIONS[operation];
  if (inputs.length > def.maxInputs) return `Не более ${def.maxInputs} входов`;
  if (!dependencies.length) {
    if (inputs.length < def.minInputs) return `Нужно входов: минимум ${def.minInputs}`;
    const series = inputs.filter((i) => (w.entities[i]?.payload?.series?.length ?? 0) > 1).length;
    if (series < def.series) return `Нужно числовых рядов: ${def.series}`;
  }
  return null;
}

export function draftLaunch(w: World, id: string): EventDraft | null {
  const p = w.entities[id];
  if (!p?.process || p.state === "ACTIVE" || p.process.launched && p.state === "WAITING") return null;
  return {
    actor: USER,
    category: "process",
    title: `Запуск «${p.name}»`,
    refs: [id],
    ops: [{ op: "patch", id, patch: { state: "WAITING", process: { launched: true, step: 0, error: null, waitReason: "В очереди", agentId: null } } }],
  };
}

export function draftStop(w: World, id: string): EventDraft | null {
  const p = w.entities[id];
  if (!p?.process?.launched) return null;
  const ops: Op[] = [{ op: "patch", id, patch: { state: "IDLE", process: { launched: false, step: 0, waitReason: null, agentId: null } } }];
  const agentId = p.process.agentId;
  if (agentId && w.entities[agentId]?.agent?.processId === id) {
    ops.push({ op: "patch", id: agentId, patch: { state: "IDLE", agent: { processId: null } } });
  }
  return { actor: USER, category: "process", title: `«${p.name}» остановлен`, refs: [id], ops };
}

export function draftConnect(w: World, id: string, connected: boolean): EventDraft | null {
  const c = w.entities[id];
  if (!c?.connector) return null;
  return {
    actor: USER,
    category: "system",
    title: connected ? `«${c.name}» подключён в режиме DEMO-эмуляции` : `«${c.name}» отключён`,
    refs: [id],
    ops: [{ op: "patch", id, patch: { state: connected ? "DEMO" : "NOT_CONNECTED", connector: { connected } } }],
  };
}

export function draftLink(w: World, type: LinkType, from: string, to: string): EventDraft | string {
  const a = w.entities[from];
  const b = w.entities[to];
  if (!a || !b) return "Объект не найден";
  if (from === to) return "Нельзя связать объект с самим собой";
  if (w.links[linkIdOf(type, from, to)]) return "Такая связь уже существует";
  if (type === "depends" && (!a.process || !b.process)) return "Зависимость возможна только между процессами";
  if (type === "feeds" && !b.process) return "Поток данных ведёт только в процесс";
  const ops: Op[] = [{ op: "link", link: link(type, from, to) }];
  if (type === "depends") ops.push({ op: "patch", id: to, patch: { process: { dependencies: [...new Set([...b.process!.dependencies, from])] } } });
  if (type === "feeds") ops.push({ op: "patch", id: to, patch: { process: { inputs: [...new Set([...b.process!.inputs, from])] } } });
  return { actor: USER, category: "link", title: `Связь: «${a.name}» ${LINK_META[type].forward} «${b.name}»`, refs: [from, to], ops };
}

export function draftUnlink(w: World, id: string): EventDraft | null {
  const l = w.links[id];
  if (!l) return null;
  const a = w.entities[l.from];
  const b = w.entities[l.to];
  const ops: Op[] = [{ op: "unlink", id }];
  if (b?.process && l.type === "depends") ops.push({ op: "patch", id: b.id, patch: { process: { dependencies: b.process.dependencies.filter((x) => x !== l.from) } } });
  if (b?.process && l.type === "feeds") ops.push({ op: "patch", id: b.id, patch: { process: { inputs: b.process.inputs.filter((x) => x !== l.from) } } });
  return { actor: USER, category: "link", title: `Связь удалена: «${a?.name}» — «${b?.name}»`, refs: [l.from, l.to], ops };
}

/** Removing an object rebuilds the space around it (domain members go with their domain). */
export function draftRemove(w: World, id: string): EventDraft | null {
  const e = w.entities[id];
  if (!e || e.protected) return null;
  const doomed = [e, ...(e.kind === "domain" ? entitiesOf(w).filter((x) => x.domainId === id) : [])];
  const ids = new Set(doomed.map((d) => d.id));
  const ops: Op[] = [];
  for (const d of doomed) {
    if (d.process?.agentId && w.entities[d.process.agentId]?.agent?.processId === d.id && !ids.has(d.process.agentId)) {
      ops.push({ op: "patch", id: d.process.agentId, patch: { state: "IDLE", agent: { processId: null } } });
    }
    ops.push({ op: "remove", id: d.id });
  }
  const touched = doomed.flatMap((d) => linksOf(w, d.id).flatMap((l) => [l.from, l.to])).filter((x) => !ids.has(x));
  return { actor: USER, category: "removal", title: `Удалено: «${e.name}»${doomed.length > 1 ? ` и ${doomed.length - 1} объектов` : ""}`, refs: [...ids, ...touched], ops };
}

export function draftInstallTool(w: World, resultId: string): Draft | null {
  const r = w.entities[resultId];
  if (!r?.payload?.formula) return null;
  const n = byKind(w, "tool").filter((t) => t.tool?.operation === "transform").length;
  const d = draftTool(w, { name: `Фильтр из ${r.id} (v${n + 1})`, operation: "transform", formula: r.payload.formula });
  const l = link("relates", resultId, d.entity.id);
  d.links.push(l);
  d.draft.ops.push({ op: "link", link: l });
  d.draft.refs.push(resultId);
  d.draft.title = `Сгенерированный модуль установлен как инструмент «${d.entity.name}»`;
  return d;
}

export function hslToHex(h: number, s: number, l: number): string {
  const a = (s / 100) * Math.min(l / 100, 1 - l / 100);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    const c = l / 100 - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return Math.round(255 * c)
      .toString(16)
      .padStart(2, "0");
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}
