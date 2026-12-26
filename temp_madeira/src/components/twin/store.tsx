"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from "react";
import { ARCHIPELAGO, linesOf } from "@/lib/geo/util";
import type { Geometry } from "geojson";
import type { AnswerMeta, Inspection, LiveBundle, SourceView, Territory } from "@/lib/types";
import type { Lang, VoiceGender } from "@/lib/voice/lang";
import type { BaseId, DiscoveryPoint, LayerId, LightId, TwinScene } from "../scene/engine";

export const SECTIONS = [
  { id: "island", title: "Digital Island", hint: "Место, слои и свет" },
  { id: "live", title: "Live Environment", hint: "Погода и океан сейчас" },
  { id: "geo", title: "Geo Intelligence", hint: "Рельеф и объекты местности" },
  { id: "discoveries", title: "Discoveries", hint: "Самостоятельные находки двойника" },
  { id: "sim", title: "Simulation", hint: "Сценарии: что если" },
  { id: "ai", title: "Madeira AI", hint: "Разговор, голосом и текстом" },
  { id: "network", title: "Data Network", hint: "Источники и их состояние" },
  { id: "history", title: "History", hint: "Изменения, разговоры и отчёты" },
] as const;
export type SectionId = (typeof SECTIONS)[number]["id"];

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  meta?: AnswerMeta | null;
  territory?: string;
  failed?: boolean;
  /** Сказано или отвечено голосом. */
  voice?: boolean;
  interrupted?: boolean;
}

export interface AskOptions {
  voice?: { lang: Lang; gender: VoiceGender };
  /** Реплика дополняет предыдущую, на которую ещё не ответили. */
  merge?: boolean;
  signal?: AbortSignal;
  onStep?(id: string, label: string): void;
  onPart?(p: { text: string; speak: boolean; lang: Lang }): void;
  onOverlay?(o: { bbox: [number, number, number, number]; image: string; legend: { color: string; label: Record<"ru" | "pt" | "en", string> }[]; title: string } | null): void;
}
interface Chat {
  id: string | null;
  messages: ChatMessage[];
  steps: string[];
  /** Ответ, который ещё звучит или печатается. */
  partial: string;
  busy: boolean;
}
const EMPTY: Chat = { id: null, messages: [], steps: [], partial: "", busy: false };

function workspaceId() {
  const key = "madeira-workspace";
  let id = localStorage.getItem(key);
  if (!id) {
    id = crypto.randomUUID?.() ?? "10000000-1000-4000-8000-100000000000".replace(/[018]/g, (c) => (+c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (+c / 4)))).toString(16));
    localStorage.setItem(key, id);
  }
  return id;
}

export async function api<T>(path: string, init?: { method?: string; body?: unknown }): Promise<T> {
  let res: Response;
  try {
    res = await fetch(path, {
      method: init?.method ?? (init?.body ? "POST" : "GET"),
      headers: { "x-workspace": workspaceId(), ...(init?.body ? { "content-type": "application/json" } : {}) },
      body: init?.body ? JSON.stringify(init.body) : undefined,
    });
  } catch {
    throw new Error("Нет связи с сервером. Проверьте соединение.");
  }
  const json = (await res.json().catch(() => null)) as (T & { error?: string }) | null;
  if (!res.ok || !json) throw new Error(json?.error ?? `Сервер ответил ошибкой ${res.status}`);
  return json;
}

const DEFAULT_LAYERS: Record<LayerId, boolean> = {
  labels: true, roads: false, levadas: false, streams: false, admin: false, protected: false, buildings: true, weather: true, flights: true, quakes: false, landcover: false, discoveries: true,
};

export interface Pin {
  lat: number;
  lon: number;
  name: string;
}

function useTwinState() {
  const scene = useRef<TwinScene | null>(null);
  const [section, setSectionRaw] = useState<SectionId>("island");
  const [open, setOpen] = useState(false);
  const [territory, setTerritory] = useState<Territory>(ARCHIPELAGO);
  const [looked, setLooked] = useState<{ key: string; data: Inspection | null; error: string | null } | null>(null);
  const [lookTurn, setLookTurn] = useState(0);
  const retryInspect = useCallback(() => setLookTurn((n) => n + 1), []);
  const [live, setLive] = useState<LiveBundle | null>(null);
  const [liveError, setLiveError] = useState<string | null>(null);
  const [sources, setSources] = useState<SourceView[] | null>(null);
  const [sourcesError, setSourcesError] = useState<string | null>(null);
  const [base, setBaseRaw] = useState<BaseId>("esri");
  const [light, setLightRaw] = useState<LightId>("day");
  const [relief, setReliefRaw] = useState(1);
  const [layers, setLayers] = useState(DEFAULT_LAYERS);
  const [discPoints, setDiscPoints] = useState<DiscoveryPoint[] | null>(null);
  const [simOverlay, setSimOverlayState] = useState<{ bbox: [number, number, number, number]; image: string; legend: { color: string; label: Record<"ru" | "pt" | "en", string> }[]; title: string } | null>(null);
  const setSimOverlay = useCallback((o: { bbox: [number, number, number, number]; image: string; legend: { color: string; label: Record<"ru" | "pt" | "en", string> }[]; title: string } | null, fly = true) => {
    setSimOverlayState(o);
    scene.current?.setSimOverlay(o ? { bbox: o.bbox, image: o.image } : null, fly);
  }, []);
  const loadDiscoveries = useCallback(async () => {
    try {
      setDiscPoints(await api<DiscoveryPoint[]>("/api/discoveries?map=1"));
    } catch {
      /* слой открытий просто не обновится, остальное работает */
    }
  }, []);
  const [notice, setNotice] = useState<string | null>(null);
  const [sceneReady, setSceneReady] = useState(false);
  const [picking, setPicking] = useState(false);
  const [pin, setPin] = useState<Pin | null>(null);
  const [chat, setChat] = useState<Chat>(EMPTY);

  const turn = useRef(0);
  const here = useRef(territory);
  useEffect(() => {
    here.current = territory;
  }, [territory]);
  const chatRef = useRef(chat);
  useEffect(() => {
    chatRef.current = chat;
  }, [chat]);

  const setSection = useCallback((id: SectionId) => {
    setSectionRaw(id);
    setOpen(true);
    history.replaceState(null, "", `#${id}`);
  }, []);
  useEffect(() => {
    const read = () => {
      const h = location.hash.slice(1);
      if (SECTIONS.some((s) => s.id === h)) setSectionRaw(h as SectionId);
    };
    const first = setTimeout(read, 0);
    addEventListener("hashchange", read);
    return () => {
      clearTimeout(first);
      removeEventListener("hashchange", read);
    };
  }, []);

  const loadLive = useCallback(async () => {
    try {
      setLive(await api<LiveBundle>("/api/live"));
      setLiveError(null);
    } catch (e) {
      setLiveError((e as Error).message);
    }
  }, []);
  const loadSources = useCallback(async () => {
    try {
      setSources(await api<SourceView[]>("/api/sources"));
      setSourcesError(null);
    } catch (e) {
      setSourcesError((e as Error).message);
    }
  }, []);
  useEffect(() => {
    const run = () => {
      if (!document.hidden) void loadLive().then(loadSources);
    };
    const first = setTimeout(run, 0);
    const t = setInterval(run, 240000);
    return () => {
      clearTimeout(first);
      clearInterval(t);
    };
  }, [loadLive, loadSources]);

  useEffect(() => {
    if (sceneReady && live) scene.current?.setLive(live);
  }, [live, sceneReady]);

  useEffect(() => {
    const first = setTimeout(() => {
      if (sceneReady) void loadDiscoveries();
    }, 600);
    const t = setInterval(() => {
      if (!document.hidden && sceneReady) void loadDiscoveries();
    }, 45000);
    return () => {
      clearTimeout(first);
      clearInterval(t);
    };
  }, [sceneReady, loadDiscoveries]);

  useEffect(() => {
    if (sceneReady && discPoints) scene.current?.setDiscoveries(discPoints);
  }, [discPoints, sceneReady]);

  // Самолёты движутся, поэтому обновляем их чаще остальных данных.
  useEffect(() => {
    if (!sceneReady || !layers.flights) return;
    const t = setInterval(() => {
      if (document.hidden) return;
      api<Pick<LiveBundle, "adsb-flights">>("/api/live?only=adsb-flights")
        .then((r) => {
          setLive((l) => (l ? { ...l, ...r } : l));
        })
        .catch(() => {});
    }, 25000);
    return () => clearInterval(t);
  }, [sceneReady, layers.flights]);

  const select = useCallback((t: Territory, opts: { fly?: boolean } = {}) => {
    setTerritory(t);
    setPin(null);
    if (opts.fly !== false) scene.current?.fly(t);
  }, []);

  // Контекст территории: что двойник знает о выбранном месте.
  const { kind, id, lat, lon } = territory;
  const wide = kind === "archipelago" || kind === "island";
  const lookKey = `${id}|${lat}|${lon}|${lookTurn}`;
  const current = !wide && looked?.key === lookKey ? looked : null;
  const inspection = current?.data ?? null;
  const inspectError = current?.error ?? null;
  const inspecting = !wide && !current;
  useEffect(() => {
    if (wide) return;
    let alive = true;
    api<Inspection>(`/api/geo/inspect?lat=${lat}&lon=${lon}`)
      .then((r) => {
        if (!alive) return;
        setLooked({ key: lookKey, data: r, error: null });
        if (kind === "point" && id.startsWith("point:"))
          setTerritory((t) => (t.id === id ? { ...t, name: r.parish ? `Место в приходе ${r.parish}` : r.onLand ? t.name : "Точка в океане" } : t));
      })
      .catch((e: Error) => alive && setLooked({ key: lookKey, data: null, error: e.message }));
    return () => {
      alive = false;
    };
  }, [wide, kind, id, lat, lon, lookKey]);

  useEffect(() => {
    if (sceneReady) scene.current?.mark({ kind, id, lat, lon, name: "" }, inspection);
  }, [sceneReady, kind, id, lat, lon, inspection]);

  useEffect(() => {
    if (!sceneReady) return;
    let alive = true;
    void scene.current?.setOutline(null);
    if ((kind === "parish" || kind === "municipality" || kind === "feature") && /^(osm|irig):/.test(id) && !id.startsWith("osm:node"))
      api<{ geometry: Geometry }>(`/api/geo/feature?id=${encodeURIComponent(id)}`)
        .then((f) => {
          if (alive) void scene.current?.setOutline(linesOf(f.geometry) as [number, number][][]);
        })
        .catch(() => {});
    return () => {
      alive = false;
    };
  }, [sceneReady, kind, id]);

  const setBase = useCallback((b: BaseId) => {
    setBaseRaw(b);
    void scene.current?.setBase(b);
  }, []);
  const setLight = useCallback((l: LightId) => {
    setLightRaw(l);
    scene.current?.setLight(l);
  }, []);
  const setRelief = useCallback((v: number) => {
    setReliefRaw(v);
    scene.current?.setExaggeration(v);
  }, []);
  const setLayer = useCallback(async (l: LayerId, on: boolean) => {
    setLayers((s) => ({ ...s, [l]: on }));
    try {
      await scene.current?.setLayer(l, on);
      return !!scene.current;
    } catch (e) {
      setLayers((s) => ({ ...s, [l]: false }));
      setNotice((e as Error).message);
      return false;
    }
  }, []);

  const attach = useCallback((s: TwinScene) => {
    scene.current = s;
    void s.setBase("esri");
    for (const [k, on] of Object.entries(DEFAULT_LAYERS)) if (on) s.setLayer(k as LayerId, true).catch((e: Error) => setNotice(e.message));
    s.flyHome(4);
    setSceneReady(true);
  }, []);
  const detach = useCallback(() => {
    scene.current = null;
    setSceneReady(false);
  }, []);

  const ask = useCallback(
    async (text: string, o: AskOptions = {}): Promise<{ ok: boolean; aborted?: boolean }> => {
      const question = text.trim();
      if (!question || (!o.voice && chatRef.current.busy)) return { ok: false, aborted: true };
      const mine = ++turn.current;
      const conversationId = chatRef.current.id;
      chatRef.current = { ...chatRef.current, busy: true };
      const place = here.current;
      const update = (f: (c: Chat) => Chat) => {
        if (turn.current === mine) setChat(f);
      };
      setChat((c) => {
        const list = c.partial ? [...c.messages, { role: "assistant" as const, content: c.partial, voice: true, interrupted: true }] : c.messages;
        // Дополненный вопрос заменяет прежний, на который не успели ответить.
        const kept = o.merge && list.at(-1)?.role === "user" ? list.slice(0, -1) : list;
        return { ...c, busy: true, steps: [], partial: "", messages: [...kept, { role: "user", content: question, territory: place.name, voice: !!o.voice }] };
      });
      const fail = (m: string) => {
        update((c) => ({ ...c, busy: false, steps: [], partial: "", messages: [...c.messages, { role: "assistant", content: m, failed: true }] }));
        return { ok: false };
      };
      let partial = "";
      try {
        const res = await fetch("/api/ai/chat", {
          method: "POST",
          headers: { "content-type": "application/json", "x-workspace": workspaceId() },
          body: JSON.stringify({ message: question, territory: place, conversationId, ...(o.voice ? { voice: true, ...o.voice } : {}) }),
          signal: o.signal,
        });
        if (!res.ok || !res.body) return fail(((await res.json().catch(() => null)) as { error?: string } | null)?.error ?? `Сервер ответил ошибкой ${res.status}`);
        const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
        let buf = "";
        let answered = false;
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          buf += value;
          const lines = buf.split("\n");
          buf = lines.pop()!;
          for (const l of lines) {
            if (!l.trim()) continue;
            const e = JSON.parse(l) as
              | { type: "step"; id: string; label: string }
              | { type: "focus"; territory: Territory }
              | { type: "part"; text: string; speak: boolean; lang: Lang }
              | { type: "overlay"; overlay: { bbox: [number, number, number, number]; image: string; legend: { color: string; label: Record<"ru" | "pt" | "en", string> }[]; title: string } | null }
              | { type: "answer"; conversationId: string; content: string; meta: AnswerMeta }
              | { type: "error"; error: string };
            if (e.type === "step") {
              o.onStep?.(e.id, e.label);
              update((c) => ({ ...c, steps: [...c.steps, e.label] }));
            } else if (e.type === "focus") {
              if (turn.current === mine) select(e.territory);
            } else if (e.type === "part") {
              partial = partial ? `${partial} ${e.text}` : e.text;
              o.onPart?.(e);
              update((c) => ({ ...c, partial }));
            } else if (e.type === "overlay") {
              o.onOverlay?.(e.overlay);
            } else if (e.type === "answer") {
              answered = true;
              update((c) => ({ id: e.conversationId, busy: false, steps: [], partial: "", messages: [...c.messages, { role: "assistant", content: e.content, meta: e.meta, voice: !!o.voice }] }));
              // После ответа могли появиться новые открытия: обновляем слой на карте.
              void loadDiscoveries();
            } else return fail(e.error);
          }
        }
        if (!answered) return fail("Соединение прервалось до ответа. Задайте вопрос ещё раз.");
        void loadSources();
        return { ok: true };
      } catch (e) {
        if (o.signal?.aborted || (e as Error).name === "AbortError") {
          update((c) => ({ ...c, busy: false, steps: [], partial: "", messages: partial ? [...c.messages, { role: "assistant", content: partial, voice: true, interrupted: true }] : c.messages }));
          return { ok: false, aborted: true };
        }
        return fail("Нет связи с сервером. Задайте вопрос ещё раз.");
      }
    },
    [select, loadSources, loadDiscoveries],
  );

  const openChat = useCallback(
    async (cid: string | null) => {
      if (!cid) return setChat(EMPTY);
      const r = await api<{ id: string; territory: Territory | null; messages: { role: "user" | "assistant"; content: string; meta: (AnswerMeta & { territory?: Territory }) | null }[] }>(`/api/research?id=${cid}`);
      setChat({ ...EMPTY, id: r.id, messages: r.messages.map((m) => ({ role: m.role, content: m.content, meta: m.role === "assistant" ? m.meta : null, territory: m.meta?.territory?.name, voice: !!m.meta?.voice, interrupted: !!m.meta?.interrupted })) });
      if (r.territory) select(r.territory);
      setSection("ai");
    },
    [select, setSection],
  );

  return {
    scene: scene as RefObject<TwinScene | null>, sceneReady, attach, detach,
    section, setSection, open, setOpen,
    territory, select, inspection, inspecting, inspectError, retryInspect,
    live, liveError, loadLive, sources, sourcesError, setSources, loadSources,
    base, setBase, light, setLight, relief, setRelief, layers, setLayer,
    notice, setNotice, picking, setPicking, pin, setPin, loadDiscoveries, simOverlay, setSimOverlay,
    chat, ask, openChat,
  };
}

const Ctx = createContext<ReturnType<typeof useTwinState> | null>(null);

export function TwinProvider({ children }: { children: ReactNode }) {
  const state = useTwinState();
  const value = useMemo(() => state, [state]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useTwin() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useTwin вызван вне TwinProvider");
  return v;
}
