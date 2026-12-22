import { useEffect, useMemo, useState, type ButtonHTMLAttributes, type ReactNode } from "react";
import { X } from "lucide-react";
import { cn } from "../utils/cn";
import { useAether } from "../core/store";
import { STATE_META } from "../core/meta";
import type { EntityState, World } from "../core/types";
import { visibleWorld } from "../engines/reality/scene";
import { useArenaBridge } from "../bridge/bridgeStore";
import { buildBridgeProjection } from "../bridge/realityProjection";

/** The world at the currently viewed moment (live, past or compare-B), including the non-destructive ARENA Bridge projection in live mode. */
export function useVisibleWorld(): World {
  const world = useAether((s) => s.world);
  const events = useAether((s) => s.events);
  const timeView = useAether((s) => s.timeView);
  const projectIn3D = useArenaBridge((s) => s.projectIn3D);
  const connectionState = useArenaBridge((s) => s.connectionState);
  const heartbeatSeq = useArenaBridge((s) => s.heartbeatSeq);
  const heartbeatRttMs = useArenaBridge((s) => s.heartbeatRttMs);
  const lastHeartbeatAt = useArenaBridge((s) => s.lastHeartbeatAt);
  const agent = useArenaBridge((s) => s.agent);
  const permissions = useArenaBridge((s) => s.permissions);
  const tasks = useArenaBridge((s) => s.tasks);
  const packets = useArenaBridge((s) => s.packets);
  const backups = useArenaBridge((s) => s.backups);

  return useMemo(() => {
    const base = visibleWorld(world, events, timeView);
    if (timeView.kind !== "live" || !projectIn3D) return base;
    return buildBridgeProjection(base, {
      projectIn3D,
      connectionState,
      heartbeatSeq,
      heartbeatRttMs,
      lastHeartbeatAt,
      agent,
      permissions,
      tasks,
      packets,
      backups,
    }).mergedWorld;
  }, [
    world,
    events,
    timeView,
    projectIn3D,
    connectionState,
    heartbeatSeq,
    heartbeatRttMs,
    lastHeartbeatAt,
    agent,
    permissions,
    tasks,
    packets,
    backups,
  ]);
}

export function goTo(id: string) {
  const s = useAether.getState();
  s.select({ type: "entity", id });
  s.focus(id);
}

export function StateBadge({ state, className }: { state: EntityState; className?: string }) {
  const meta = STATE_META[state];
  return (
    <span
      title={meta.hint}
      className={cn("inline-flex items-center gap-1.5 rounded-sm border px-1.5 py-0.5 font-mono text-[10px] tracking-wider", className)}
      style={{ color: meta.color, borderColor: `${meta.color}55`, background: `${meta.color}14` }}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", state === "ACTIVE" && "animate-pulse")} style={{ background: meta.color }} />
      {meta.label}
    </span>
  );
}

export function DemoTag({ className }: { className?: string }) {
  return (
    <span className={cn("rounded-sm border border-sky-400/30 bg-sky-400/10 px-1.5 py-0.5 font-mono text-[10px] tracking-wider text-sky-300", className)}>
      DEMO
    </span>
  );
}

type Variant = "primary" | "soft" | "ghost" | "danger" | "success";

export function Button({ variant = "soft", className, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button
      type="button"
      {...props}
      className={cn(
        "inline-flex items-center justify-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40",
        variant === "primary" && "bg-sky-300 text-slate-950 hover:bg-sky-200",
        variant === "success" && "bg-emerald-300 text-slate-950 hover:bg-emerald-200",
        variant === "soft" && "border border-slate-500/25 bg-slate-400/10 text-slate-200 hover:border-slate-400/50 hover:bg-slate-400/20",
        variant === "ghost" && "text-slate-400 hover:bg-slate-400/10 hover:text-slate-100",
        variant === "danger" && "border border-rose-400/30 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20",
        className,
      )}
    />
  );
}

export function Panel({
  title,
  eyebrow,
  onClose,
  children,
  className,
  actions,
}: {
  title: ReactNode;
  eyebrow?: ReactNode;
  onClose?: () => void;
  children: ReactNode;
  className?: string;
  actions?: ReactNode;
}) {
  return (
    <section className={cn("glass ae-rise flex min-h-0 flex-col rounded-xl", className)}>
      <header className="flex items-start gap-2 border-b border-slate-500/15 px-4 pb-3 pt-3.5">
        <div className="min-w-0 flex-1">
          {eyebrow && <div className="mb-1 flex flex-wrap items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">{eyebrow}</div>}
          <h2 className="text-[15px] font-bold leading-snug text-slate-100">{title}</h2>
        </div>
        {actions}
        {onClose && (
          <button type="button" aria-label="Закрыть" onClick={onClose} className="rounded p-1 text-slate-500 hover:bg-slate-400/10 hover:text-slate-200">
            <X size={15} />
          </button>
        )}
      </header>
      <div className="ae-scroll min-h-0 flex-1 overflow-y-auto px-4 py-3">{children}</div>
    </section>
  );
}

export function Section({ title, children, extra }: { title: string; children: ReactNode; extra?: ReactNode }) {
  return (
    <div className="mb-4 last:mb-0">
      <div className="mb-1.5 flex items-center justify-between">
        <h3 className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">{title}</h3>
        {extra}
      </div>
      {children}
    </div>
  );
}

/** `group` is for composite content (checklists, chips) that must not sit inside a <label>. */
export function Field({ label, children, hint, group }: { label: string; children: ReactNode; hint?: ReactNode; group?: boolean }) {
  const Tag = group ? "div" : "label";
  return (
    <Tag className="mb-3 block" {...(group ? { role: "group", "aria-label": label } : {})}>
      <span className="mb-1 block text-[11px] font-semibold text-slate-400">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-[11px] leading-snug text-slate-500">{hint}</span>}
    </Tag>
  );
}

export const inputCls =
  "w-full rounded-md border border-slate-500/25 bg-slate-950/70 px-2.5 py-1.5 text-[13px] text-slate-100 outline-none placeholder:text-slate-600 focus:border-sky-300/60";

export function EntityChip({ id, world, onClick }: { id: string; world: World; onClick?: () => void }) {
  const e = world.entities[id];
  if (!e) return <span className="font-mono text-[11px] text-rose-400/80">{id} (удалён)</span>;
  return (
    <button
      type="button"
      onClick={onClick ?? (() => goTo(id))}
      className="inline-flex max-w-full items-center gap-1.5 rounded-md border border-slate-500/20 bg-slate-400/[0.07] px-2 py-1 text-left text-xs text-slate-200 hover:border-sky-300/40 hover:bg-sky-300/10"
    >
      <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: e.domain?.color ?? STATE_META[e.state].color }} />
      <span className="truncate">{e.name}</span>
    </button>
  );
}

export function Sparkline({ series, marks = [], color = "#38d5ff" }: { series: number[]; marks?: number[]; color?: string }) {
  if (series.length < 2) return null;
  const min = Math.min(...series);
  const max = Math.max(...series);
  const x = (i: number) => (i / (series.length - 1)) * 300;
  const y = (v: number) => 58 - ((v - min) / (max - min || 1)) * 52;
  const path = series.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join("");
  return (
    <div className="rounded-md border border-slate-500/15 bg-slate-950/60 p-2">
      <svg viewBox="0 0 300 62" className="h-16 w-full" preserveAspectRatio="none">
        <path d={`${path}L300,62L0,62Z`} fill={color} opacity={0.1} />
        <path d={path} fill="none" stroke={color} strokeWidth={1.4} vectorEffect="non-scaling-stroke" />
        {marks.map((i) => (
          <circle key={i} cx={x(i)} cy={y(series[i])} r={3} fill="#ff4d6d" />
        ))}
      </svg>
      <div className="mt-1 flex justify-between font-mono text-[10px] text-slate-500">
        <span>min {min.toFixed(2)}</span>
        <span>{series.length} точек · синтетика</span>
        <span>max {max.toFixed(2)}</span>
      </div>
    </div>
  );
}

export const formatTime = (t: number) => new Date(t).toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit", second: "2-digit" });

/** Horizontal space not covered by side panels, so centered overlays never hide them. */
export function useFreeArea(): { left: number; right: number } {
  const panel = useAether((s) => !!s.panel);
  const inspector = useAether((s) => !!s.selection || s.timeView.kind === "compare");
  const [wide, setWide] = useState(() => window.innerWidth >= 1024);
  useEffect(() => {
    const onResize = () => setWide(window.innerWidth >= 1024);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
  return wide ? { left: panel ? 440 : 92, right: inspector ? 392 : 12 } : { left: 8, right: 8 };
}
