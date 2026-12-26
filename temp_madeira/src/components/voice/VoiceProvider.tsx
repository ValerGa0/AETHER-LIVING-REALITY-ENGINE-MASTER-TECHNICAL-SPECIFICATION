"use client";

import { createContext, useContext, useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import { ARCHIPELAGO } from "@/lib/geo/util";
import type { FindingView } from "@/lib/types";
import type { VoiceMode } from "../scene/engine";
import { api, useTwin } from "../twin/store";
import { VoiceSession, type VoiceView } from "./session";

interface Voice {
  session: VoiceSession;
  view: VoiceView;
  /** Находки двойника: с них удобно начать разговор. */
  findings: FindingView[];
}
const Ctx = createContext<Voice | null>(null);

const MODE: Record<VoiceView["phase"], VoiceMode> = { off: "none", starting: "scan", listening: "rest", hearing: "hear", recognizing: "scan", researching: "scan", thinking: "scan", speaking: "speak" };

export function VoiceProvider({ children }: { children: ReactNode }) {
  const twin = useTwin();
  const [session] = useState(() => new VoiceSession());
  const [findings, setFindings] = useState<FindingView[]>([]);
  const view = useSyncExternalStore(session.subscribe, session.get, session.get);

  // Голос управляет тем же миром, что и мышь: теми же слоями, камерой и диалогом.
  useEffect(() => {
    session.connect({
      ask: (text, o) => twin.ask(text, { voice: { lang: o.lang, gender: o.gender }, merge: o.merge, signal: o.signal, onStep: o.onStep, onPart: o.onPart, onOverlay: (ov) => twin.setSimOverlay(ov) }),
      command: async (c) => {
        const scene = twin.scene.current;
        if (!scene) return false;
        if (c.do === "layer") return twin.setLayer(c.id, c.on);
        if (c.do === "base") twin.setBase(c.id);
        else if (c.do === "light") twin.setLight(c.id);
        else if (c.do === "zoom") scene.zoom(c.factor);
        else if (c.do === "home") twin.select(ARCHIPELAGO);
        else scene.north();
        return true;
      },
      lastAnswer: () => {
        const m = [...twin.chat.messages].reverse().find((x) => x.role === "assistant" && !x.failed);
        return m ? { text: m.content, lang: m.meta?.lang ?? session.get().lang } : null;
      },
    });
  }, [session, twin]);

  useEffect(() => {
    session.init();
    const bye = () => session.stop();
    window.addEventListener("pagehide", bye);
    const load = () => {
      if (!document.hidden) api<FindingView[]>("/api/insights").then(setFindings, () => {});
    };
    const first = setTimeout(load, 1500);
    const timer = setInterval(load, 10 * 60 * 1000);
    return () => {
      window.removeEventListener("pagehide", bye);
      clearTimeout(first);
      clearInterval(timer);
      session.stop();
    };
  }, [session]);

  const { scene, sceneReady, territory } = twin;
  const mode = MODE[view.phase];
  useEffect(() => {
    if (sceneReady) scene.current?.setVoice(mode, territory, () => session.sound());
  }, [scene, sceneReady, mode, territory, session]);

  const speaking = view.phase === "speaking";
  useEffect(() => {
    if (!speaking) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && session.interrupt();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [speaking, session]);

  const value = useMemo(() => ({ session, view, findings }), [session, view, findings]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useVoice() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useVoice вызван вне VoiceProvider");
  return v;
}
