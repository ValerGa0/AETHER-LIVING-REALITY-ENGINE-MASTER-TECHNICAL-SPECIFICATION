// Every object: identity, type, state, relations, event history and available actions.

import { useState, type ReactNode } from "react";
import { BookOpen, Expand, Focus, Link2, Package, Play, Plug, RotateCcw, Route, Square, Trash2, Unlink, Zap } from "lucide-react";
import { cn } from "../utils/cn";
import { useAether } from "../core/store";
import { actions, materialize, writable } from "../core/actions";
import { KIND_META, LINK_META, STATE_META } from "../core/meta";
import type { Entity, Link, World, WorldEvent } from "../core/types";
import { OPERATIONS } from "../engines/intelligence/operations";
import { draftProcess } from "../engines/intelligence/factory";
import { blueprintSummary, describeBlueprint } from "../engines/reality/blueprint";
import { domainColorOf, linksOf } from "../core/world";
import { isBridgeEntityId } from "../bridge/realityProjection";
import { useArenaBridge } from "../bridge/bridgeStore";
import { Button, DemoTag, EntityChip, formatTime, Panel, Section, Sparkline, StateBadge, useVisibleWorld } from "./common";
import { ProgressBar } from "./panels/SidePanels";

function History({ events, id }: { events: WorldEvent[]; id: string }) {
  const timeView = useAether((s) => s.timeView);
  const upto = timeView.kind === "past" ? timeView.seq : Number.POSITIVE_INFINITY;
  const [all, setAll] = useState(false);
  const list = events.filter((e) => e.seq <= upto && e.refs.includes(id)).reverse();
  return (
    <Section title={`История событий · ${list.length}`}>
      <ol className="relative border-l border-slate-600/40 pl-3">
        {(all ? list : list.slice(0, 6)).map((e) => (
          <li key={e.seq} className="relative pb-2 last:pb-0">
            <span className="absolute -left-[15.5px] top-1.5 h-1.5 w-1.5 rounded-full bg-slate-500" />
            <button type="button" className="block text-left hover:text-sky-200" title="Посмотреть реальность в этот момент" onClick={() => useAether.getState().setTimeView({ kind: "past", seq: e.seq })}>
              <span className="font-mono text-[10px] text-slate-500">
                #{e.seq} · {formatTime(e.t)} · {e.actor}
              </span>
              <span className="block text-[11px] leading-snug text-slate-300">{e.title}</span>
            </button>
          </li>
        ))}
      </ol>
      {list.length > 6 && (
        <button type="button" className="mt-1 text-[11px] text-sky-300" onClick={() => setAll(!all)}>
          {all ? "Свернуть" : `Показать все ${list.length}`}
        </button>
      )}
    </Section>
  );
}

function PayloadView({ entity, color }: { entity: Entity; color: string }) {
  const p = entity.payload;
  if (!p) return null;
  return (
    <>
      {p.text && (
        <Section title="Содержимое" extra={entity.synthetic ? <DemoTag /> : null}>
          <p className="whitespace-pre-line rounded-md border border-slate-500/15 bg-slate-950/50 p-2.5 text-xs leading-relaxed text-slate-300">{p.text}</p>
        </Section>
      )}
      {p.metrics && (
        <Section title="Вычисленные метрики">
          <dl className="grid grid-cols-2 gap-1">
            {Object.entries(p.metrics).map(([k, v]) => (
              <div key={k} className="rounded-md border border-slate-500/15 bg-slate-950/40 px-2 py-1">
                <dt className="text-[10px] text-slate-500">{k}</dt>
                <dd className="truncate font-mono text-xs text-slate-100">{v}</dd>
              </div>
            ))}
          </dl>
        </Section>
      )}
      {p.svg && (
        <Section title="Визуальный объект">
          <img alt={entity.name} className="w-full rounded-md border border-slate-500/20" src={`data:image/svg+xml;utf8,${encodeURIComponent(p.svg)}`} />
        </Section>
      )}
      {p.code && (
        <Section title="Программный объект">
          <pre className="ae-scroll overflow-x-auto rounded-md border border-slate-500/15 bg-slate-950/70 p-2.5 font-mono text-[10.5px] leading-relaxed text-emerald-200">{p.code}</pre>
        </Section>
      )}
      {p.series && !p.svg && (
        <Section title="Ряд данных">
          <Sparkline series={p.series} marks={p.marks} color={color} />
        </Section>
      )}
      {!!p.tags?.length && (
        <div className="mb-4 flex flex-wrap gap-1">
          {p.tags.map((t) => (
            <span key={t} className="rounded-sm bg-slate-500/10 px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
              #{t}
            </span>
          ))}
        </div>
      )}
    </>
  );
}

function ProcessView({ e, world }: { e: Entity; world: World }) {
  const p = e.process!;
  const def = OPERATIONS[p.operation];
  const list = (ids: string[]) =>
    ids.length ? (
      <div className="flex flex-wrap gap-1">
        {ids.map((i) => (
          <EntityChip key={i} id={i} world={world} />
        ))}
      </div>
    ) : (
      <span className="text-[11px] text-slate-600">—</span>
    );
  return (
    <>
      <Section title="Цель">
        <p className="text-xs text-slate-200">{p.goal}</p>
        <p className="mt-0.5 text-[11px] text-slate-500">
          {def.label}: {def.description} · запусков: {p.runs}
        </p>
      </Section>
      <Section title="Ход выполнения">
        <ProgressBar process={e} world={world} />
        <ol className="mt-2 space-y-1">
          {def.steps.map((s, i) => {
            const done = i < p.step;
            const current = e.state === "ACTIVE" && i === p.step;
            return (
              <li key={s} className={cn("flex items-center gap-2 text-[11px]", done ? "text-emerald-300" : current ? "text-cyan-200" : "text-slate-500")}>
                <span className="w-3 text-center font-mono">{done ? "✓" : current ? "▶" : "·"}</span>
                {s}
              </li>
            );
          })}
        </ol>
        {p.waitReason && (e.state === "WAITING" || e.state === "NOT_CONNECTED") && <p className="mt-2 text-[11px] text-amber-200/90">{p.waitReason}</p>}
        {p.error && e.state === "ERROR" && <p className="mt-2 rounded border border-rose-400/30 bg-rose-500/10 p-2 text-[11px] text-rose-200">{p.error}</p>}
      </Section>
      <Section title="Входные данные">{list(p.inputs)}</Section>
      <Section title="Зависимости">{list(p.dependencies)}</Section>
      <Section title="Выходные данные">{list(p.outputs)}</Section>
      {(p.agentId || p.toolId) && <Section title="Исполнитель и инструмент">{list([p.agentId, p.toolId].filter(Boolean) as string[])}</Section>}
    </>
  );
}

function KindView({ e, world }: { e: Entity; world: World }) {
  if (e.process) return <ProcessView e={e} world={world} />;
  if (e.agent)
    return (
      <>
        <Section title="Функциональная сущность">
          <p className="text-xs text-slate-300">{e.agent.role}</p>
          <p className="mt-1 text-[11px] text-slate-500">
            Скорость ×{e.agent.speed} · выполнено задач: {e.agent.completed}
          </p>
        </Section>
        <Section title="Способности">
          <div className="flex flex-wrap gap-1">
            {e.agent.capabilities.map((c) => (
              <span key={c} className="rounded-md border border-amber-300/30 bg-amber-300/10 px-2 py-0.5 text-[11px] text-amber-200">
                {OPERATIONS[c].label}
              </span>
            ))}
          </div>
        </Section>
        <Section title="Текущий процесс">{e.agent.processId ? <EntityChip id={e.agent.processId} world={world} /> : <span className="text-[11px] text-slate-500">Свободен, находится в доке</span>}</Section>
      </>
    );
  if (e.tool)
    return (
      <Section title="Инструмент">
        <p className="text-xs text-slate-300">
          Операция «{OPERATIONS[e.tool.operation].label}» · использований: {e.tool.uses}
        </p>
        {e.tool.formula && <code className="mt-1.5 block rounded-md bg-slate-950/70 p-2 font-mono text-[11px] text-emerald-200">x → {e.tool.formula}</code>}
      </Section>
    );
  if (e.compute)
    return (
      <Section title="Вычислительная мощность">
        <p className="text-xs text-slate-300">Параллельных слотов: {e.compute.capacity}</p>
      </Section>
    );
  if (e.connector)
    return (
      <Section title={isBridgeEntityId(e.id) ? "Защищённый канал моста" : "Внешнее подключение"}>
        <p className="text-xs text-slate-300">Контур: {e.connector.provider}</p>
        <p className="mt-1 text-[11px] leading-snug text-slate-500">
          {isBridgeEntityId(e.id)
            ? e.connector.connected
              ? "Исходящее соединение активно (0 входящих портов в интернете). Все пакеты подписываются ключом устройства Ed25519."
              : "Канал разомкнут или ключи отозваны. Незавершённые операции удерживаются на контрольных точках в SQLite."
            : e.connector.connected
              ? "Включена локальная DEMO-эмуляция. Реальные внешние запросы не отправляются."
              : "Реального подключения нет. Процессы, требующие этот шлюз, находятся в NOT CONNECTED."}
        </p>
      </Section>
    );
  if (e.kind === "domain") {
    const members = Object.values(world.entities).filter((x) => x.domainId === e.id);
    return (
      <Section title={`Компоненты области · ${members.length}`}>
        <div className="flex flex-wrap gap-1">
          {members.map((m) => (
            <EntityChip key={m.id} id={m.id} world={world} />
          ))}
          {!members.length && <span className="text-[11px] text-slate-500">Пока пусто — добавьте компонент</span>}
        </div>
      </Section>
    );
  }
  return null;
}

function Actions({ e, world }: { e: Entity; world: World }) {
  const live = useAether((s) => s.timeView.kind === "live");
  const traceId = useAether((s) => s.traceId);
  const openedId = useAether((s) => s.openedId);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const hasSeries = (e.payload?.series?.length ?? 0) > 1;
  const s = useAether.getState;

  const quick = (operation: "analyze" | "render") => {
    if (!writable()) return;
    const id = materialize(
      draftProcess(s().world, {
        name: `${OPERATIONS[operation].label}: ${e.name}`.slice(0, 48),
        operation,
        goal: `${OPERATIONS[operation].label} для «${e.name}»`,
        inputs: [e.id],
        dependencies: [],
        faultInjection: false,
      }),
    );
    if (id) actions.launch(id);
  };

  const buttons: ReactNode[] = [];
  const add = (key: string, icon: ReactNode, label: string, onClick: () => void, variant: "soft" | "primary" | "danger" | "success" = "soft") =>
    buttons.push(
      <Button key={key} variant={variant} onClick={onClick}>
        {icon}
        {label}
      </Button>,
    );

  add("focus", <Focus size={12} />, "Фокус", () => s().focus(e.id));
  add("open", <Expand size={12} />, openedId === e.id ? "Закрыть" : "Открыть", () => s().setOpened(openedId === e.id ? null : e.id));
  if (e.kind !== "domain") add("trace", <Route size={12} />, traceId === e.id ? "Убрать маршрут" : "Маршрут", () => s().setTrace(traceId === e.id ? null : e.id));
  if (isBridgeEntityId(e.id)) {
    add("open-conn", <Plug size={12} />, "Панель CONNECTION", () => s().setPanel("connection"), "success");
    add("ping-conn", <Zap size={12} />, "Проверить связь", () => useArenaBridge.getState().checkConnection());
  } else if (live) {
    if (e.process) {
      if (e.state === "IDLE") add("run", <Play size={12} />, "Запустить", () => actions.launch(e.id), "primary");
      if (e.process.launched && e.state !== "COMPLETED" && e.state !== "ERROR") add("stop", <Square size={11} />, "Остановить", () => actions.stop(e.id));
      if (e.state === "COMPLETED" || e.state === "ERROR") add("rerun", <RotateCcw size={12} />, "Перезапустить", () => actions.launch(e.id), "primary");
      if (e.state === "ERROR" && e.process.faultInjection) add("nofault", <Zap size={12} />, "Без сбоя", () => actions.retryWithoutFault(e.id));
    }
    if (e.connector)
      add("conn", <Plug size={12} />, e.connector.connected ? "Отключить" : "Подключить (DEMO)", () => actions.connect(e.id, !e.connector!.connected), e.connector.connected ? "soft" : "primary");
    if (e.payload?.formula && e.kind === "result") add("install", <Package size={12} />, "Установить как инструмент", () => actions.installTool(e.id), "success");
    if (e.kind === "result") add("remember", <BookOpen size={12} />, "В память", () => actions.rememberAsKnowledge(e.id));
    if (hasSeries && (e.kind === "data" || e.kind === "result")) {
      add("analyze", <Play size={12} />, "Анализировать", () => quick("analyze"));
      add("render", <Play size={12} />, "Визуализировать", () => quick("render"));
    }
    if (e.kind === "domain") add("create", <Package size={12} />, "Создать компонент здесь", () => s().openCreate("module", e.id), "primary");
    add("link", <Link2 size={12} />, "Связать", () => s().openCreate("link"));
    if (!e.protected) add("del", <Trash2 size={12} />, "Удалить", () => setConfirmDelete(true), "danger");
  }

  const members = e.kind === "domain" ? Object.values(world.entities).filter((x) => x.domainId === e.id).length : 0;
  return (
    <div className="mb-4">
      <div className="flex flex-wrap gap-1.5">{buttons}</div>
      {confirmDelete && (
        <div className="mt-2 rounded-lg border border-rose-400/40 bg-rose-500/10 p-2.5 text-xs text-rose-100">
          Удалить «{e.name}»{members ? ` вместе с ${members} компонентами` : ""}? Пространство перестроится; событие сохранится в истории.
          <div className="mt-2 flex gap-1.5">
            <Button
              variant="danger"
              onClick={() => {
                setConfirmDelete(false);
                actions.remove(e.id);
              }}
            >
              Удалить
            </Button>
            <Button onClick={() => setConfirmDelete(false)}>Отмена</Button>
          </div>
        </div>
      )}
    </div>
  );
}

function Fabric({ e, world }: { e: Entity; world: World }) {
  const links = linksOf(world, e.id);
  const live = useAether((s) => s.timeView.kind === "live");
  if (!links.length) return null;
  return (
    <Section title={`Связи нейроткани · ${links.length}`}>
      <ul className="space-y-1">
        {links.map((l) => {
          const out = l.from === e.id;
          const other = out ? l.to : l.from;
          return (
            <li key={l.id} className="flex items-center gap-1.5">
              <button
                type="button"
                title="Выбрать связь"
                onClick={() => useAether.getState().select({ type: "link", id: l.id })}
                className="w-24 shrink-0 truncate text-left font-mono text-[10px]"
                style={{ color: LINK_META[l.type].color }}
              >
                {out ? "→ " : "← "}
                {out ? LINK_META[l.type].forward : LINK_META[l.type].backward}
              </button>
              <div className="min-w-0 flex-1">
                <EntityChip id={other} world={world} />
              </div>
              {live && (l.type === "relates" || l.type === "depends") && (
                <button type="button" title="Разорвать связь" className="p-1 text-slate-600 hover:text-rose-300" onClick={() => actions.unlink(l.id)}>
                  <Unlink size={12} />
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </Section>
  );
}

function EntityInspector({ e, world, ghost }: { e: Entity; world: World; ghost: boolean }) {
  const events = useAether((s) => s.events);
  const color = domainColorOf(world, e);
  const domain = e.domainId ? world.entities[e.domainId] : null;
  return (
    <Panel
      className="h-full"
      onClose={() => useAether.getState().select(null)}
      eyebrow={
        <>
          <span style={{ color }}>{e.typeName ?? KIND_META[e.kind].label}</span>
          <span className="font-mono normal-case tracking-normal text-slate-600">{e.id}</span>
        </>
      }
      title={e.name}
    >
      <div className="mb-3 flex flex-wrap items-center gap-1.5">
        <StateBadge state={e.state} />
        {isBridgeEntityId(e.id) && (
          <span className="rounded-sm border border-emerald-400/45 bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[10px] tracking-wider text-emerald-200">
            ARENA BRIDGE
          </span>
        )}
        {e.synthetic && e.kind !== "domain" && <DemoTag />}
        {ghost && <span className="rounded-sm border border-fuchsia-400/40 px-1.5 py-0.5 font-mono text-[10px] text-fuchsia-300">ПРОТОТИП</span>}
        {domain && (
          <button type="button" className="text-[11px] text-slate-500 hover:text-slate-200" onClick={() => useAether.getState().select({ type: "entity", id: domain.id })}>
            в области «{domain.name}»
          </button>
        )}
      </div>
      {!ghost && <Actions key={e.id} e={e} world={world} />}
      {e.purpose && !e.process && <p className="mb-4 text-xs leading-relaxed text-slate-400">{e.purpose}</p>}
      {(e.kind === "module" || e.kind === "domain") && (
        <p className="mb-4 font-mono text-[10px] text-slate-500">Генератор: {blueprintSummary(describeBlueprint(e, color))}</p>
      )}
      <KindView e={e} world={world} />
      <PayloadView entity={e} color={color} />
      <Fabric e={e} world={world} />
      <History events={events} id={e.id} />
    </Panel>
  );
}

function LinkInspector({ l, world }: { l: Link; world: World }) {
  const events = useAether((s) => s.events);
  const live = useAether((s) => s.timeView.kind === "live");
  const meta = LINK_META[l.type];
  const to = world.entities[l.to];
  const born = events.find((e) => e.ops.some((o) => o.op === "link" && o.link.id === l.id));
  return (
    <Panel
      className="h-full"
      onClose={() => useAether.getState().select(null)}
      eyebrow={
        <>
          <span style={{ color: meta.color }}>Маршрут нейроткани</span>
          <span className="font-mono normal-case tracking-normal text-slate-600">{l.id}</span>
        </>
      }
      title={meta.label}
    >
      <div className="mb-4 space-y-1.5">
        <EntityChip id={l.from} world={world} />
        <div className="pl-3 font-mono text-[11px]" style={{ color: meta.color }}>
          ↓ {meta.forward}
        </div>
        <EntityChip id={l.to} world={world} />
      </div>
      <p className="mb-3 text-[11px] text-slate-500">
        Состояние: {to?.state === "ACTIVE" && l.type !== "relates" && l.type !== "produces" ? <span style={{ color: STATE_META.ACTIVE.color }}>идёт поток</span> : "установлен"}
        {born && (
          <>
            {" · "}создан событием #{born.seq} ({formatTime(born.t)})
          </>
        )}
      </p>
      <div className="mb-4 flex flex-wrap gap-1.5">
        <Button onClick={() => useAether.getState().setTrace(l.to)}>
          <Route size={12} /> Проследить маршрут
        </Button>
        {born && (
          <Button onClick={() => useAether.getState().setTimeView({ kind: "past", seq: born.seq })}>Момент создания</Button>
        )}
        {live && (
          <Button variant="danger" onClick={() => actions.unlink(l.id)}>
            <Unlink size={12} /> Удалить связь
          </Button>
        )}
      </div>
      <History events={events} id={l.to} />
    </Panel>
  );
}

export function Inspector() {
  const selection = useAether((s) => s.selection);
  const sandbox = useAether((s) => s.evolution.sandbox);
  const world = useVisibleWorld();
  if (!selection) return null;
  if (selection.type === "link") {
    const l = world.links[selection.id] ?? sandbox?.links[selection.id];
    return l ? <LinkInspector key={l.id} l={l} world={sandbox?.links[selection.id] ? sandbox : world} /> : null;
  }
  const real = world.entities[selection.id];
  const e = real ?? sandbox?.entities[selection.id];
  if (!e) return null;
  return <EntityInspector key={e.id} e={e} world={real ? world : sandbox!} ghost={!real} />;
}
