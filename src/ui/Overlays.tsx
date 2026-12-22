// Contextual overlays: lineage route, command palette, intro, narration, toasts, legend.

import { useMemo, useState } from "react";
import { ArrowRight, Command, Plug, Route, Search, Sparkles, X } from "lucide-react";
import { cn } from "../utils/cn";
import { savePrefs, useAether } from "../core/store";
import { useArenaBridge } from "../bridge/bridgeStore";
import { BRIDGE_ENTITY_IDS } from "../bridge/realityProjection";
import { evolution } from "../core/actions";
import { KIND_META, STATE_META } from "../core/meta";
import type { EntityState } from "../core/types";
import { lineage } from "../core/world";
import { MODES } from "./Chrome";
import { Button, goTo, useFreeArea, useVisibleWorld } from "./common";
import { runDemoScenario } from "./demo";

export function TracePanel() {
  const traceId = useAether((s) => s.traceId);
  const world = useVisibleWorld();
  const area = useFreeArea();
  const data = useMemo(() => {
    if (!traceId || !world.entities[traceId]) return null;
    const lin = lineage(world, traceId);
    const layers = new Map<number, string[]>();
    for (const [id, depth] of lin.depth) layers.set(depth, [...(layers.get(depth) ?? []), id]);
    const order = ["data", "knowledge", "tool", "agent", "process", "result"];
    return {
      layers: [...layers.entries()]
        .sort((a, b) => a[0] - b[0])
        .map(([d, ids]) => ({ d, ids: ids.sort((a, b) => order.indexOf(world.entities[a].kind) - order.indexOf(world.entities[b].kind)) })),
      links: lin.links.size,
    };
  }, [traceId, world]);
  if (!data || !traceId) return null;
  return (
    <div className="pointer-events-none absolute bottom-[215px] z-20 flex justify-center lg:bottom-[92px]" style={area}>
    <div className="glass ae-rise pointer-events-auto min-w-0 max-w-full rounded-xl px-3 py-2">
      <div className="mb-1.5 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-sky-300">
        <Route size={12} /> Маршрут: от источника до результата · {data.links} связей
        <button type="button" aria-label="Закрыть маршрут" className="ml-auto text-slate-500 hover:text-slate-100" onClick={() => useAether.getState().setTrace(null)}>
          <X size={13} />
        </button>
      </div>
      <div className="ae-scroll flex items-stretch gap-1.5 overflow-x-auto pb-1">
        {data.layers.map((layer, i) => (
          <div key={layer.d} className="flex items-center gap-1.5">
            {i > 0 && <ArrowRight size={13} className="shrink-0 text-slate-600" />}
            <div className="ae-scroll flex max-h-32 flex-col gap-1 overflow-y-auto">
              {layer.ids.map((id) => {
                const e = world.entities[id];
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => goTo(id)}
                    className={cn("w-36 shrink-0 rounded-md border px-2 py-0.5 text-left", id === traceId ? "border-sky-300 bg-sky-300/15" : "border-slate-500/25 bg-slate-950/50 hover:border-slate-400/60")}
                  >
                    <span className="block font-mono text-[9px] uppercase text-slate-500">{KIND_META[e.kind].label}</span>
                    <span className="block truncate text-[11px] font-semibold text-slate-200">{e.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
    </div>
  );
}

export function CommandPalette() {
  const open = useAether((s) => s.paletteOpen);
  // Mounted per opening, so every search starts fresh.
  return open ? <PaletteDialog /> : null;
}

function PaletteDialog() {
  const world = useVisibleWorld();
  const [q, setQ] = useState("");
  const [cursor, setCursor] = useState(0);
  const s = useAether.getState;
  const close = () => useAether.setState({ paletteOpen: false });
  const commands: { label: string; hint: string; run: () => void }[] = [
    { label: "CONNECTION · Панель моста ARENA", hint: "bridge · C", run: () => s().setPanel("connection") },
    { label: "CONNECTION · Проверить соединение с Windows", hint: "bridge", run: () => useArenaBridge.getState().checkConnection() },
    { label: "CONNECTION · Показать Мост ARENA в 3D", hint: "bridge", run: () => goTo(BRIDGE_ENTITY_IDS.DOMAIN) },
    { label: "Обзор всей реальности", hint: "камера", run: () => s().camera("overview") },
    { label: "Вид сверху", hint: "камера", run: () => s().camera("top") },
    ...MODES.map((m) => ({ label: `Режим: ${m.label}`, hint: "отображение", run: () => s().setMode(m.id) })),
    { label: "Создать задачу", hint: "создать", run: () => s().openCreate("process") },
    { label: "Создать компонент", hint: "создать", run: () => s().openCreate("module") },
    { label: "Создать функциональную область", hint: "создать", run: () => s().openCreate("domain") },
    { label: "Создать агента", hint: "создать", run: () => s().openCreate("agent") },
    {
      label: "Анализ архитектуры (эволюция)",
      hint: "evolution",
      run: () => {
        s().setPanel("evolution");
        evolution.analyze();
      },
    },
    { label: "Запустить демо-сценарий", hint: "demo", run: () => void runDemoScenario() },
  ];
  const query = q.trim().toLowerCase();
  const items = [
    ...commands.filter((c) => !query || `${c.label} ${c.hint}`.toLowerCase().includes(query)),
    ...Object.values(world.entities)
      .filter((e) => query && `${e.name} ${e.id} ${KIND_META[e.kind].label} ${e.typeName ?? ""}`.toLowerCase().includes(query))
      .map((e) => ({ label: e.name, hint: `${KIND_META[e.kind].label} · ${e.id}`, run: () => goTo(e.id) })),
  ].slice(0, 12);
  const pick = (i: number) => {
    const item = items[i];
    if (!item) return;
    close();
    item.run();
  };
  return (
    <div className="pointer-events-auto absolute inset-0 z-50 flex items-start justify-center bg-slate-950/40 p-4 pt-[12vh]" onPointerDown={close}>
      <div className="glass ae-rise w-full max-w-lg overflow-hidden rounded-xl" onPointerDown={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-2 border-b border-slate-500/20 px-3">
          <Search size={15} className="text-slate-500" />
          <input
            autoFocus
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setCursor(0);
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") setCursor((c) => Math.min(items.length - 1, c + 1));
              else if (e.key === "ArrowUp") setCursor((c) => Math.max(0, c - 1));
              else if (e.key === "Enter") pick(cursor);
              else if (e.key === "Escape") close();
              else return;
              e.preventDefault();
            }}
            placeholder="Найти объект или выполнить действие…"
            className="w-full bg-transparent py-3 text-sm text-slate-100 outline-none placeholder:text-slate-600"
          />
          <Command size={13} className="text-slate-600" />
        </div>
        <ul className="ae-scroll max-h-[50vh] overflow-y-auto p-1">
          {items.map((it, i) => (
            <li key={it.label + it.hint}>
              <button
                type="button"
                onMouseEnter={() => setCursor(i)}
                onClick={() => pick(i)}
                className={cn("flex w-full items-center justify-between gap-3 rounded-md px-2.5 py-2 text-left text-[13px]", i === cursor ? "bg-sky-300/15 text-sky-100" : "text-slate-300")}
              >
                <span className="truncate">{it.label}</span>
                <span className="shrink-0 font-mono text-[10px] text-slate-500">{it.hint}</span>
              </button>
            </li>
          ))}
          {!items.length && <li className="px-3 py-4 text-center text-xs text-slate-500">Ничего не найдено</li>}
        </ul>
      </div>
    </div>
  );
}

export function Intro() {
  const open = useAether((s) => s.introOpen);
  if (!open) return null;
  const close = () => {
    savePrefs({ introSeen: true });
    useAether.setState({ introOpen: false });
  };
  return (
    <div className="pointer-events-auto absolute inset-0 z-40 flex items-end justify-center bg-gradient-to-t from-[#04060c]/90 via-[#04060c]/45 to-transparent p-4 sm:items-center">
      <div className="glass ae-rise max-h-[88vh] w-full max-w-xl overflow-y-auto rounded-2xl p-5 sm:p-7">
        <div className="mb-1 font-mono text-[10px] tracking-[0.3em] text-sky-300">ПРОСТРАНСТВЕННАЯ ОПЕРАЦИОННАЯ СРЕДА · DEMO</div>
        <h1 className="text-2xl font-extrabold leading-tight tracking-tight text-slate-50 sm:text-3xl">
          Реальность, которая строится
          <br />
          из работы самой системы
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-400">
          Каждая платформа, конструкция и маршрут здесь — это настоящий объект системы: память, агенты, инструменты, процессы и результаты. Запустите задачу — и увидите, как оживает архитектура.
        </p>
        <div className="mt-4 grid gap-2 sm:grid-cols-3">
          {[
            ["Reality Engine", "процедурное пространство и камера", "#7dd3fc"],
            ["Intelligence Engine", "агенты, процессы, знания", "#c4b5fd"],
            ["Evolution Engine", "диагностика и безопасные улучшения", "#fda4af"],
          ].map(([t, d, c]) => (
            <div key={t} className="rounded-lg border border-slate-500/20 bg-slate-950/50 p-2.5">
              <div className="text-xs font-bold" style={{ color: c }}>
                {t}
              </div>
              <div className="mt-0.5 text-[11px] leading-snug text-slate-500">{d}</div>
            </div>
          ))}
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          <Button
            variant="primary"
            className="px-4 py-2.5 text-sm"
            onClick={() => {
              close();
              void runDemoScenario();
            }}
          >
            <Sparkles size={15} /> Запустить демо-сценарий
          </Button>
          <Button
            variant="success"
            className="px-4 py-2.5 text-sm"
            onClick={() => {
              close();
              useAether.getState().setPanel("connection");
              setTimeout(() => useAether.getState().focus(BRIDGE_ENTITY_IDS.DOMAIN), 120);
            }}
          >
            <Plug size={15} /> Открыть CONNECTION (ARENA Bridge)
          </Button>
          <Button className="px-4 py-2.5 text-sm" onClick={close}>
            Исследовать самостоятельно
          </Button>
        </div>
        <p className="mt-3 font-mono text-[10px] text-slate-600">ЛКМ вращать · ПКМ панорама · колесо масштаб · WASD/QE полёт · двойной клик открыть</p>
      </div>
    </div>
  );
}

export function Narration() {
  const text = useAether((s) => s.narration);
  const area = useFreeArea();
  if (!text) return null;
  return (
    <div className="pointer-events-none absolute top-[108px] z-30 flex justify-center md:top-[70px]" style={area}>
      <div className="pointer-events-auto flex items-center gap-3 rounded-2xl border border-fuchsia-400/30 bg-[#140b1d]/90 py-1.5 pl-4 pr-1.5 text-xs font-semibold text-fuchsia-100 shadow-2xl">
        <Sparkles size={13} className="shrink-0 text-fuchsia-300" />
        <span>{text}</span>
        <button type="button" onClick={() => useAether.setState({ demoRunning: false, narration: null })} className="rounded-full bg-fuchsia-400/15 px-2.5 py-1 text-[11px] text-fuchsia-200 hover:bg-fuchsia-400/30">
          Стоп
        </button>
      </div>
    </div>
  );
}

export function Toasts() {
  const toasts = useAether((s) => s.toasts);
  const area = useFreeArea();
  const tone = { info: "border-sky-400/40 text-sky-100", success: "border-emerald-400/40 text-emerald-100", warn: "border-amber-400/40 text-amber-100", error: "border-rose-400/40 text-rose-100" };
  return (
    <div aria-live="polite" className="pointer-events-none absolute top-[145px] z-50 flex flex-col items-center gap-1.5 md:top-[116px]" style={area}>
      {toasts.map((t) => (
        <div key={t.id} className={cn("glass ae-rise max-w-[90vw] rounded-lg border px-3 py-1.5 text-xs font-semibold", tone[t.tone])}>
          {t.text}
        </div>
      ))}
    </div>
  );
}

export function StateLegend() {
  const mode = useAether((s) => s.mode);
  const world = useVisibleWorld();
  const panel = useAether((s) => s.panel);
  if (mode !== "states") return null;
  const counts = Object.values(world.entities).reduce<Record<string, number>>((acc, e) => {
    if (e.kind !== "domain") acc[e.state] = (acc[e.state] ?? 0) + 1;
    return acc;
  }, {});
  return (
    <div className={cn("glass pointer-events-none absolute bottom-[215px] left-3 z-10 rounded-lg px-3 py-2 lg:bottom-[92px]", panel && "hidden")}>
      {(Object.keys(STATE_META) as EntityState[]).map((s) => (
        <div key={s} className="flex items-center gap-2 font-mono text-[10px] leading-5">
          <span className="h-2 w-2 rounded-full" style={{ background: STATE_META[s].color }} />
          <span className="w-28 text-slate-300">{STATE_META[s].label}</span>
          <span className="text-slate-500">{counts[s] ?? 0}</span>
        </div>
      ))}
    </div>
  );
}
