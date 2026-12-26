// Central store: the event log is the source of truth; the world is its projection.

import { create } from "zustand";
import type { Entity, EventDraft, Link, World, WorldEvent } from "./types";
import { applyOps, replay } from "./world";
import { buildGenesis } from "./seed";
import { createRuntime, stepSimulation } from "../engines/intelligence/scheduler";
import type { Finding } from "../engines/evolution/analyzer";
import type { Check, Proposal, SimMetrics } from "../engines/evolution/sandbox";

export type DisplayMode = "reality" | "fabric" | "states" | "blueprint";
export type PanelId = "connection" | "create" | "processes" | "evolution" | "registry" | "help" | "chat";|export type PanelId = "connection" | "create" | "processes" | "evolution" | "registry" | "help" | "chat";|export type PanelId = "connection" | "create" | "processes" | "evolution" | "registry" | "help" | "chat";|export type PanelId = "connection" | "create" | "processes" | "evolution" | "registry" | "help" | "chat";|export type PanelId = "connection" | "create" | "processes" | "evolution" | "registry" | "help" | "chat";|export type PanelId = "connection" | "create" | "processes" | "evolution" | "registry" | "help" | "chat";
export type CreateTab = "process" | "module" | "domain" | "agent" | "data" | "tool" | "link";
export type TimeView = { kind: "live" } | { kind: "past"; seq: number } | { kind: "compare"; a: number; b: number };
export type Selection = { type: "entity" | "link"; id: string } | null;
export type Tone = "info" | "success" | "warn" | "error";

export interface Toast {
  id: number;
  text: string;
  tone: Tone;
}

export interface EvolutionSession {
  stage: "idle" | "analyzed" | "proposed" | "prototyped" | "checking" | "checked" | "integrated" | "rejected";
  findings: Finding[];
  findingId: string | null;
  proposal: Proposal | null;
  sandbox: World | null;
  checks: Check[];
  baseSim: SimMetrics | null;
  protoSim: SimMetrics | null;
}

export const freshEvolution = (): EvolutionSession => ({
  stage: "idle",
  findings: [],
  findingId: null,
  proposal: null,
  sandbox: null,
  checks: [],
  baseSim: null,
  protoSim: null,
});

const HISTORY_KEY = "aether:history:v1";
const PREFS_KEY = "aether:prefs:v1";
const MAX_EVENTS = 1400;

export const runtime = createRuntime();

function readPrefs(): { introSeen?: boolean; mode?: DisplayMode } {
  try {
    return JSON.parse(localStorage.getItem(PREFS_KEY) ?? "{}");
  } catch {
    return {};
  }
}

export function savePrefs(patch: { introSeen?: boolean; mode?: DisplayMode }) {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify({ ...readPrefs(), ...patch }));
  } catch {
    /* storage unavailable */
  }
}

function loadEvents(): WorldEvent[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length && parsed.every((e) => Array.isArray(e.ops))) return parsed;
    }
  } catch {
    /* corrupted or unavailable storage → genesis */
  }
  return buildGenesis();
}

let persistTimer: ReturnType<typeof setTimeout> | null = null;
function schedulePersist(get: () => AetherState) {
  if (persistTimer) return;
  persistTimer = setTimeout(() => {
    persistTimer = null;
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(get().events));
    } catch {
      /* quota exceeded — history stays in memory */
    }
  }, 600);
}

/** Old events are folded into a snapshot so local history never grows without bound. */
function compact(events: WorldEvent[]): WorldEvent[] {
  if (events.length <= MAX_EVENTS) return events;
  const cut = events.length - Math.floor(MAX_EVENTS * 0.7);
  const head = events.slice(0, cut);
  const w = replay(head);
  const last = head[head.length - 1];
  const snapshot: WorldEvent = {
    seq: last.seq,
    t: last.t,
    actor: "Time Dimension",
    category: "system",
    title: `Сжатый снимок ранней истории (${head.length} событий)`,
    refs: [],
    ops: [
      ...Object.values(w.entities).map((entity) => ({ op: "add" as const, entity })),
      ...Object.values(w.links).map((link) => ({ op: "link" as const, link })),
    ],
  };
  return [snapshot, ...events.slice(cut)];
}

export interface AetherState {
  events: WorldEvent[];
  world: World;
  selection: Selection;
  openedId: string | null;
  traceId: string | null;
  mode: DisplayMode;
  timeView: TimeView;
  panel: PanelId | null;
  createTab: CreateTab;
  createDomainId: string | null;
  preview: { entity: Entity | null; links: Link[] } | null;
  simSpeed: number;
  simTick: number;
  toasts: Toast[];
  evolution: EvolutionSession;
  focusRequest: { id: string; n: number } | null;
  cameraRequest: { type: "overview" | "top"; n: number } | null;
  paletteOpen: boolean;
  introOpen: boolean;
  demoRunning: boolean;
  narration: string | null;

  commit: (drafts: EventDraft | EventDraft[]) => void;
  select: (s: Selection) => void;
  setOpened: (id: string | null) => void;
  setTrace: (id: string | null) => void;
  setMode: (m: DisplayMode) => void;
  setTimeView: (v: TimeView) => void;
  setPanel: (p: PanelId | null) => void;
  openCreate: (tab: CreateTab, domainId?: string | null) => void;
  focus: (id: string) => void;
  camera: (type: "overview" | "top") => void;
  toast: (text: string, tone?: Tone) => void;
  tick: (dt: number) => void;
  reset: () => void;
}

let toastSeq = 0;
let requestSeq = 0;

export const useAether = create<AetherState>()((set, get) => {
  const events = loadEvents();
  const prefs = readPrefs();
  return {
    events,
    world: replay(events),
    selection: null,
    openedId: null,
    traceId: null,
    mode: prefs.mode ?? "reality",
    timeView: { kind: "live" },
    panel: null,
    createTab: "process",
    createDomainId: null,
    preview: null,
    simSpeed: 1,
    simTick: 0,
    toasts: [],
    evolution: freshEvolution(),
    focusRequest: null,
    cameraRequest: null,
    paletteOpen: false,
    introOpen: !prefs.introSeen,
    demoRunning: false,
    narration: null,

    commit: (drafts) => {
      const list = Array.isArray(drafts) ? drafts : [drafts];
      if (!list.length) return;
      set((s) => {
        let seq = s.events.length ? s.events[s.events.length - 1].seq : 0;
        let world = s.world;
        const now = Date.now();
        const appended = list.map((d) => ({ ...d, seq: ++seq, t: now }));
        for (const e of appended) world = applyOps(world, e.ops);
        const isBridgeRef = (id: string | null) =>
          !!id && (/^(DOM-ARENA|EXT-ARENA|MOD-ARENA-GW|EXT-OLLAMA-QWEN|MOD-SQLITE-WAL|LNK-BRDG-)/.test(id));
        const selection =
          s.selection &&
          !isBridgeRef(s.selection.id) &&
          !(s.selection.type === "entity" ? world.entities[s.selection.id] : world.links[s.selection.id])
            ? null
            : s.selection;
        return {
          world,
          events: compact([...s.events, ...appended]),
          selection: s.timeView.kind === "live" ? selection : s.selection,
          // Past views and non-destructive bridge nodes may legitimately exist outside core world.
          openedId:
            s.timeView.kind === "live" && s.openedId && !isBridgeRef(s.openedId) && !world.entities[s.openedId]
              ? null
              : s.openedId,
          traceId:
            s.timeView.kind === "live" && s.traceId && !isBridgeRef(s.traceId) && !world.entities[s.traceId]
              ? null
              : s.traceId,
        };
      });
      schedulePersist(get);
    },

    select: (selection) => set((s) => ({ selection, openedId: selection?.id === s.openedId ? s.openedId : null })),
    setOpened: (openedId) => set({ openedId }),
    setTrace: (traceId) => set({ traceId }),
    setMode: (mode) => {
      savePrefs({ mode });
      set({ mode });
    },
    setTimeView: (timeView) => set({ timeView, openedId: null, preview: null }),
    setPanel: (panel) => set({ panel, preview: null }),
    openCreate: (tab, domainId = null) => set({ panel: "create", createTab: tab, createDomainId: domainId }),
    focus: (id) => set({ focusRequest: { id, n: ++requestSeq } }),
    camera: (type) => set({ cameraRequest: { type, n: ++requestSeq }, openedId: null }),
    toast: (text, tone = "info") => {
      const id = ++toastSeq;
      set((s) => ({ toasts: [...s.toasts.slice(-3), { id, text, tone }] }));
      setTimeout(() => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })), 4200);
    },

    tick: (dt) => {
      const { simSpeed, world } = get();
      if (!simSpeed) return;
      const drafts = stepSimulation(world, runtime, dt * simSpeed);
      if (drafts.length) get().commit(drafts);
      if (Object.values(get().world.entities).some((e) => e.state === "ACTIVE" && e.kind === "process")) {
        set((s) => ({ simTick: s.simTick + 1 }));
      }
    },

    reset: () => {
      try {
        localStorage.removeItem(HISTORY_KEY);
      } catch {
        /* ignore */
      }
      runtime.elapsed.clear();
      const fresh = buildGenesis();
      set({
        events: fresh,
        world: replay(fresh),
        selection: null,
        openedId: null,
        traceId: null,
        preview: null,
        timeView: { kind: "live" },
        evolution: freshEvolution(),
        demoRunning: false,
        narration: null,
      });
      schedulePersist(get);
      get().camera("overview");
    },
  };
});
