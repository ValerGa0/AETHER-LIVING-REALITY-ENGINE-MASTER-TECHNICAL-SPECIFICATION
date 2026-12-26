"use client";

import { useState } from "react";
import type { SourceView } from "@/lib/types";
import { api, useTwin } from "../store";
import { ResearchBlock } from "./Research";
import { ago, num, Problem, stamp, STATUS } from "../ui";

const GROUPS: [SourceView["group"], string, string][] = [
  ["live", "Живые наблюдения", "Измерения и события, которые обновляются постоянно"],
  ["model", "Прогнозы и расчёты", "Результаты моделей, а не измерения"],
  ["geo", "Географическая база", "Рельеф, границы и объекты местности"],
  ["imagery", "Снимки", "Подложки для сцены"],
  ["ai", "Искусственный интеллект", "Модель, которая формулирует ответы"],
];

export default function NetworkPanel() {
  const { sources, sourcesError, loadSources, setSources, loadLive } = useTwin();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<{ id: string; text: string } | null>(null);

  const act = async (id: string, action: "refresh" | "disable" | "enable") => {
    setBusy(id);
    setError(null);
    try {
      setSources(await api<SourceView[]>("/api/sources", { body: { id, action } }));
      void loadLive();
    } catch (e) {
      setError({ id, text: (e as Error).message });
    } finally {
      setBusy(null);
    }
  };

  if (!sources)
    return <div className="pb-6 pl-10 pr-5">{sourcesError ? <Problem retry={loadSources}>{sourcesError}</Problem> : <div className="dataline" />}</div>;
  const good = sources.filter((s) => s.status === "ok").length;

  return (
    <div className="sheet-scroll min-h-0 flex-1 space-y-7 pb-6 pl-10 pr-5">
      <ResearchBlock />
      <p className="text-[15px] leading-relaxed">
        Работает {good} из {sources.length}. Отключите любой источник, чтобы увидеть, как двойник и ИИ обходятся без него. Это действует только в вашем браузере.
      </p>
      {sourcesError && <Problem retry={loadSources}>{sourcesError}</Problem>}
      {GROUPS.map(([g, title, hint]) => (
        <section key={g}>
          <h3 className="display text-[22px]">{title}</h3>
          <p className="text-[14px] text-ash">{hint}</p>
          <ul className="mt-2">
            {sources.filter((s) => s.group === g).map((s) => {
              const st = STATUS[s.status];
              return (
                <li key={s.id} className="border-t border-basalt/15 py-3.5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <a href={s.url} target="_blank" rel="noreferrer" className="text-[16px] font-semibold underline decoration-basalt/30 underline-offset-4 hover:decoration-basalt">{s.name}</a>
                      <p className="text-[14px] text-ash">{s.what}</p>
                    </div>
                    <p className="flex shrink-0 items-center gap-2 text-right text-[14px] font-medium" style={{ color: st.color }}>
                      <span className="size-2.5" style={{ background: st.color }} />
                      {st.label}
                    </p>
                  </div>
                  <p className="num mt-1.5 text-[13px] text-ash">
                    {s.provider}. Обновление: {s.cadence}.
                    {s.dataTime && ` Данные от ${stamp(s.dataTime)}.`}
                    {s.lastSuccessAt ? ` Последняя удачная проверка ${ago(s.lastSuccessAt)}` : s.status !== "pending" ? " Удачных проверок ещё не было" : ""}
                    {s.latencyMs != null && s.status === "ok" && `, ответ за ${num(s.latencyMs)} мс`}
                    {s.records != null && `, записей ${num(s.records)}`}. {s.license}.
                  </p>
                  {s.lastError && s.status !== "ok" && s.status !== "disabled" && <p className="mt-1 text-[14px] text-[#8f2f21]">Ошибка: {s.lastError}</p>}
                  {error?.id === s.id && <p role="alert" className="mt-1 text-[14px] text-[#8f2f21]">{error.text}</p>}
                  <div className="mt-1 flex gap-5 text-[14px]">
                    <button disabled={busy !== null || s.status === "disabled"} onClick={() => act(s.id, "refresh")} className="min-h-9 font-medium text-copper underline decoration-copper/40 underline-offset-4 disabled:opacity-45">
                      {busy === s.id ? "Проверяем…" : s.id === "osm-geodata" ? "Сверить с картой" : "Проверить сейчас"}
                    </button>
                    <button disabled={busy !== null} onClick={() => act(s.id, s.status === "disabled" ? "enable" : "disable")} className="min-h-9 text-ash underline decoration-ash/40 underline-offset-4 hover:text-basalt disabled:opacity-45">
                      {s.status === "disabled" ? "Подключить" : "Отключить у себя"}
                    </button>
                  </div>
                  {busy === s.id && <div className="dataline mt-1" />}
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
