// Genesis — the initial DEMO reality, expressed as events so that history starts at zero.

import type { Archetype, Entity, EntityKind, EventCategory, EventDraft, Link, LinkType, Op, OperationId, World, WorldEvent } from "./types";
import { applyOps, emptyWorld } from "./world";
import { ARCHETYPE_META } from "./meta";
import { hashString, linkIdOf } from "./rng";
import { executeOperation, generateSeries, OPERATIONS, type SeriesShape } from "../engines/intelligence/operations";

const DOMAIN_POS: Record<Exclude<Archetype, "custom">, [number, number, number]> = {
  memory: [-21, -5, 7],
  discovery: [-15, 6, -15],
  intelligence: [1, 3, -1],
  agents: [21, 0, 7],
  computation: [19, -7, -15],
  creation: [1, -3, 22],
  evolution: [2, 12, -24],
};

export const DOMAIN_ID: Record<Exclude<Archetype, "custom">, string> = {
  intelligence: "DOM-INTL",
  memory: "DOM-MEM",
  agents: "DOM-AGNT",
  discovery: "DOM-DISC",
  creation: "DOM-CRTN",
  computation: "DOM-COMP",
  evolution: "DOM-EVOL",
};

export function buildGenesis(): WorldEvent[] {
  const events: WorldEvent[] = [];
  let world: World = emptyWorld();
  const start = Date.now() - 1000 * 60 * 9;
  let clock = start;
  const tick = () => (clock += 17_000 + (events.length % 3) * 4000);

  const emit = (actor: string, category: EventCategory, title: string, ops: Op[]) => {
    const refs = ops.flatMap((o) => (o.op === "add" ? [o.entity.id] : o.op === "link" ? [o.link.from, o.link.to] : o.op === "patch" ? [o.id] : []));
    const draft: EventDraft = { actor, category, title, refs: [...new Set(refs)], ops };
    events.push({ ...draft, seq: events.length + 1, t: tick() });
    world = applyOps(world, ops);
  };

  let order = 0;
  const ent = (id: string, kind: EntityKind, name: string, domain: keyof typeof DOMAIN_ID, extra: Partial<Entity> = {}): Entity => ({
    id,
    kind,
    name,
    state: "IDLE",
    domainId: DOMAIN_ID[domain],
    purpose: "",
    createdAt: start + order++,
    synthetic: true,
    ...extra,
  });
  const add = (e: Entity): Op => ({ op: "add", entity: e });
  const rel = (type: LinkType, from: string, to: string): Op => {
    const l: Link = { id: linkIdOf(type, from, to), type, from, to, createdAt: clock };
    return { op: "link", link: l };
  };

  // --- functional areas -------------------------------------------------
  (["memory", "intelligence", "agents", "discovery", "creation", "computation", "evolution"] as const).forEach((a) => {
    const meta = ARCHETYPE_META[a];
    const d: Entity = {
      id: DOMAIN_ID[a],
      kind: "domain",
      name: meta.name,
      state: "IDLE",
      domainId: null,
      purpose: meta.purpose,
      createdAt: start + order++,
      synthetic: false,
      protected: true,
      domain: { archetype: a, color: meta.color, position: DOMAIN_POS[a] },
    };
    emit("Reality Engine", "genesis", `Сформирована область «${meta.name}» (${meta.en})`, [add(d)]);
  });

  emit("Reality Engine", "creation", "Развёрнуты вычислительные узлы", [
    add(ent("CPU-ALPHA", "compute", "Узел α", "computation", { purpose: "Вычислительный слот", compute: { capacity: 1 } })),
    add(ent("CPU-BETA", "compute", "Узел β", "computation", { purpose: "Вычислительный слот", compute: { capacity: 1 } })),
  ]);

  const tool = (id: string, name: string, operation: OperationId, domain: keyof typeof DOMAIN_ID, formula?: string) =>
    add(ent(id, "tool", name, domain, { purpose: OPERATIONS[operation].description, tool: { operation, formula, uses: 0 } }));

  emit("Intelligence Engine", "creation", "Инструменты анализа и памяти подключены", [
    tool("TLS-STAT", "Статистический анализатор", "analyze", "discovery"),
    tool("TLS-CORR", "Коррелятор", "correlate", "discovery"),
    tool("TLS-CONS", "Консолидатор", "consolidate", "memory"),
    tool("TLS-LOGIC", "Движок вывода", "reason", "intelligence"),
  ]);
  emit("Intelligence Engine", "creation", "Инструменты созидания и вычислений подключены", [
    tool("TLS-VIS", "Визуализатор", "render", "creation"),
    tool("TLS-CODE", "Генератор кода", "codegen", "creation"),
    tool("TLS-SIM", "Симулятор", "simulate", "computation"),
    tool("TLS-SMOOTH", "Сглаживающий фильтр", "transform", "computation", "((series[i-1] ?? x) + x + (series[i+1] ?? x)) / 3"),
  ]);

  const agent = (id: string, name: string, role: string, capabilities: OperationId[], speed = 1) =>
    add(ent(id, "agent", name, "agents", { purpose: role, agent: { role, capabilities, speed, processId: null, completed: 0 } }));
  emit("Intelligence Engine", "creation", "Агенты инициализированы в сети", [
    agent("AGT-ADA", "Ada", "Стратег: вывод и консолидация", ["reason", "consolidate", "external"]),
    agent("AGT-VEGA", "Vega", "Исследователь: анализ и корреляции", ["analyze", "correlate"]),
    agent("AGT-ORION", "Orion", "Вычислитель: симуляции и преобразования", ["simulate", "transform"], 1.15),
    agent("AGT-LYRA", "Lyra", "Конструктор: визуализация и код", ["render", "codegen"]),
  ]);

  const source = (id: string, name: string, shape: SeriesShape, purpose: string) =>
    add(
      ent(id, "data", `${name}`, "memory", {
        state: "DEMO",
        purpose,
        payload: { series: generateSeries(shape, hashString(id)), text: `Синтетический ряд (DEMO). ${purpose}.`, tags: ["источник", "телеметрия", shape] },
      }),
    );
  emit("Пользователь", "creation", "Загружены демонстрационные источники (DEMO)", [
    source("SRC-TELEM", "Телеметрия реактора", "trend", "Температура контура, 96 отсчётов"),
    source("SRC-QUERY", "Поток запросов", "seasonal", "Нагрузка системы по часам"),
    source("SRC-CLIMA", "Климатический ряд", "seasonal", "Внешняя температура по часам"),
  ]);

  const know = (id: string, name: string, text: string, tags: string[]) =>
    add(ent(id, "knowledge", name, "memory", { state: "DEMO", purpose: "Фрагмент знания", payload: { text, tags } }));
  emit("Пользователь", "creation", "Зафиксированы знания о системе", [
    know("KNW-SEASON", "Сезонность нагрузки", "Нагрузка системы повторяется с суточным периодом и зависит от внешней температуры.", ["нагрузка", "сезонность", "температура"]),
    know("KNW-ANOM", "Протокол аномалий", "Всплески телеметрии реактора выше двух сигм требуют фильтра и проверки источника.", ["аномалии", "фильтр", "телеметрия"]),
    know("KNW-ARCH", "Принцип архитектуры", "Изменения системы проходят изолированный прототип, проверку и подтверждение.", ["архитектура", "проверка"]),
  ]);
  emit("Intelligence Engine", "link", "Нейроткань связала знания по смыслу", [
    rel("relates", "KNW-SEASON", "KNW-ANOM"),
    rel("relates", "KNW-ANOM", "KNW-ARCH"),
    rel("relates", "KNW-SEASON", "SRC-QUERY"),
  ]);
  emit("Пользователь", "creation", "Черновая гипотеза сохранена без связей", [
    know("KNW-DRAFT", "Черновик: шум датчиков", "Возможно, всплески телеметрии вызваны дрейфом датчика, а не нагрузкой.", ["телеметрия", "датчик", "гипотеза"]),
  ]);

  emit("Пользователь", "creation", "Сгенерированы служебные компоненты", [
    add(ent("MOD-GUARD", "module", "Страж целостности", "intelligence", { typeName: "Защита", purpose: "Контроль целостности и безопасности процессов" })),
    add(ent("MOD-DIAG", "module", "Диагност архитектуры", "evolution", { typeName: "Наблюдатель", purpose: "Анализ структуры, поиск ошибок и узких мест" })),
    add(ent("EXT-LLM", "connector", "Внешний LLM-шлюз", "intelligence", { state: "NOT_CONNECTED", purpose: "Реальное подключение в прототипе отсутствует", connector: { provider: "external-llm", connected: false } })),
  ]);

  // --- a completed pipeline, so lineage can be traced right away ---------
  const proc = (id: string, name: string, operation: OperationId, goal: string, inputs: string[], domain: keyof typeof DOMAIN_ID, faultInjection = false) =>
    ent(id, "process", name, domain, {
      purpose: goal,
      process: { operation, goal, inputs, outputs: [], dependencies: [], step: 0, launched: false, agentId: null, toolId: null, waitReason: null, error: null, faultInjection, runs: 0 },
    });

  const analysis = proc("PRC-TELEM", "Анализ телеметрии", "analyze", "Найти тренд и аномалии температуры", ["SRC-TELEM"], "discovery");
  emit("Пользователь", "process", "Задача «Анализ телеметрии» создана", [add(analysis), rel("feeds", "SRC-TELEM", "PRC-TELEM")]);
  emit("Intelligence Engine", "process", "Vega принял «Анализ телеметрии»", [
    { op: "patch", id: "PRC-TELEM", patch: { state: "ACTIVE", process: { launched: true, agentId: "AGT-VEGA", toolId: "TLS-STAT" } } },
    { op: "patch", id: "AGT-VEGA", patch: { state: "ACTIVE", agent: { processId: "PRC-TELEM" } } },
    rel("executes", "AGT-VEGA", "PRC-TELEM"),
    rel("uses", "TLS-STAT", "PRC-TELEM"),
  ]);
  const out = executeOperation({ process: world.entities["PRC-TELEM"], inputs: [world.entities["SRC-TELEM"]], tool: world.entities["TLS-STAT"] });
  const result = ent("RES-TELEM", "result", out.name, "discovery", { state: "COMPLETED", purpose: out.purpose, payload: out.payload });
  emit("Vega", "process", `«Анализ телеметрии» завершён → ${out.name}`, [
    add(result),
    rel("produces", "PRC-TELEM", "RES-TELEM"),
    { op: "patch", id: "PRC-TELEM", patch: { state: "COMPLETED", process: { step: OPERATIONS.analyze.steps.length, outputs: ["RES-TELEM"], launched: false, runs: 1 } } },
    { op: "patch", id: "AGT-VEGA", patch: { state: "IDLE", agent: { processId: null, completed: 1 } } },
    { op: "patch", id: "TLS-STAT", patch: { tool: { uses: 1 } } },
  ]);

  emit("Пользователь", "process", "Задача «Корреляция нагрузки и климата» создана", [
    add(proc("PRC-CORR", "Корреляция нагрузки и климата", "correlate", "Проверить связь нагрузки с температурой", ["SRC-QUERY", "SRC-CLIMA"], "discovery")),
    rel("feeds", "SRC-QUERY", "PRC-CORR"),
    rel("feeds", "SRC-CLIMA", "PRC-CORR"),
  ]);
  emit("Пользователь", "process", "Задача «Сводка знаний» создана", [
    add(proc("PRC-SYNTH", "Сводка знаний", "consolidate", "Объединить знания о нагрузке и аномалиях", ["KNW-SEASON", "KNW-ANOM"], "memory")),
    rel("feeds", "KNW-SEASON", "PRC-SYNTH"),
    rel("feeds", "KNW-ANOM", "PRC-SYNTH"),
  ]);
  emit("Пользователь", "process", "Задача «Консультация с внешней моделью» запущена", [
    add(proc("PRC-ASK", "Консультация с моделью", "external", "Запросить внешнюю модель о причинах аномалий", ["KNW-ANOM"], "intelligence")),
    rel("feeds", "KNW-ANOM", "PRC-ASK"),
    { op: "patch", id: "PRC-ASK", patch: { state: "NOT_CONNECTED", process: { launched: true, waitReason: "Внешний коннектор не подключён" } } },
  ]);
  emit("Intelligence Engine", "process", "«Стресс-симуляция» завершилась ошибкой", [
    add(proc("PRC-STRESS", "Стресс-симуляция", "simulate", "Бутстрэп нагрузки под стрессом", ["SRC-QUERY"], "computation", true)),
    rel("feeds", "SRC-QUERY", "PRC-STRESS"),
    { op: "patch", id: "PRC-STRESS", patch: { state: "ERROR", process: { error: "Симулированный сбой (fault injection)", step: 1 } } },
  ]);

  return events;
}
