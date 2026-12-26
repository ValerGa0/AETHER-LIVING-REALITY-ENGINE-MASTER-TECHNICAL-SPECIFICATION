"use client";

import { useCallback, useEffect, useState } from "react";
import { api, useTwin } from "../store";
import { ago, Btn, num, Problem, stamp } from "../ui";

interface Status {
  enabled: boolean;
  running: boolean;
  currentJob: string | null;
  intervalMin: number;
  lastSweepAt: string | null;
  nextSweepAt: string | null;
  jobs: Record<string, number>;
  queue: { id: number; kind: string; status: string }[];
  log: { id: number; at: string; level: string; area: string; message: string }[];
  knowledge: { nodes: number; edges: number; facts: number; byStatus: Record<string, number> };
  selfcheck: { message: string; at: string } | null;
}
interface Fact {
  id: number;
  text: string;
  lang: string;
  sourceName: string;
  sourceUrl: string;
  observedAt: string;
  discoveredAt: string;
  status: string;
}
const TONE: Record<string, string> = { ok: "#3d7a52", info: "#51605f", warn: "#b7791f", error: "#b03a2a", quality: "#0f6977" };
const HOW: Record<string, string> = { baseline: "впервые", changed: "обновлено" };

/** Блок над источниками: цикл исследований, журнал и то, что двойник узнал нового. */
export function ResearchBlock() {
  const { setNotice } = useTwin();
  const [st, setSt] = useState<Status | null>(null);
  const [facts, setFacts] = useState<{ total: number; facts: Fact[] } | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    api<Status>("/api/autonomy")
      .then((s) => {
        setSt(s);
        setErr(null);
      })
      .catch((e: Error) => setErr(e.message));
    api<{ total: number; facts: Fact[] }>("/api/knowledge?new=1")
      .then(setFacts)
      .catch(() => {});
  }, []);

  useEffect(() => {
    load();
    const t = setInterval(() => {
      if (!document.hidden) load();
    }, 15000);
    return () => clearInterval(t);
  }, [load]);

  const act = async (action: "start" | "stop" | "sweep") => {
    setBusy(true);
    try {
      setSt(await api<Status>("/api/autonomy", { body: { action } }));
      load();
    } catch (e) {
      setNotice((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const state = !st ? "…" : st.running ? "Цикл работает на сервере" : st.enabled ? "Цикл включён, но сервер его не ведёт" : "Цикл остановлен";
  return (
    <section className="space-y-3 border-b border-basalt/15 pb-5">
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="serif text-[22px]">Исследования и знания</h3>
        <p className="text-[13px] text-ash">{state}</p>
      </div>
      {err && <Problem retry={load}>{err}</Problem>}
      {st && (
        <>
          <p className="num text-[15px]">
            Утверждений с источником и датой: {num(st.knowledge.facts)}. Связей в графе: {num(st.knowledge.edges)}. Объектов: {num(st.knowledge.nodes)}.
          </p>
          <p className="text-[13px] text-ash">
            {st.currentJob ? `Сейчас: ${st.currentJob}. ` : ""}
            {st.lastSweepAt ? `Последний обход ${ago(st.lastSweepAt)}. ` : "Обходов ещё не было. "}
            {st.running && st.nextSweepAt ? `Следующий ${stamp(st.nextSweepAt)}, каждые ${st.intervalMin} мин. ` : ""}
            {st.selfcheck && `Самопроверка: ${st.selfcheck.message}`}
          </p>
          <div className="flex flex-wrap gap-2">
            {st.enabled ? <Btn disabled={busy} onClick={() => act("stop")}>Остановить цикл</Btn> : <Btn tone="fill" disabled={busy} onClick={() => act("start")}>Запустить цикл</Btn>}
            <Btn disabled={busy || !st.enabled} onClick={() => act("sweep")}>Обойти сейчас</Btn>
          </div>
          {!!st.queue.length && <p className="text-[13px] text-ash">В очереди: {st.queue.length}</p>}
          <details>
            <summary className="min-h-8 text-[14px] font-medium text-copper underline decoration-copper/40 underline-offset-4">Журнал событий</summary>
            <ol className="mt-2 space-y-1.5 text-[13px]">
              {st.log.slice(0, 14).map((l) => (
                <li key={l.id} className="grid grid-cols-[62px_1fr] gap-2">
                  <time className="num text-ash">{new Intl.DateTimeFormat("ru-RU", { hour: "2-digit", minute: "2-digit", timeZone: "Atlantic/Madeira" }).format(new Date(l.at))}</time>
                  <span>
                    <span className="mr-1.5 inline-block size-1.5 align-middle" style={{ background: TONE[l.level] ?? "#51605f" }} />
                    {l.message}
                  </span>
                </li>
              ))}
            </ol>
          </details>
        </>
      )}
      {facts && (
        <div>
          <p className="text-[14px] font-medium">Новое с вашего последнего вопроса: {num(facts.total)}</p>
          <ul className="mt-1.5 space-y-2 text-[14px]">
            {facts.facts.slice(0, 5).map((f) => (
              <li key={f.id} className="border-l-2 border-copper pl-2.5">
                <span lang={f.lang}>{f.text}</span>
                <span className="block text-[12px] text-ash">
                  <a href={f.sourceUrl} target="_blank" rel="noreferrer" className="underline underline-offset-2">{f.sourceName}</a>, дата источника {stamp(f.observedAt)}, {HOW[f.status] ?? "новое"}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
