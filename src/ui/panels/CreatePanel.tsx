// Reality generation studio: describe something → see its hologram → materialize it.

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { BookOpen, Bot, Gem, Hexagon, Link2, Workflow, Wrench } from "lucide-react";
import { cn } from "../../utils/cn";
import { useAether, type CreateTab } from "../../core/store";
import { actions, materialize } from "../../core/actions";
import { ARCHETYPE_META, KIND_META, LINK_META } from "../../core/meta";
import type { Entity, Link, LinkType, OperationId, World } from "../../core/types";
import {
  draftAgent,
  draftCompute,
  draftData,
  draftDomain,
  draftKnowledge,
  draftModule,
  draftProcess,
  draftTool,
  validateProcess,
  type Draft,
} from "../../engines/intelligence/factory";
import { generateSeries, OPERATION_IDS, OPERATIONS, SHAPE_LABEL, validateFormula, type SeriesShape } from "../../engines/intelligence/operations";
import { blueprintSummary, describeBlueprint } from "../../engines/reality/blueprint";
import { hashString } from "../../core/rng";
import { Button, Field, inputCls, Panel, Sparkline } from "../common";

const TABS: { id: CreateTab; label: string; icon: typeof Workflow }[] = [
  { id: "process", label: "Задача", icon: Workflow },
  { id: "module", label: "Компонент", icon: Gem },
  { id: "domain", label: "Область", icon: Hexagon },
  { id: "agent", label: "Агент", icon: Bot },
  { id: "data", label: "Знания", icon: BookOpen },
  { id: "tool", label: "Инструмент", icon: Wrench },
  { id: "link", label: "Связь", icon: Link2 },
];

const PREVIEW = "PREVIEW";

/** Keep the hologram in sync with the form; the camera visits it once. */
function useHologram(draft: Draft | null, key: string) {
  useEffect(() => {
    useAether.setState({ preview: draft ? { entity: draft.entity, links: draft.links } : null });
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const t = setTimeout(() => useAether.getState().focus(PREVIEW), 120);
    return () => {
      clearTimeout(t);
      useAether.setState({ preview: null });
    };
  }, []);
}

function BlueprintNote({ entity, world }: { entity: Entity; world: World }) {
  const color = entity.domain?.color ?? world.entities[entity.domainId ?? ""]?.domain?.color ?? "#9aa8c7";
  return (
    <div className="mb-3 rounded-md border border-fuchsia-400/25 bg-fuchsia-500/[0.07] px-2.5 py-2 text-[11px] leading-snug text-fuchsia-200/90">
      <b className="text-fuchsia-300">Голограмма в мире.</b> Генератор вывел форму из описания: {blueprintSummary(describeBlueprint(entity, color))}
    </div>
  );
}

function Checklist({ items, value, onChange, empty, max }: { items: Entity[]; value: string[]; onChange: (v: string[]) => void; empty: string; max?: number }) {
  if (!items.length) return <p className="text-[11px] text-slate-500">{empty}</p>;
  return (
    <div className="ae-scroll max-h-32 overflow-y-auto rounded-md border border-slate-500/20 bg-slate-950/50 p-1">
      {items.map((e) => {
        const on = value.includes(e.id);
        return (
          <label key={e.id} className={cn("flex cursor-pointer items-center gap-2 rounded px-1.5 py-1 text-xs", on ? "bg-sky-400/15 text-sky-100" : "text-slate-300 hover:bg-slate-400/10")}>
            <input
              type="checkbox"
              checked={on}
              className="accent-sky-300"
              onChange={() => onChange(on ? value.filter((v) => v !== e.id) : [...value, e.id].slice(-(max ?? 99)))}
            />
            <span className="min-w-0 flex-1 truncate">{e.name}</span>
            <span className="font-mono text-[9px] text-slate-500">{KIND_META[e.kind].prefix}</span>
          </label>
        );
      })}
    </div>
  );
}

const Submit = ({ children }: { children: ReactNode }) => <div className="sticky -bottom-3 -mx-4 -mb-3 flex gap-2 border-t border-slate-500/15 bg-[#0a0e1b]/95 px-4 py-3">{children}</div>;

/** After materialization the panel yields to the new object. */
function created(d: Draft) {
  if (materialize(d)) useAether.getState().setPanel(null);
}

const entitiesList = (w: World) => Object.values(w.entities).sort((a, b) => a.createdAt - b.createdAt);

function ProcessForm({ world }: { world: World }) {
  const [name, setName] = useState("");
  const [operation, setOperation] = useState<OperationId>("analyze");
  const [goal, setGoal] = useState("");
  const [inputs, setInputs] = useState<string[]>([]);
  const [deps, setDeps] = useState<string[]>([]);
  const [fault, setFault] = useState(false);
  const def = OPERATIONS[operation];
  const all = entitiesList(world);
  const eligible = all.filter((e) => def.accepts.includes(e.kind) && (def.series === 0 || (e.payload?.series?.length ?? 0) > 1));
  const liveInputs = inputs.filter((i) => eligible.some((e) => e.id === i)).slice(-def.maxInputs);
  const liveDeps = deps.filter((d) => world.entities[d]);
  const error = validateProcess(world, operation, liveInputs, liveDeps);
  const params = { name, operation, goal, inputs: liveInputs, dependencies: liveDeps, faultInjection: fault };
  const draft = draftProcess(world, params, PREVIEW);
  useHologram(draft, JSON.stringify(params));

  const create = (launch: boolean) => {
    const id = materialize(draftProcess(useAether.getState().world, params));
    if (!id) return;
    if (launch) actions.launch(id);
    useAether.getState().setPanel(launch ? "processes" : null);
  };

  return (
    <>
      <Field label="Операция" hint={def.description}>
        <select className={inputCls} value={operation} onChange={(e) => setOperation(e.target.value as OperationId)}>
          {OPERATION_IDS.map((o) => (
            <option key={o} value={o}>
              {OPERATIONS[o].label} · {ARCHETYPE_META[OPERATIONS[o].archetype].name}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Название">
        <input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} placeholder={def.label} />
      </Field>
      <Field label="Цель">
        <input className={inputCls} value={goal} onChange={(e) => setGoal(e.target.value)} placeholder="Что должно получиться" />
      </Field>
      <Field group label={`Входные данные (${def.minInputs === def.maxInputs ? def.minInputs : `${def.minInputs}–${def.maxInputs}`})`}>
        <Checklist items={eligible} value={liveInputs} onChange={setInputs} max={def.maxInputs} empty="Нет подходящих входов — создайте источник на вкладке «Знания»" />
      </Field>
      <Field group label="Зависит от процессов" hint="Результаты зависимостей автоматически станут входами">
        <Checklist items={all.filter((e) => e.kind === "process")} value={liveDeps} onChange={setDeps} empty="Процессов пока нет" />
      </Field>
      <label className="mb-3 flex items-center gap-2 text-xs text-slate-400">
        <input type="checkbox" className="accent-rose-400" checked={fault} onChange={(e) => setFault(e.target.checked)} />
        Симулировать сбой (fault injection) — для диагностики
      </label>
      {error && <p className="mb-3 text-[11px] text-amber-300">{error}</p>}
      <Submit>
        <Button className="flex-1" disabled={!!error} onClick={() => create(false)}>
          Создать
        </Button>
        <Button variant="primary" className="flex-1" disabled={!!error} onClick={() => create(true)}>
          Создать и запустить
        </Button>
      </Submit>
    </>
  );
}

const TYPE_IDEAS = ["Защита", "Наблюдатель", "Аналитик данных", "Архив", "Оптимизатор", "Коммуникатор", "Планировщик", "Симулятор", "Генератор гипотез", "Биолаборатория"];

function ModuleForm({ world }: { world: World }) {
  const hint = useAether((s) => s.createDomainId);
  const domains = entitiesList(world).filter((e) => e.kind === "domain");
  const [name, setName] = useState("");
  const [typeName, setTypeName] = useState("Генератор гипотез");
  const [purpose, setPurpose] = useState("Планирование экспериментов по аномалиям");
  const [domainId, setDomainId] = useState(hint && world.entities[hint] ? hint : "DOM-INTL");
  const [autoLink, setAutoLink] = useState(true);
  const domain = world.entities[domainId] ? domainId : domains[0]?.id;
  const params = { name, typeName, purpose, domainId: domain, autoLink };
  const draft = draftModule(world, params, PREVIEW);
  useHologram(draft, JSON.stringify(params));
  useEffect(() => {
    const t = setTimeout(() => useAether.getState().focus(PREVIEW), 200);
    return () => clearTimeout(t);
  }, [domain]);

  return (
    <>
      <p className="mb-3 text-xs leading-relaxed text-slate-400">
        Универсальный генератор: опишите <i>тип</i> и <i>назначение</i> — пространство само построит геометрию и связи. Список типов не ограничен.
      </p>
      <Field label="Тип (любой)">
        <input className={inputCls} list="ae-types" value={typeName} onChange={(e) => setTypeName(e.target.value)} />
        <datalist id="ae-types">
          {TYPE_IDEAS.map((t) => (
            <option key={t} value={t} />
          ))}
        </datalist>
      </Field>
      <Field label="Назначение">
        <textarea className={cn(inputCls, "h-16 resize-none")} value={purpose} onChange={(e) => setPurpose(e.target.value)} />
      </Field>
      <Field label="Название">
        <input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} placeholder={draft.entity.name} />
      </Field>
      <Field label="Область">
        <select className={inputCls} value={domain} onChange={(e) => setDomainId(e.target.value)}>
          {domains.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </select>
      </Field>
      <label className="mb-3 flex items-center gap-2 text-xs text-slate-400">
        <input type="checkbox" className="accent-sky-300" checked={autoLink} onChange={(e) => setAutoLink(e.target.checked)} />
        Проложить связи по смыслу ({draft.links.length})
      </label>
      <BlueprintNote entity={draft.entity} world={world} />
      <Submit>
        <Button variant="primary" className="flex-1" onClick={() => created(draftModule(useAether.getState().world, params))}>
          Материализовать компонент
        </Button>
      </Submit>
    </>
  );
}

function DomainForm({ world }: { world: World }) {
  const [name, setName] = useState("Биоинформатика");
  const [purpose, setPurpose] = useState("Исследование геномных данных и поиск паттернов");
  const [connect, setConnect] = useState<string[]>(["DOM-MEM"]);
  const domains = entitiesList(world).filter((e) => e.kind === "domain");
  const params = { name, purpose, connectTo: connect.filter((c) => world.entities[c]) };
  const draft = draftDomain(world, params, PREVIEW);
  useHologram(draft, JSON.stringify(params));
  return (
    <>
      <p className="mb-3 text-xs leading-relaxed text-slate-400">Новая функциональная область получает собственную платформу, ориентир и маршруты. Архитектура не ограничена семью зонами.</p>
      <Field label="Название">
        <input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} />
      </Field>
      <Field label="Назначение">
        <textarea className={cn(inputCls, "h-16 resize-none")} value={purpose} onChange={(e) => setPurpose(e.target.value)} />
      </Field>
      <Field group label="Связать с областями">
        <Checklist items={domains} value={connect} onChange={setConnect} empty="—" />
      </Field>
      <BlueprintNote entity={draft.entity} world={world} />
      <Submit>
        <Button variant="primary" className="flex-1" onClick={() => created(draftDomain(useAether.getState().world, params))}>
          Развернуть область
        </Button>
      </Submit>
    </>
  );
}

function AgentForm({ world }: { world: World }) {
  const [name, setName] = useState("");
  const [role, setRole] = useState("Исследователь");
  const [caps, setCaps] = useState<OperationId[]>(["analyze"]);
  const [speed, setSpeed] = useState(1);
  const params = { name, role, capabilities: caps, speed };
  const draft = draftAgent(world, params, PREVIEW);
  useHologram(draft, JSON.stringify(params));
  return (
    <>
      <Field label="Имя">
        <input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} placeholder={draft.entity.name} />
      </Field>
      <Field label="Роль">
        <input className={inputCls} value={role} onChange={(e) => setRole(e.target.value)} />
      </Field>
      <Field group label="Способности">
        <div className="flex flex-wrap gap-1">
          {OPERATION_IDS.map((o) => {
            const on = caps.includes(o);
            return (
              <button
                key={o}
                type="button"
                onClick={() => setCaps(on ? caps.filter((c) => c !== o) : [...caps, o])}
                className={cn("rounded-md border px-2 py-1 text-[11px]", on ? "border-amber-300/60 bg-amber-300/15 text-amber-200" : "border-slate-500/25 text-slate-400")}
              >
                {OPERATIONS[o].label}
              </button>
            );
          })}
        </div>
      </Field>
      <Field label={`Скорость ×${speed.toFixed(1)}`}>
        <input type="range" min={0.5} max={2} step={0.1} value={speed} onChange={(e) => setSpeed(Number(e.target.value))} className="w-full accent-amber-300" />
      </Field>
      <Submit>
        <Button variant="primary" className="flex-1" disabled={!caps.length} onClick={() => created(draftAgent(useAether.getState().world, params))}>
          Инициализировать агента
        </Button>
      </Submit>
    </>
  );
}

function Segmented<T extends string>({ value, onChange, options }: { value: T; onChange: (v: T) => void; options: [T, string][] }) {
  return (
    <div className="mb-3 grid grid-flow-col gap-1 rounded-md bg-slate-950/60 p-1">
      {options.map(([v, label]) => (
        <button key={v} type="button" onClick={() => onChange(v)} className={cn("rounded px-2 py-1 text-xs font-semibold", value === v ? "bg-slate-200 text-slate-950" : "text-slate-400")}>
          {label}
        </button>
      ))}
    </div>
  );
}

function DataForm({ world }: { world: World }) {
  const [kind, setKind] = useState<"series" | "knowledge">("series");
  return (
    <>
      <Segmented value={kind} onChange={setKind} options={[["series", "Источник данных"], ["knowledge", "Знание"]]} />
      {kind === "series" ? <SeriesForm world={world} /> : <KnowledgeForm world={world} />}
    </>
  );
}

function SeriesForm({ world }: { world: World }) {
  const [name, setName] = useState("");
  const [shape, setShape] = useState<SeriesShape>("spikes");
  const [purpose, setPurpose] = useState("");
  const params = { name, shape, purpose };
  const draft = draftData(world, params, PREVIEW);
  useHologram(draft, JSON.stringify(params));
  const series = useMemo(() => generateSeries(shape, hashString((name.trim() || draft.entity.name) + shape)), [shape, name, draft.entity.name]);
  return (
    <>
      <Field label="Название">
        <input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} placeholder={draft.entity.name} />
      </Field>
      <Field label="Форма синтетического ряда">
        <select className={inputCls} value={shape} onChange={(e) => setShape(e.target.value as SeriesShape)}>
          {(Object.keys(SHAPE_LABEL) as SeriesShape[]).map((s) => (
            <option key={s} value={s}>
              {SHAPE_LABEL[s]}
            </option>
          ))}
        </select>
      </Field>
      <div className="mb-3">
        <Sparkline series={series} color="#5eead4" />
      </div>
      <Field label="Описание">
        <input className={inputCls} value={purpose} onChange={(e) => setPurpose(e.target.value)} placeholder="Откуда эти данные (DEMO)" />
      </Field>
      <Submit>
        <Button variant="primary" className="flex-1" onClick={() => created(draftData(useAether.getState().world, params))}>
          Загрузить источник (DEMO)
        </Button>
      </Submit>
    </>
  );
}

function KnowledgeForm({ world }: { world: World }) {
  const [name, setName] = useState("");
  const [text, setText] = useState("");
  const [related, setRelated] = useState<string[]>([]);
  const params = { name, text, relatedTo: related.filter((r) => world.entities[r]) };
  const draft = draftKnowledge(world, params, PREVIEW);
  useHologram(draft, JSON.stringify(params));
  return (
    <>
      <Field label="Название">
        <input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} placeholder={draft.entity.name} />
      </Field>
      <Field label="Содержание">
        <textarea className={cn(inputCls, "h-20 resize-none")} value={text} onChange={(e) => setText(e.target.value)} placeholder="Факт, наблюдение или правило" />
      </Field>
      <Field group label="Связать с">
        <Checklist items={entitiesList(world).filter((e) => ["knowledge", "data", "result"].includes(e.kind))} value={related} onChange={setRelated} empty="—" />
      </Field>
      <Submit>
        <Button variant="primary" className="flex-1" onClick={() => created(draftKnowledge(useAether.getState().world, params))}>
          Сохранить знание
        </Button>
      </Submit>
    </>
  );
}

function ToolForm({ world }: { world: World }) {
  const [kind, setKind] = useState<"tool" | "compute">("tool");
  return (
    <>
      <Segmented value={kind} onChange={setKind} options={[["tool", "Инструмент"], ["compute", "Вычисл. узел"]]} />
      {kind === "tool" ? <ToolInner world={world} /> : <ComputeForm world={world} />}
    </>
  );
}

function ToolInner({ world }: { world: World }) {
  const [name, setName] = useState("");
  const [operation, setOperation] = useState<OperationId>("transform");
  const [formula, setFormula] = useState("x * 0.5 + 10");
  const error = operation === "transform" ? validateFormula(formula) : null;
  const params = { name, operation, formula };
  const draft = draftTool(world, params, PREVIEW);
  useHologram(draft, JSON.stringify(params));
  return (
    <>
      <Field label="Операция">
        <select className={inputCls} value={operation} onChange={(e) => setOperation(e.target.value as OperationId)}>
          {OPERATION_IDS.map((o) => (
            <option key={o} value={o}>
              {OPERATIONS[o].label}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Название">
        <input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} placeholder={draft.entity.name} />
      </Field>
      {operation === "transform" && (
        <Field group label="Формула x → …" hint="Переменные: x, i, series. Функции Math: sin, abs, log, max…">
          <input className={cn(inputCls, "font-mono")} value={formula} onChange={(e) => setFormula(e.target.value)} />
          <span className="mt-1 flex flex-wrap gap-1">
            {["x - series[0]", "log(abs(x) + 1) * 10", "x > 50 ? 50 : x", "x - (series[i-1] ?? x)"].map((f) => (
              <button key={f} type="button" className="rounded border border-slate-600/40 px-1.5 font-mono text-[10px] text-slate-400 hover:text-slate-100" onClick={() => setFormula(f)}>
                {f}
              </button>
            ))}
          </span>
        </Field>
      )}
      {error && <p className="mb-3 text-[11px] text-rose-300">{error}</p>}
      <Submit>
        <Button variant="primary" className="flex-1" disabled={!!error} onClick={() => created(draftTool(useAether.getState().world, params))}>
          Встроить инструмент
        </Button>
      </Submit>
    </>
  );
}

function ComputeForm({ world }: { world: World }) {
  const [name, setName] = useState("");
  const [capacity, setCapacity] = useState(1);
  const params = { name, capacity };
  const draft = draftCompute(world, params, PREVIEW);
  useHologram(draft, JSON.stringify(params));
  return (
    <>
      <Field label="Название">
        <input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} placeholder={draft.entity.name} />
      </Field>
      <Field label={`Слотов параллельного выполнения: ${capacity}`}>
        <input type="range" min={1} max={4} value={capacity} onChange={(e) => setCapacity(Number(e.target.value))} className="w-full accent-emerald-300" />
      </Field>
      <Submit>
        <Button variant="primary" className="flex-1" onClick={() => created(draftCompute(useAether.getState().world, params))}>
          Подключить узел
        </Button>
      </Submit>
    </>
  );
}

function LinkForm({ world }: { world: World }) {
  const selection = useAether((s) => s.selection);
  const all = entitiesList(world);
  const [from, setFrom] = useState(selection?.type === "entity" ? selection.id : "KNW-DRAFT");
  const [type, setType] = useState<LinkType>("relates");
  const [to, setTo] = useState("KNW-ANOM");
  const fromOk = world.entities[from] ? from : (all[0]?.id ?? "");
  const targets = all.filter((e) => e.id !== fromOk && (type === "depends" || type === "feeds" ? e.kind === "process" : true));
  const toOk = targets.some((t) => t.id === to) ? to : (targets[0]?.id ?? "");

  useEffect(() => {
    const links: Link[] = world.entities[fromOk] && world.entities[toOk] ? [{ id: "PREVIEW-LINK", type, from: fromOk, to: toOk, createdAt: 0 }] : [];
    useAether.setState({ preview: { entity: null, links } });
    return () => useAether.setState({ preview: null });
  }, [fromOk, toOk, type, world]);

  const option = (e: Entity) => (
    <option key={e.id} value={e.id}>
      {e.name} · {KIND_META[e.kind].label}
    </option>
  );
  return (
    <>
      <Field label="Откуда">
        <select className={inputCls} value={fromOk} onChange={(e) => setFrom(e.target.value)}>
          {all.map(option)}
        </select>
      </Field>
      <Field label="Тип связи">
        <select className={inputCls} value={type} onChange={(e) => setType(e.target.value as LinkType)}>
          {(["relates", "feeds", "depends"] as LinkType[]).map((t) => (
            <option key={t} value={t}>
              {LINK_META[t].label} ({LINK_META[t].forward})
            </option>
          ))}
        </select>
      </Field>
      <Field label="Куда">
        <select className={inputCls} value={toOk} onChange={(e) => setTo(e.target.value)}>
          {targets.map(option)}
        </select>
      </Field>
      <p className="mb-3 text-[11px] text-slate-500">Маршрут виден пунктирной голограммой до подтверждения.</p>
      <Submit>
        <Button variant="primary" className="flex-1" disabled={!toOk} onClick={() => actions.link(type, fromOk, toOk) && useAether.getState().setPanel(null)}>
          Проложить маршрут
        </Button>
      </Submit>
    </>
  );
}

export function CreatePanel() {
  const tab = useAether((s) => s.createTab);
  const world = useAether((s) => s.world);
  const past = useAether((s) => s.timeView.kind !== "live");
  const Form = { process: ProcessForm, module: ModuleForm, domain: DomainForm, agent: AgentForm, data: DataForm, tool: ToolForm, link: LinkForm }[tab];
  return (
    <Panel title="Создать" eyebrow="Reality Generation" onClose={() => useAether.getState().setPanel(null)} className="h-full">
      <div className="-mx-1 mb-3 grid grid-cols-4 gap-1">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => useAether.setState({ createTab: t.id, preview: null })}
            className={cn(
              "flex flex-col items-center gap-1 rounded-md border py-1.5 text-[10px] font-semibold",
              tab === t.id ? "border-sky-300/50 bg-sky-300/15 text-sky-200" : "border-transparent text-slate-400 hover:bg-slate-400/10",
            )}
          >
            <t.icon size={15} />
            {t.label}
          </button>
        ))}
      </div>
      {past ? (
        <p className="rounded-md border border-amber-400/30 bg-amber-400/10 p-3 text-xs text-amber-200">
          Прошлое доступно только для чтения.{" "}
          <button type="button" className="font-semibold underline" onClick={() => useAether.getState().setTimeView({ kind: "live" })}>
            Вернуться в LIVE
          </button>
        </p>
      ) : (
        <Form key={tab} world={world} />
      )}
    </Panel>
  );
}
