"use client";

import { ChevronDown, ChevronUp, MapPin, Mic } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import type { Row } from "@/lib/discovery/engine";
import { CATEGORY_LABEL, CONFIDENCE_LABEL, type Confidence } from "@/lib/discovery/labels";
import { useVoice } from "../../voice/VoiceProvider";
import { api, useTwin } from "../store";
import { Btn, Problem, stamp } from "../ui";

const ts = (v: string | Date) => stamp(new Date(v).toISOString());

interface Run {
  id: number;
  label: string;
  status: string;
  counts: { total: number; confirmed: number; hypothesis: number; byCategory: Record<string, number> } | null;
  gaps: { area: string; text: { ru: string; pt: string; en: string } }[] | null;
  sources: { id: string; name: string; url: string; status: string }[] | null;
  startedAt: string;
  finishedAt: string | null;
}
interface Payload {
  discoveries: Row[];
  lastRun: Run | null;
}

const TONE: Record<Confidence, string> = { confirmed: "#3d7a52", hypothesis: "#9c4d26", unknown: "#6c7a7a" };
const askText: Record<string, string> = { ru: "Расскажи об этом открытии.", pt: "Fala-me desta descoberta.", en: "Tell me about this discovery." };

/** Раздел «Открытия»: отчёты движка, запуск исследования территории, очередь и пробелы данных. */
export default function DiscoveriesPanel() {
  const { territory, select, setOpen, loadDiscoveries, layers, setLayer } = useTwin();
  const { session, view } = useVoice();
  const lang = view.lang;
  const [data, setData] = useState<Payload | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [cat, setCat] = useState("all");
  const [conf, setConf] = useState("all");
  const [openId, setOpenId] = useState<string | null>(null);
  const [waiting, setWaiting] = useState<{ before: number; since: number } | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const L = (ru: string, pt: string, en: string) => ({ ru, pt, en })[lang];

  const load = useCallback(async () => {
    try {
      const r = await api<Payload>("/api/discoveries?runs=1");
      setData(r);
      setErr(null);
      return r;
    } catch (e) {
      setErr((e as Error).message);
      return null;
    }
  }, []);

  useEffect(() => {
    const first = setTimeout(() => void load(), 0);
    const t = setInterval(() => {
      if (!document.hidden && !waiting) void load();
    }, 30000);
    return () => {
      clearTimeout(first);
      clearInterval(t);
    };
  }, [load, waiting]);

  // Пока идёт исследование, следим за новым запуском в очереди.
  useEffect(() => {
    if (!waiting) return;
    const t = setInterval(async () => {
      const r = await load();
      const run = r?.lastRun;
      if (run && run.id !== waiting.before && Date.now() - waiting.since > 1500) {
        setWaiting(null);
        setNote(run.status === "done" ? L(`Исследование завершено: ${run.label}.`, `Estudo concluído: ${run.label}.`, `Study finished: ${run.label}.`) : L("Исследование не удалось. Подробности в журнале раздела «Данные».", "O estudo falhou. Detalhes no registo da secção «Dados».", "The study failed. Details are in the log of the Data section."));
        void loadDiscoveries();
      } else if (Date.now() - waiting.since > 150000) {
        setWaiting(null);
        setNote(L("Исследование идёт дольше обычного. Загляните в журнал раздела «Данные».", "O estudo está a demorar mais do que o normal. Veja o registo na secção «Dados».", "The study is taking longer than usual. Check the log in the Data section."));
      }
    }, 2500);
    return () => clearInterval(t);
  }, [waiting, load, loadDiscoveries, L]);

  const research = async () => {
    setNote(null);
    try {
      const r = await api<{ jobId: number }>("/api/discoveries/research", { body: { territory } });
      setWaiting({ before: data?.lastRun?.id ?? 0, since: Date.now() });
      setNote(`${L("Задача поставлена в очередь", "Tarefa na fila", "Task queued")}: ${territory.name} (#${r.jobId}).`);
    } catch (e) {
      setNote((e as Error).message);
    }
  };

  const list = (data?.discoveries ?? []).filter((d) => (cat === "all" || d.category === cat) && (conf === "all" || d.confidence === conf));
  const categories = [...new Set((data?.discoveries ?? []).map((d) => d.category))];
  const run = data?.lastRun;

  return (
    <div className="sheet-scroll min-h-0 flex-1 space-y-5 pb-6 pl-10 pr-5">
      <div>
        <p className="text-[15px] leading-relaxed">
          Двойник исследует территорию по геобазе OpenStreetMap, модели рельефа, официальной карте землепользования iRIG и Википедии. Подтверждённое, гипотезы и пробелы в данных он различает и не выдаёт одно за другое.
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
          <Btn tone="fill" onClick={research} disabled={!!waiting}>
            {waiting ? L("Исследуем…", "A investigar…", "Investigating…") : `${L("Исследовать", "Investigar", "Investigate")}: ${territory.name}`}
          </Btn>
          <label className="flex min-h-10 cursor-pointer items-center gap-2 text-[15px]">
            <input type="checkbox" checked={layers.discoveries} onChange={(e) => void setLayer("discoveries", e.target.checked)} className="size-4 accent-[#9c4d26]" />
            {L("Открытия на карте", "Descobertas no mapa", "Discoveries on the map")}
          </label>
        </div>
        {waiting && <div className="dataline mt-3" aria-label={L("Идёт исследование", "Estudo em curso", "Study in progress")} />}
        {note && <p role="status" className="mt-2 text-[14px] text-ash">{note}</p>}
        {err && <div className="mt-2"><Problem retry={load}>{err}</Problem></div>}
        {run && (
          <p className="mt-3 text-[14px] text-ash">
            {L("Последнее исследование", "Último estudo", "Latest study")}: {run.label}, {stamp(run.finishedAt ?? run.startedAt)}.{" "}
            {run.status === "done" && run.counts
              ? L(`Найдено ${run.counts.total}: подтверждено ${run.counts.confirmed}, гипотез ${run.counts.hypothesis}.`, `Encontrados ${run.counts.total}: confirmados ${run.counts.confirmed}, hipóteses ${run.counts.hypothesis}.`, `Found ${run.counts.total}: ${run.counts.confirmed} confirmed, ${run.counts.hypothesis} hypotheses.`)
              : run.status === "failed"
                ? L("Запуск не удался, подробности в журнале.", "O estudo falhou; detalhes no registo.", "The run failed; details in the log.")
                : L("Идёт сейчас.", "Em curso.", "Running now.")}
          </p>
        )}
        {!!run?.gaps?.length && (
          <ul className="mt-2 space-y-1.5 text-[13px] text-ash">
            {run.gaps.slice(0, 3).map((g, i) => (
              <li key={i} className="border-l-2 border-ash/50 pl-2.5">{g.text[lang]}</li>
            ))}
          </ul>
        )}
      </div>

      {data && (
        <>
          <div className="flex flex-wrap items-baseline gap-x-5 gap-y-1 text-[15px]">
            <span>{L("Всего открытий", "Total de descobertas", "Discoveries in total")}: <strong>{data.discoveries.length}</strong></span>
            <label className="flex items-center gap-2">
              {L("Вид", "Tipo", "Kind")}
              <select value={cat} onChange={(e) => setCat(e.target.value)} className="min-h-9 border-b border-basalt/40 bg-transparent text-[15px]">
                <option value="all">{L("все", "todos", "all")}</option>
                {categories.map((c) => (
                  <option key={c} value={c}>{CATEGORY_LABEL[c]?.[lang] ?? c}</option>
                ))}
              </select>
            </label>
            <label className="flex items-center gap-2">
              {L("Достоверность", "Fiabilidade", "Confidence")}
              <select value={conf} onChange={(e) => setConf(e.target.value)} className="min-h-9 border-b border-basalt/40 bg-transparent text-[15px]">
                <option value="all">{L("вся", "toda", "all")}</option>
                {(["confirmed", "hypothesis", "unknown"] as Confidence[]).map((c) => (
                  <option key={c} value={c}>{CONFIDENCE_LABEL[c][lang]}</option>
                ))}
              </select>
            </label>
          </div>

          {!list.length && <p className="text-[15px]">{L("Открытий с такими условиями пока нет. Запустите исследование выбранной территории.", "Ainda não há descobertas com estas condições. Lance um estudo do território escolhido.", "No discoveries match yet. Start a study of the chosen territory.")}</p>}

          <ol className="divide-y divide-basalt/12">
            {list.map((d) => {
              const open = openId === d.id;
              const c = d.confidence as Confidence;
              return (
                <li key={d.id} className="py-3">
                  <button aria-expanded={open} onClick={() => setOpenId(open ? null : d.id)} className="flex w-full items-start gap-3 text-left">
                    <span className="mt-1.5 grid w-5 shrink-0 place-items-center text-ash">{open ? <ChevronUp size={17} /> : <ChevronDown size={17} />}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[16px] font-semibold leading-snug">{d.title[lang]}</span>
                      <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px]">
                        <span className="font-medium" style={{ color: TONE[c] }}>{CONFIDENCE_LABEL[c][lang]}</span>
                        <span className="text-ash">{CATEGORY_LABEL[d.category]?.[lang] ?? d.category}</span>
                        <span className="num text-ash">{d.lat.toFixed(4)}, {d.lon.toFixed(4)}</span>
                      </span>
                    </span>
                  </button>
                  {open && (
                    <div className="ml-8 mt-3 space-y-3 text-[15px] leading-relaxed">
                      <p>{d.summary[lang]}</p>
                      {d.value && (
                        <p>
                          <span className="text-ash">{L("Возможная практическая ценность", "Valor prático possível", "Possible practical value")}: </span>
                          {d.value[lang]}
                        </p>
                      )}
                      <div>
                        <p className="text-[13px] font-semibold uppercase tracking-wide text-ash">{L("Доказательства", "Provas", "Evidence")}</p>
                        <ul className="mt-1.5 space-y-1.5 text-[14px]">
                          {d.evidence.map((ev, i) => (
                            <li key={i} className="border-l-2 border-copper/60 pl-2.5">
                              <span>{ev.text[lang]}</span>
                              <span className="block text-[12px] text-ash">
                                <a href={ev.url} target="_blank" rel="noreferrer" className="underline underline-offset-2">{ev.sourceName}</a>
                                {ev.observedAt && `, ${ts(ev.observedAt)}`}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <p className="text-[13px] text-ash">
                        {L(
                          `Найдено ${ts(d.firstFoundAt)}, проверено ${ts(d.checkedAt)}.`,
                          `Encontrada ${ts(d.firstFoundAt)}, verificada ${ts(d.checkedAt)}.`,
                          `Found ${ts(d.firstFoundAt)}, checked ${ts(d.checkedAt)}.`,
                        )}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        <Btn
                          tone="fill"
                          onClick={() => {
                            select({ kind: "feature", id: `disc:${d.id}`, name: d.title[lang], lat: d.lat, lon: d.lon });
                            setOpen(false);
                          }}
                        >
                          <MapPin size={15} aria-hidden />
                          {L("Показать на карте", "Ver no mapa", "Show on the map")}
                        </Btn>
                        <Btn onClick={() => void session.start({ text: askText[lang], lang })} disabled={view.phase === "starting"}>
                          <Mic size={15} aria-hidden />
                          {L("Спросить голосом", "Perguntar por voz", "Ask by voice")}
                        </Btn>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
        </>
      )}
    </div>
  );
}
