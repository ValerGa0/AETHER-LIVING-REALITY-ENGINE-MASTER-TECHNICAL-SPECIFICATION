"use client";

import { Mic } from "lucide-react";
import { useState } from "react";
import type { AnswerMeta, ChangeEvent, Territory } from "@/lib/types";
import { api, useTwin } from "../store";
import { Btn, Choice, Md, Problem, stamp, useLoad } from "../ui";
import { AnswerFooter } from "./Ai";

type Tab = "changes" | "research" | "reports";
interface Research { id: string; title: string; channel: "text" | "voice"; territory: Territory | null; updatedAt: string }
interface Report { id: string; title: string; territory: Territory | null; content: string; meta: AnswerMeta | null; createdAt: string }

const KINDS = [
  { id: "all", label: "Все" },
  { id: "weather-shift", label: "Погода" },
  { id: "warning", label: "Предупреждения" },
  { id: "earthquake", label: "Землетрясения" },
  { id: "map-edit", label: "Правки карты" },
  { id: "geo-added", label: "Новые объекты" },
  { id: "geo-modified", label: "Изменённые" },
  { id: "geo-removed", label: "Удалённые" },
];
const TONE: Record<string, string> = { "weather-shift": "#0f6977", warning: "#d9a520", earthquake: "#b03a2a", "map-edit": "#4f6b45", "geo-added": "#4f6b45", "geo-modified": "#8a7350", "geo-removed": "#6c7a7a" };

export default function HistoryPanel() {
  const [tab, setTab] = useState<Tab>("changes");
  return (
    <>
      <div className="pb-3 pl-10 pr-5">
        <Choice<Tab> label="Раздел истории" value={tab} onChange={setTab} options={[{ id: "changes", label: "Изменения" }, { id: "research", label: "Разговоры" }, { id: "reports", label: "Отчёты" }]} />
      </div>
      <div className="sheet-scroll min-h-0 flex-1 pb-6 pl-10 pr-5">{tab === "changes" ? <Changes /> : tab === "research" ? <ResearchList /> : <Reports />}</div>
    </>
  );
}

function Changes() {
  const { select } = useTwin();
  const [kind, setKind] = useState("all");
  const ev = useLoad(`ev:${kind}`, () => api<ChangeEvent[]>(`/api/history${kind === "all" ? "" : `?kind=${kind}`}`));
  return (
    <div className="space-y-4">
      <p className="text-[14px] text-ash">Система сравнивает соседние измерения и выгрузки карты и записывает различия. Время Мадейры.</p>
      <Choice label="Вид изменений" value={kind} onChange={setKind} options={KINDS} />
      {ev.loading && <div className="dataline" />}
      {ev.error && <Problem retry={ev.reload}>{ev.error}</Problem>}
      {ev.data?.length === 0 && <p className="text-[15px]">Таких изменений пока не зафиксировано.</p>}
      <ol>
        {ev.data?.map((e) => (
          <li key={e.id} className="grid grid-cols-[92px_1fr] gap-3 border-t border-basalt/12 py-2.5 text-[15px]">
            <time className="num pt-0.5 text-[13px] text-ash" dateTime={e.occurredAt}>{stamp(e.occurredAt)}</time>
            <div className="border-l-[3px] pl-3" style={{ borderColor: TONE[e.kind] }}>
              <p className="font-medium [overflow-wrap:anywhere]">{e.title}</p>
              {e.detail && <p className="text-[14px] text-ash">{e.detail}</p>}
              <div className="flex gap-4 text-[14px]">
                {e.lat != null && e.lon != null && (
                  <button className="min-h-8 text-copper underline decoration-copper/40 underline-offset-4" onClick={() => select({ kind: e.entityId ? "feature" : "point", id: e.entityId ?? `event:${e.id}`, name: e.title.split(": ").slice(1).join(": ").slice(0, 60) || e.title, lat: e.lat!, lon: e.lon! })}>
                    Показать в сцене
                  </button>
                )}
                {e.url && <a href={e.url} target="_blank" rel="noreferrer" className="inline-flex min-h-8 items-center text-ash underline underline-offset-4">Источник</a>}
              </div>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

function ResearchList() {
  const { openChat, setSection, setNotice } = useTwin();
  const list = useLoad("research", () => api<Research[]>("/api/research"));
  const [kind, setKind] = useState<"all" | "voice" | "text">("all");
  const shown = (list.data ?? []).filter((r) => kind === "all" || r.channel === kind);
  const remove = async (id: string) => {
    if (!confirm("Удалить разговор?")) return;
    await api(`/api/research?id=${id}`, { method: "DELETE" }).catch((e: Error) => setNotice(e.message));
    list.reload();
  };
  return (
    <div className="space-y-3">
      {list.loading && <div className="dataline" />}
      {list.error && <Problem retry={list.reload}>{list.error}</Problem>}
      {list.data?.length === 0 && (
        <div className="space-y-3">
          <p className="text-[15px]">Здесь появятся разговоры с MADEIRA AI, голосовые и текстовые. Хранится только текст, звук не записывается. Доступны они лишь из этого браузера.</p>
          <Btn tone="fill" onClick={() => setSection("ai")}>Начать разговор</Btn>
        </div>
      )}
      {!!list.data?.length && <Choice label="Какие разговоры" value={kind} onChange={setKind} options={[{ id: "all", label: "Все" }, { id: "voice", label: "Голосовые" }, { id: "text", label: "Текстовые" }]} />}
      {!!list.data?.length && !shown.length && <p className="text-[15px]">Таких разговоров пока нет.</p>}
      <ul>
        {shown.map((r) => (
          <li key={r.id} className="border-t border-basalt/15 py-3">
            <button onClick={() => openChat(r.id).catch((e: Error) => setNotice(e.message))} className="block text-left text-[16px] font-semibold hover:text-copper">{r.title}</button>
            <div className="flex items-baseline justify-between gap-3 text-[14px] text-ash">
              <span className="flex items-center gap-1.5">{r.channel === "voice" && <Mic size={14} aria-label="Голосовой разговор" />}{r.territory?.name}, {stamp(r.updatedAt)}</span>
              <button onClick={() => remove(r.id)} className="min-h-8 underline underline-offset-4 hover:text-[#8f2f21]">Удалить</button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Reports() {
  const { select, setSection, setNotice } = useTwin();
  const list = useLoad("reports", () => api<Report[]>("/api/reports"));
  const [open, setOpen] = useState<string | null>(null);
  const save = (r: Report) => {
    const src = r.meta?.citations.map((c) => `${c.n}. ${c.name}: ${c.url}`).join("\n") ?? "";
    const url = URL.createObjectURL(new Blob([`# ${r.title}\n\n${r.content}\n\n## Источники\n${src}\n`], { type: "text/markdown" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: `madeira-${r.createdAt.slice(0, 10)}.md` });
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const remove = async (id: string) => {
    if (!confirm("Удалить отчёт?")) return;
    await api(`/api/reports?id=${id}`, { method: "DELETE" }).catch((e: Error) => setNotice(e.message));
    list.reload();
  };
  return (
    <div className="space-y-3">
      {list.loading && <div className="dataline" />}
      {list.error && <Problem retry={list.reload}>{list.error}</Problem>}
      {list.data?.length === 0 && (
        <div className="space-y-3">
          <p className="text-[15px]">Отчётов пока нет. Выберите территорию и составьте отчёт в разделе Geo Intelligence.</p>
          <Btn tone="fill" onClick={() => setSection("geo")}>Перейти к анализу</Btn>
        </div>
      )}
      <ul>
        {list.data?.map((r) => (
          <li key={r.id} className="border-t border-basalt/15 py-3">
            <button aria-expanded={open === r.id} onClick={() => setOpen(open === r.id ? null : r.id)} className="block text-left text-[16px] font-semibold hover:text-copper">{r.title}</button>
            <p className="text-[14px] text-ash">{stamp(r.createdAt)}{r.meta?.engine === "rules" && ", собран без языковой модели"}</p>
            {open === r.id && <div className="py-4"><Md text={r.content} citations={r.meta?.citations} />{r.meta && <AnswerFooter meta={r.meta} />}</div>}
            <div className="flex gap-5 text-[14px]">
              <button onClick={() => save(r)} className="min-h-8 text-copper underline decoration-copper/40 underline-offset-4">Скачать</button>
              {r.territory && <button onClick={() => select(r.territory!)} className="min-h-8 text-copper underline decoration-copper/40 underline-offset-4">Показать в сцене</button>}
              <button onClick={() => remove(r.id)} className="min-h-8 text-ash underline underline-offset-4 hover:text-[#8f2f21]">Удалить</button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
