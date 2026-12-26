"use client";

import { Mic, X } from "lucide-react";
import type { Row } from "@/lib/discovery/engine";
import { CATEGORY_LABEL, CONFIDENCE_LABEL, type Confidence } from "@/lib/discovery/labels";
import { useVoice } from "../voice/VoiceProvider";
import { api, useTwin } from "./store";
import { Btn, Problem, stamp, useLoad } from "./ui";

const ts = (v: string | Date) => stamp(new Date(v).toISOString());

const TONE: Record<Confidence, string> = { confirmed: "#3d7a52", hypothesis: "#9c4d26", unknown: "#6c7a7a" };
const askText: Record<string, string> = { ru: "Расскажи об этом открытии.", pt: "Fala-me desta descoberta.", en: "Tell me about this discovery." };

/** Карточка выбранного на карте открытия: краткий отчёт и переход к голосу. */
export default function DiscoveryCard() {
  const { territory, open, select, setSection } = useTwin();
  const { session, view } = useVoice();
  const id = territory.id.slice(5);
  const lang = view.lang;
  const row = useLoad(`disc:${id}`, () => api<Row>(`/api/discoveries?id=${encodeURIComponent(id)}`));
  if (open || !id) return null;
  const d = row.data;
  const L = (ru: string, pt: string, en: string) => ({ ru, pt, en })[lang];
  return (
    <section aria-label={L("Выбранное открытие", "Descoberta selecionada", "Selected discovery")} className={`panel-in absolute bottom-[58px] left-6 z-20 w-[360px] max-w-[calc(100vw-48px)] max-[899px]:inset-x-3 max-[899px]:bottom-[232px] max-[899px]:w-auto ${view.active ? "max-[899px]:hidden" : ""}`}>
      <div className="sheet px-6 pb-5 pt-5 text-basalt">
        <div className="flex items-start justify-between gap-3">
          <p className="text-[11px] uppercase tracking-[0.24em] text-copper">{L("Открытие двойника", "Descoberta do gémeo", "Twin discovery")}</p>
          <button onClick={() => select({ kind: "archipelago", id: "archipelago", name: "Архипелаг Мадейра", lat: 32.75, lon: -16.85 })} aria-label={L("Снять выбор", "Limpar seleção", "Clear selection")} className="-mr-3 -mt-2 grid size-10 shrink-0 place-items-center hover:bg-basalt/8">
            <X size={17} />
          </button>
        </div>
        {row.loading && <div className="dataline mt-4" aria-label={L("Загружаем отчёт", "A carregar o relatório", "Loading the report")} />}
        {row.error && <div className="mt-3"><Problem retry={row.reload}>{row.error}</Problem></div>}
        {d && (
          <>
            <h2 className="serif mt-1 text-[27px] leading-[1.06]">{d.title[lang]}</h2>
            <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px]">
              <span className="font-medium" style={{ color: TONE[d.confidence as Confidence] }}>{CONFIDENCE_LABEL[d.confidence as Confidence][lang]}</span>
              <span className="text-ash">{CATEGORY_LABEL[d.category]?.[lang] ?? d.category}</span>
            </p>
            <p className="mt-3 text-[15px] leading-relaxed">{d.summary[lang]}</p>
            {d.value && <p className="mt-2 text-[14px] leading-relaxed"><span className="text-ash">{L("Возможная ценность", "Valor possível", "Possible value")}: </span>{d.value[lang]}</p>}
            <p className="num mt-3 text-[13px] text-ash">
              {d.lat.toFixed(5)}, {d.lon.toFixed(5)}
              {d.parish ? ` · ${d.parish}` : ""}
              {` · ${L("проверено", "verificado", "checked")} ${ts(d.checkedAt)}`}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Btn tone="fill" onClick={() => void session.start({ text: askText[lang], lang })} disabled={view.phase === "starting"}>
                <Mic size={15} aria-hidden />
                {L("Спросить голосом", "Perguntar por voz", "Ask by voice")}
              </Btn>
              <Btn onClick={() => setSection("discoveries")}>{L("Все открытия", "Todas as descobertas", "All discoveries")}</Btn>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
