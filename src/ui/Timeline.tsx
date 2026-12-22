// TIME DIMENSION — event journal, scrubbing, replay and state comparison.

import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, GitCompare, History as HistoryIcon, List, Pause, Play, Radio, X } from "lucide-react";
import { cn } from "../utils/cn";
import { useAether } from "../core/store";
import { CATEGORY_META, KIND_META, LINK_META } from "../core/meta";
import type { EventCategory, World, WorldEvent } from "../core/types";
import { diffWorlds, replay } from "../core/world";
import { Button, EntityChip, formatTime, Panel, Section } from "./common";

function indexOfSeq(events: WorldEvent[], seq: number) {
  let lo = 0;
  let hi = events.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (events[mid].seq <= seq) lo = mid;
    else hi = mid - 1;
  }
  return lo;
}

function Track({ events, value, onChange, marker, label }: { events: WorldEvent[]; value: number; onChange: (i: number) => void; marker?: number; label?: string }) {
  const n = events.length;
  const ticks = useMemo(() => {
    const max = 220;
    const step = Math.max(1, Math.ceil(n / max));
    const out: { i: number; c: EventCategory }[] = [];
    for (let i = 0; i < n; i += step) {
      const bucket = events.slice(i, i + step);
      const main = bucket.find((e) => e.category !== "process") ?? bucket[0];
      out.push({ i, c: main.category });
    }
    return out;
  }, [events, n]);
  const pct = (i: number) => (n <= 1 ? 100 : (i / (n - 1)) * 100);
  return (
    <div className="flex min-w-0 flex-1 items-center gap-2">
      {label && <span className="w-3 font-mono text-[10px] text-violet-300">{label}</span>}
      <div className="relative h-7 min-w-0 flex-1">
        <div className="pointer-events-none absolute inset-x-[7px] inset-y-0">
          <div className="absolute inset-x-0 top-1/2 h-px bg-slate-600/50" />
          {ticks.map((t) => (
            <span
              key={t.i}
              className="absolute top-1/2 w-[2px] -translate-x-1/2 -translate-y-1/2 rounded-full"
              style={{ left: `${pct(t.i)}%`, height: t.c === "process" ? 8 : t.c === "evolution" ? 20 : 13, background: CATEGORY_META[t.c].color, opacity: t.i <= value ? 0.95 : 0.25 }}
            />
          ))}
          {marker !== undefined && <span className="absolute -top-0.5 h-8 w-px bg-violet-300" style={{ left: `${pct(marker)}%` }} />}
        </div>
        <input
          type="range"
          aria-label="Временная шкала"
          min={0}
          max={Math.max(0, n - 1)}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="ae-range absolute inset-0 w-full"
        />
      </div>
    </div>
  );
}

function Journal({ events, current, onPick, onClose }: { events: WorldEvent[]; current: number; onPick: (e: WorldEvent) => void; onClose: () => void }) {
  const [filter, setFilter] = useState<EventCategory | null>(null);
  const list = events.filter((e) => !filter || e.category === filter).slice(-200).reverse();
  return (
    <div className="glass ae-rise pointer-events-auto absolute bottom-full right-0 mb-2 flex max-h-[55vh] w-[min(440px,calc(100vw-24px))] flex-col rounded-xl">
      <div className="flex items-center justify-between border-b border-slate-500/15 px-3 py-2">
        <span className="text-xs font-bold">Журнал событий · {events.length}</span>
        <button type="button" onClick={onClose} aria-label="Закрыть" className="text-slate-500 hover:text-slate-200">
          <X size={14} />
        </button>
      </div>
      <div className="flex flex-wrap gap-1 px-3 py-2">
        {(Object.keys(CATEGORY_META) as EventCategory[]).map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setFilter(filter === c ? null : c)}
            className={cn("rounded-sm border px-1.5 py-0.5 text-[10px]", filter === c ? "bg-slate-200 text-slate-950" : "text-slate-400")}
            style={{ borderColor: `${CATEGORY_META[c].color}55` }}
          >
            {CATEGORY_META[c].label}
          </button>
        ))}
      </div>
      <ul className="ae-scroll min-h-0 flex-1 overflow-y-auto px-2 pb-2">
        {list.map((e) => (
          <li key={e.seq}>
            <button type="button" onClick={() => onPick(e)} className={cn("flex w-full gap-2 rounded px-1.5 py-1 text-left hover:bg-slate-400/10", e.seq === current && "bg-amber-300/10")}>
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: CATEGORY_META[e.category].color }} />
              <span className="min-w-0 flex-1">
                <span className="block text-[11px] leading-snug text-slate-200">{e.title}</span>
                <span className="font-mono text-[10px] text-slate-500">
                  #{e.seq} · {formatTime(e.t)} · {e.actor}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Timeline() {
  const events = useAether((s) => s.events);
  const timeView = useAether((s) => s.timeView);
  const setTimeView = useAether((s) => s.setTimeView);
  const [playing, setPlaying] = useState(false);
  const [journal, setJournal] = useState(false);
  const last = events.length - 1;
  const idx = timeView.kind === "past" ? indexOfSeq(events, timeView.seq) : timeView.kind === "compare" ? indexOfSeq(events, timeView.b) : last;
  const aIdx = timeView.kind === "compare" ? indexOfSeq(events, timeView.a) : 0;
  const current = events[idx];

  const goIndex = (i: number) => {
    const all = useAether.getState().events;
    if (i >= all.length - 1) setTimeView({ kind: "live" });
    else setTimeView({ kind: "past", seq: all[Math.max(0, i)].seq });
  };

  useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => {
      const s = useAether.getState();
      const at = s.timeView.kind === "past" ? indexOfSeq(s.events, s.timeView.seq) : s.events.length - 1;
      if (at >= s.events.length - 2) {
        s.setTimeView({ kind: "live" });
        setPlaying(false);
      } else s.setTimeView({ kind: "past", seq: s.events[at + 1].seq });
    }, 380);
    return () => clearInterval(t);
  }, [playing]);

  const togglePlay = () => {
    if (!playing && timeView.kind !== "past") {
      // Frame the whole present first, then rewind and let reality grow back into view.
      useAether.getState().camera("overview");
      setTimeout(() => {
        setTimeView({ kind: "past", seq: useAether.getState().events[0].seq });
        setPlaying(true);
      }, 80);
      return;
    }
    setPlaying(!playing);
  };

  const toggleCompare = () => {
    setPlaying(false);
    if (timeView.kind === "compare") return setTimeView({ kind: "live" });
    const b = events[idx].seq;
    const a = events[Math.max(0, Math.min(idx - 1, indexOfSeq(events, b) - 8))].seq;
    useAether.getState().select(null);
    setTimeView({ kind: "compare", a, b });
  };

  return (
    <footer className="pointer-events-none absolute inset-x-2 bottom-2 z-20 sm:inset-x-3 sm:bottom-3">
      <div className="glass pointer-events-auto relative rounded-xl px-2.5 py-2">
        {journal && (
          <Journal
            events={events}
            current={current?.seq ?? 0}
            onClose={() => setJournal(false)}
            onPick={(e) => {
              setJournal(false);
              setPlaying(false);
              goIndex(indexOfSeq(events, e.seq));
              const first = e.refs[0];
              if (first) {
                const s = useAether.getState();
                setTimeout(() => {
                  s.select({ type: "entity", id: first });
                  s.focus(first);
                }, 50);
              }
            }}
          />
        )}
        <div className="flex items-center gap-1.5">
          <Button variant="ghost" className="hidden p-1.5 sm:inline-flex" title="Предыдущее событие" onClick={() => goIndex(idx - 1)} disabled={timeView.kind === "compare"}>
            <ChevronLeft size={15} />
          </Button>
          <Button variant="soft" className="p-1.5" title="Воспроизвести историю реальности" onClick={togglePlay} disabled={timeView.kind === "compare"}>
            {playing ? <Pause size={15} /> : <Play size={15} />}
          </Button>
          <Button variant="ghost" className="hidden p-1.5 sm:inline-flex" title="Следующее событие" onClick={() => goIndex(idx + 1)} disabled={timeView.kind === "compare"}>
            <ChevronRight size={15} />
          </Button>
          {timeView.kind === "compare" ? (
            <div className="flex min-w-0 flex-1 flex-col">
              <Track label="A" events={events} value={aIdx} onChange={(i) => setTimeView({ kind: "compare", a: events[i].seq, b: timeView.b })} marker={idx} />
              <Track label="B" events={events} value={idx} onChange={(i) => setTimeView({ kind: "compare", a: timeView.a, b: events[i].seq })} marker={aIdx} />
            </div>
          ) : (
            <Track
              events={events}
              value={idx}
              onChange={(i) => {
                setPlaying(false);
                goIndex(i);
              }}
            />
          )}
          <Button
            variant={timeView.kind === "live" ? "ghost" : "primary"}
            className={cn("px-2", timeView.kind === "live" && "text-emerald-300")}
            onClick={() => {
              setPlaying(false);
              setTimeView({ kind: "live" });
            }}
          >
            <Radio size={13} /> LIVE
          </Button>
          <Button variant={timeView.kind === "compare" ? "primary" : "soft"} title="Сравнить два состояния" onClick={toggleCompare}>
            <GitCompare size={13} />
            <span className="hidden md:inline">Сравнить</span>
          </Button>
          <Button variant={journal ? "primary" : "soft"} title="Журнал событий" onClick={() => setJournal(!journal)}>
            <List size={13} />
            <span className="hidden md:inline">Журнал</span>
          </Button>
        </div>
        {current && (
          <div className="mt-0.5 flex items-center gap-2 px-1 text-[11px]">
            <HistoryIcon size={11} className="shrink-0 text-slate-500" />
            <span className="shrink-0 font-mono text-slate-500">
              #{current.seq} {formatTime(current.t)}
            </span>
            <span className="truncate" style={{ color: CATEGORY_META[current.category].color }}>
              {current.title}
            </span>
          </div>
        )}
      </div>
    </footer>
  );
}

const FIELD_LABEL: Record<string, string> = {
  state: "состояние",
  "process.step": "шаг",
  "process.outputs": "выходы",
  "process.agentId": "агент",
  "process.launched": "запуск",
  "agent.processId": "назначение",
  "agent.completed": "выполнено",
  "tool.uses": "использования",
  "process.runs": "запуски",
  "connector.connected": "подключение",
};

export function ComparePanel() {
  const events = useAether((s) => s.events);
  const timeView = useAether((s) => s.timeView);
  const a = timeView.kind === "compare" ? timeView.a : null;
  const b = timeView.kind === "compare" ? timeView.b : null;
  const data = useMemo(() => {
    if (a === null || b === null) return null;
    const wa = replay(events, a);
    const wb = replay(events, b);
    return { wa, wb, d: diffWorlds(wa, wb) };
  }, [events, a, b]);
  if (!data) return null;
  const { wa, wb, d } = data;
  const group = (title: string, ids: string[], world: World, color: string) =>
    ids.length > 0 && (
      <Section title={`${title} · ${ids.length}`}>
        <div className="flex flex-wrap gap-1 rounded-md border-l-2 pl-2" style={{ borderColor: color }}>
          {ids.map((id) => (
            <EntityChip key={id} id={id} world={world} />
          ))}
        </div>
      </Section>
    );
  const linkLine = (id: string, world: World) => {
    const l = world.links[id];
    if (!l) return null;
    return (
      <li key={id} className="truncate text-[11px] text-slate-400">
        {world.entities[l.from]?.name} <span style={{ color: LINK_META[l.type].color }}>{LINK_META[l.type].forward}</span> {world.entities[l.to]?.name}
      </li>
    );
  };
  return (
    <Panel
      title={`Состояние #${a} → #${b}`}
      eyebrow="Сравнение реальности"
      onClose={() => useAether.getState().setTimeView({ kind: "live" })}
      className="h-full"
    >
      <p className="mb-3 text-[11px] text-slate-500">
        В пространстве: <span className="text-emerald-300">новое</span>, <span className="text-rose-300">удалённое</span>, <span className="text-amber-300">изменённое</span>. Двигайте ползунки A и B внизу.
      </p>
      {!d.added.length && !d.removed.length && !d.changed.length && !d.addedLinks.length && !d.removedLinks.length && <p className="text-xs text-slate-400">Различий нет.</p>}
      {group("Появилось", d.added, wb, "#4ade80")}
      {group("Исчезло", d.removed, wa, "#ff4d6d")}
      {d.changed.length > 0 && (
        <Section title={`Изменилось · ${d.changed.length}`}>
          <ul className="space-y-1.5 border-l-2 border-amber-300 pl-2">
            {d.changed.map((c) => (
              <li key={c.id}>
                <EntityChip id={c.id} world={wb} />
                <div className="mt-0.5 text-[10px] text-slate-500">
                  {c.fields.slice(0, 5).map((f) => FIELD_LABEL[f] ?? f).join(", ")}
                  {wa.entities[c.id]?.state !== wb.entities[c.id]?.state && ` · ${wa.entities[c.id]?.state} → ${wb.entities[c.id]?.state}`}
                  <span className="ml-1 text-slate-600">{KIND_META[wb.entities[c.id].kind].label}</span>
                </div>
              </li>
            ))}
          </ul>
        </Section>
      )}
      {d.addedLinks.length > 0 && (
        <Section title={`Новые связи · ${d.addedLinks.length}`}>
          <ul>{d.addedLinks.slice(0, 20).map((id) => linkLine(id, wb))}</ul>
        </Section>
      )}
      {d.removedLinks.length > 0 && (
        <Section title={`Удалённые связи · ${d.removedLinks.length}`}>
          <ul>{d.removedLinks.slice(0, 20).map((id) => linkLine(id, wa))}</ul>
        </Section>
      )}
    </Panel>
  );
}
