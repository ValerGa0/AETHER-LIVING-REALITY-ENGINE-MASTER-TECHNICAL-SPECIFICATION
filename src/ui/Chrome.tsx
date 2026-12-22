// Minimal chrome: identity, time status, display modes and the action dock.

import { useState } from "react";
import {
  Activity,
  Box,
  Boxes,
  CircleHelp,
  Dna,
  DraftingCompass,
  Map as MapIcon,
  Maximize,
  Pause,
  Plug,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Waypoints,
  Workflow,
} from "lucide-react";
import { cn } from "../utils/cn";
import { useAether, type DisplayMode, type PanelId } from "../core/store";
import { useArenaBridge } from "../bridge/bridgeStore";
import { evolution } from "../core/actions";
import { runDemoScenario } from "./demo";
import { Button } from "./common";

export const MODES: { id: DisplayMode; label: string; icon: typeof Box }[] = [
  { id: "reality", label: "Реальность", icon: Box },
  { id: "fabric", label: "Нейроткань", icon: Waypoints },
  { id: "states", label: "Состояния", icon: Activity },
  { id: "blueprint", label: "Чертёж", icon: DraftingCompass },
];

function Logo() {
  return (
    <svg viewBox="0 0 32 32" className="h-8 w-8" aria-hidden>
      <path d="M16 2 28 9v14l-12 7L4 23V9z" fill="none" stroke="#7dd3fc" strokeWidth="1.4" />
      <path d="M16 8 22 22M16 8 10 22M12.4 17h7.2" stroke="#e2e8f0" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="16" cy="8" r="2" fill="#f0abfc" />
      <circle cx="28" cy="9" r="1.6" fill="#7dd3fc" />
      <circle cx="4" cy="23" r="1.6" fill="#5eead4" />
    </svg>
  );
}

function TimeStatus() {
  const timeView = useAether((s) => s.timeView);
  const sandbox = useAether((s) => !!s.evolution.sandbox);
  const traceId = useAether((s) => s.traceId);
  const [tone, label] =
    timeView.kind === "past"
      ? ["amber", `ПРОШЛОЕ · событие #${timeView.seq}`]
      : timeView.kind === "compare"
        ? ["violet", `СРАВНЕНИЕ #${timeView.a} ↔ #${timeView.b}`]
        : sandbox
          ? ["fuchsia", "ИЗОЛИРОВАННЫЙ ПРОТОТИП"]
          : traceId
            ? ["sky", "ТРАССИРОВКА МАРШРУТА"]
            : ["emerald", "LIVE"];
  const tones: Record<string, string> = {
    emerald: "text-emerald-300 border-emerald-400/30",
    amber: "text-amber-300 border-amber-400/40",
    violet: "text-violet-300 border-violet-400/40",
    fuchsia: "text-fuchsia-300 border-fuchsia-400/40",
    sky: "text-sky-300 border-sky-400/40",
  };
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-sm border bg-slate-950/60 px-1.5 py-0.5 font-mono text-[10px] tracking-wider", tones[tone])}>
      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-current" />
      {label}
    </span>
  );
}

export function TopBar() {
  const mode = useAether((s) => s.mode);
  const simSpeed = useAether((s) => s.simSpeed);
  const setMode = useAether((s) => s.setMode);
  const camera = useAether((s) => s.camera);
  const reset = useAether((s) => s.reset);
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <header className="pointer-events-none absolute inset-x-0 top-0 z-30 flex flex-wrap items-start justify-between gap-2 p-2.5 sm:p-3">
      <div className="pointer-events-auto flex items-center gap-2.5">
        <Logo />
        <div>
          <div className="flex items-baseline gap-2">
            <span className="text-[17px] font-extrabold tracking-[0.34em] text-slate-50">AETHER</span>
            <span className="hidden text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500 xl:inline">living reality engine</span>
          </div>
          <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
            <TimeStatus />
            <BridgeTopBadge />
            <span
              title="Все данные, агенты и результаты в прототипе синтетические и вычисляются локально в браузере"
              className="rounded-sm border border-sky-400/30 bg-sky-500/10 px-1.5 py-0.5 font-mono text-[10px] tracking-wider text-sky-300"
            >
              DEMO MODE<span className="hidden xl:inline"> · синтетика</span>
            </span>
          </div>
        </div>
      </div>

      <nav aria-label="Режим отображения" className="glass pointer-events-auto order-3 flex rounded-lg p-1 md:order-none">
        {MODES.map((m, i) => (
          <button
            key={m.id}
            type="button"
            onClick={() => setMode(m.id)}
            title={`${m.label} (клавиша ${i + 1})`}
            className={cn(
              "flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors",
              mode === m.id ? "bg-slate-200 text-slate-950" : "text-slate-400 hover:text-slate-100",
            )}
          >
            <m.icon size={14} />
            <span className="hidden lg:inline">{m.label}</span>
          </button>
        ))}
      </nav>

      <div className="glass pointer-events-auto relative flex items-center gap-0.5 rounded-lg p-1">
        <button
          type="button"
          title="Пауза симуляции (Пробел)"
          onClick={() => useAether.setState({ simSpeed: simSpeed ? 0 : 1 })}
          className={cn("rounded-md p-1.5", simSpeed === 0 ? "bg-amber-300 text-slate-950" : "text-slate-400 hover:text-slate-100")}
        >
          <Pause size={14} />
        </button>
        {[1, 2, 4].map((v) => (
          <button
            key={v}
            type="button"
            onClick={() => useAether.setState({ simSpeed: v })}
            className={cn("hidden rounded-md px-1.5 py-1 font-mono text-[11px] sm:block", simSpeed === v ? "bg-slate-200 text-slate-950" : "text-slate-400 hover:text-slate-100")}
          >
            {v}×
          </button>
        ))}
        <span className="mx-1 h-4 w-px bg-slate-600/50" />
        <Button variant="ghost" className="p-1.5" title="Обзор всей реальности (0)" onClick={() => camera("overview")}>
          <Maximize size={14} />
        </Button>
        <Button variant="ghost" className="p-1.5" title="Вид сверху" onClick={() => camera("top")}>
          <MapIcon size={14} />
        </Button>
        <Button variant="ghost" className="p-1.5" title="Поиск и команды (Ctrl+K)" onClick={() => useAether.setState({ paletteOpen: true })}>
          <Search size={14} />
        </Button>
        <Button variant="ghost" className="p-1.5" title="Сбросить демо-реальность" onClick={() => setConfirmReset((v) => !v)}>
          <RotateCcw size={14} />
        </Button>
        {confirmReset && (
          <div className="glass absolute right-0 top-11 w-64 rounded-lg p-3 text-xs text-slate-300">
            Стереть локальную историю и вернуть начальную DEMO-реальность?
            <div className="mt-2 flex justify-end gap-1.5">
              <Button variant="ghost" onClick={() => setConfirmReset(false)}>
                Отмена
              </Button>
              <Button
                variant="danger"
                onClick={() => {
                  setConfirmReset(false);
                  evolution.close();
                  reset();
                }}
              >
                Сбросить
              </Button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}

function BridgeTopBadge() {
  const conn = useArenaBridge((s) => s.connectionState);
  const rtt = useArenaBridge((s) => s.heartbeatRttMs);
  const panel = useAether((s) => s.panel);
  const setPanel = useAether((s) => s.setPanel);

  const cls =
    conn === "CONNECTED"
      ? "border-emerald-400/45 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25"
      : conn === "RECONNECTING"
        ? "border-amber-300/45 bg-amber-400/15 text-amber-200 hover:bg-amber-400/25"
        : conn === "REVOKED"
          ? "border-rose-400/50 bg-rose-500/15 text-rose-200 hover:bg-rose-500/25"
          : "border-slate-400/35 bg-slate-800/70 text-slate-300 hover:bg-slate-700/70";

  return (
    <button
      type="button"
      onClick={() => setPanel(panel === "connection" ? null : "connection")}
      title="Открыть раздел CONNECTION (ARENA Persistent Bridge · клавиша C)"
      className={cn(
        "inline-flex items-center gap-1.5 rounded-sm border px-1.5 py-0.5 font-mono text-[10px] tracking-wider transition-colors",
        cls,
      )}
    >
      <span
        className={cn(
          "h-1.5 w-1.5 rounded-full",
          conn === "CONNECTED"
            ? "bg-emerald-400 shadow-[0_0_6px_#34d399]"
            : conn === "RECONNECTING"
              ? "animate-ping bg-amber-300"
              : conn === "REVOKED"
                ? "bg-rose-400"
                : "bg-slate-400",
        )}
      />
      <span>CONNECTION · {conn}</span>
      {conn === "CONNECTED" && <span className="hidden text-slate-300 sm:inline">· {rtt}мс</span>}
    </button>
  );
}

const DOCK: { id: PanelId; label: string; icon: typeof Plus }[] = [
  { id: "connection", label: "Связь", icon: Plug },
  { id: "create", label: "Создать", icon: Plus },
  { id: "processes", label: "Процессы", icon: Workflow },
  { id: "evolution", label: "Эволюция", icon: Dna },
  { id: "registry", label: "Реестр", icon: Boxes },
  { id: "help", label: "Справка", icon: CircleHelp },
];

export function Dock() {
  const panel = useAether((s) => s.panel);
  const setPanel = useAether((s) => s.setPanel);
  const demoRunning = useAether((s) => s.demoRunning);
  const conn = useArenaBridge((s) => s.connectionState);
  const bridgeQueue = useArenaBridge((s) => s.tasks.filter((t) => t.status === "RUNNING" || t.status === "AWAITING_APPROVAL").length);
  const activeCount = useAether((s) => Object.values(s.world.entities).filter((e) => e.kind === "process" && e.state === "ACTIVE").length);
  const errorCount = useAether((s) => Object.values(s.world.entities).filter((e) => e.kind === "process" && e.state === "ERROR").length);

  return (
    <nav
      aria-label="Действия"
      className="glass pointer-events-auto absolute bottom-[150px] left-1/2 z-30 flex max-w-[calc(100vw-16px)] -translate-x-1/2 gap-0.5 overflow-x-auto rounded-xl p-1 sm:gap-1 sm:p-1.5 lg:bottom-auto lg:left-3 lg:top-1/2 lg:-translate-y-1/2 lg:translate-x-0 lg:flex-col"
    >
      {DOCK.map((d) => (
        <button
          key={d.id}
          type="button"
          onClick={() => setPanel(panel === d.id ? null : d.id)}
          className={cn(
            "relative flex w-12 shrink-0 flex-col items-center gap-1 rounded-lg py-2 text-[10px] font-semibold transition-colors sm:w-14",
            panel === d.id
              ? d.id === "connection"
                ? "bg-emerald-300 text-slate-950"
                : "bg-sky-300 text-slate-950"
              : d.id === "connection"
                ? "text-emerald-300 hover:bg-emerald-400/10 hover:text-emerald-200"
                : "text-slate-400 hover:bg-slate-400/10 hover:text-slate-100",
          )}
        >
          <d.icon size={17} />
          {d.label}
          {d.id === "connection" && (
            <span
              className={cn(
                "absolute right-1.5 top-1.5 h-2 w-2 rounded-full",
                conn === "CONNECTED"
                  ? "bg-emerald-400 shadow-[0_0_6px_#34d399]"
                  : conn === "RECONNECTING"
                    ? "animate-ping bg-amber-300"
                    : "bg-rose-400",
              )}
            />
          )}
          {d.id === "connection" && bridgeQueue > 0 && (
            <span className="absolute left-1 top-1 rounded-full bg-emerald-300 px-1 font-mono text-[8.5px] font-bold text-slate-950">
              {bridgeQueue}
            </span>
          )}
          {d.id === "processes" && (activeCount > 0 || errorCount > 0) && (
            <span className={cn("absolute right-1 top-1 rounded-full px-1 font-mono text-[9px] text-slate-950", activeCount ? "bg-cyan-300" : "bg-rose-400")}>
              {activeCount || errorCount}
            </span>
          )}
        </button>
      ))}
      <span className="my-0.5 hidden h-px bg-slate-600/40 lg:block" />
      <button
        type="button"
        disabled={demoRunning}
        onClick={() => void runDemoScenario()}
        className="flex w-14 flex-col items-center gap-1 rounded-lg py-2 text-[10px] font-semibold text-fuchsia-300 hover:bg-fuchsia-400/10 disabled:opacity-40"
        title="Показать полный цикл: данные → анализ → код → решение"
      >
        <Sparkles size={17} />
        Демо
      </button>
    </nav>
  );
}
