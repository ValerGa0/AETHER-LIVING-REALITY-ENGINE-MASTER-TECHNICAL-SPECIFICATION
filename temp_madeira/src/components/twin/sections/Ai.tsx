"use client";

import { ArrowUp, Mic, Volume2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { AnswerMeta } from "@/lib/types";
import { detectLang } from "@/lib/voice/lang";
import { useVoice } from "../../voice/VoiceProvider";
import { useTwin } from "../store";
import { Btn, Md, num, stamp } from "../ui";

const IDEAS = {
  wide: ["Что сейчас происходит на острове?", "Почему на севере волны выше?", "Какие вершины здесь самые высокие?"],
  place: ["Что это за место?", "Какая здесь погода и как она менялась?", "Какие левады есть рядом?", "Построй профиль рельефа до Funchal"],
};

export function AnswerFooter({ meta }: { meta: AnswerMeta }) {
  const c = meta.check;
  const model = `модель ${meta.model} (${meta.provider})`;
  return (
    <div className="mt-3 text-[14px]">
      <p className="text-ash">
        {meta.engine === "llm" ? (meta.voice && meta.composed ? `Начало собрано из измерений, дальше отвечала ${model}.` : `Отвечала ${model}.`) : "Ответ собран из измерений, без языковой модели."}{" "}
        {c && c.total > 0 && (c.unverified.length ? <strong className="font-semibold text-[#8f2f21]">Не найдены в источниках числа: {c.unverified.join(", ")}. Проверьте их.</strong> : `Все числа (${num(c.total)}) найдены в источниках. Выводы проверяйте по фактам ниже.`)}
      </p>
      {!!meta.unspoken && <p className="mt-1">Предложения с неподтверждёнными числами показаны, но не произнесены: {meta.unspoken}.</p>}
      {meta.note && <p className="mt-1">{meta.note}</p>}
      {meta.citations.length > 0 && (
        <details className="mt-2">
          <summary className="min-h-8 font-medium text-copper underline decoration-copper/40 underline-offset-4">Источники и собранные факты</summary>
          <ol className="mt-2 space-y-1">
            {meta.citations.map((s) => (
              <li key={s.n} className="flex gap-2">
                <span className="num w-5 shrink-0 font-semibold text-lagoon">{s.n}</span>
                <span>
                  <a href={s.url} target="_blank" rel="noreferrer" className="underline underline-offset-2">{s.name}</a>
                  {s.time && <span className="text-ash">, данные от {stamp(s.time)}</span>}
                </span>
              </li>
            ))}
          </ol>
          {meta.evidence.map((b, i) => (
            <div key={i} className="mt-3">
              <p className="font-semibold">{b.title}</p>
              <ul className="mt-1 list-disc space-y-0.5 pl-4 text-ash">{b.lines.map((l, j) => <li key={j}>{l}</li>)}</ul>
            </div>
          ))}
        </details>
      )}
    </div>
  );
}

export default function AiPanel() {
  const { chat, ask, openChat, territory, setSection } = useTwin();
  const { session, view } = useVoice();
  const [text, setText] = useState("");
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => {
    end.current?.scrollIntoView({ block: "end", behavior: "smooth" });
  }, [chat.messages.length, chat.steps.length, chat.partial]);
  const send = (q: string) => {
    if (!q.trim() || (chat.busy && !view.active)) return;
    // Во время разговора написанный вопрос тоже получает голосовой ответ.
    if (view.active) session.type(q);
    else void ask(q);
    setText("");
  };
  const ideas = territory.kind === "archipelago" || territory.kind === "island" ? IDEAS.wide : IDEAS.place;

  return (
    <>
      <div className="flex items-baseline justify-between gap-3 pb-3 pl-10 pr-5 text-[15px]">
        <p>
          <span className="text-ash">Место: </span>
          <button onClick={() => setSection("island")} className="font-semibold underline decoration-copper/50 underline-offset-4">{territory.name}</button>
        </p>
        {chat.messages.length > 0 && <Btn tone="text" disabled={chat.busy} onClick={() => openChat(null)}>Новый разговор</Btn>}
      </div>

      <div className="sheet-scroll min-h-0 flex-1 space-y-6 pb-4 pl-10 pr-5">
        {!chat.messages.length && (
          <div>
            <p className="text-[16px] leading-relaxed">Говорите вслух или пишите. Перед ответом Мадейра собирает рельеф, карту, живые измерения и статьи, а потом сверяет числа с источниками.</p>
            <ul className="mt-4 space-y-1">
              {ideas.map((q) => (
                <li key={q}>
                  <button onClick={() => send(q)} className="serif min-h-10 text-left text-[20px] leading-tight text-copper hover:text-basalt">{q}</button>
                </li>
              ))}
            </ul>
            <p className="mt-5 text-[13px] leading-relaxed text-ash">
              Текст вопроса и собранные факты уходят языковой модели (по умолчанию Pollinations), не пишите личных данных. Бесплатно она отвечает раз в 45 секунд. На прямые вопросы об измерениях Мадейра отвечает сразу, без неё.
            </p>
          </div>
        )}
        {chat.messages.map((m, i) =>
          m.role === "user" ? (
            <div key={i} className="border-l-4 border-copper pl-3">
              <p className="text-[17px] font-semibold leading-snug">{m.content}</p>
              <p className="mt-0.5 flex items-center gap-1.5 text-[13px] text-ash">
                {m.voice && <Mic size={13} aria-label="Сказано голосом" />}
                {m.territory}
              </p>
            </div>
          ) : m.failed ? (
            <p key={i} role="alert" className="border-l-4 border-[#b03a2a] pl-3 text-[15px]">{m.content}</p>
          ) : (
            <div key={i}>
              <Md text={m.content} citations={m.meta?.citations} />
              {m.interrupted && <p className="mt-1 text-[13px] text-ash">Ответ прерван.</p>}
              <button onClick={() => session.say(m.content, m.meta?.lang ?? detectLang(m.content, "ru"))} className="mt-1 inline-flex min-h-9 items-center gap-1.5 text-[14px] font-medium text-copper underline decoration-copper/40 underline-offset-4">
                <Volume2 size={15} aria-hidden />
                Прослушать
              </button>
              {m.meta && <AnswerFooter meta={m.meta} />}
            </div>
          ),
        )}
        {chat.busy && (
          <div>
            {chat.partial ? <Md text={chat.partial} /> : <p className="text-[15px] font-medium">{chat.steps.at(-1) ?? "Начинаю"}</p>}
            <div className="dataline mt-3" />
          </div>
        )}
        <div ref={end} />
      </div>

      <form onSubmit={(e) => { e.preventDefault(); send(text); }} className="flex items-end gap-2 border-t border-basalt/15 py-3 pl-10 pr-5">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              send(text);
            }
          }}
          rows={2}
          maxLength={2000}
          aria-label="Вопрос о месте"
          placeholder={view.active ? "Можно и написать, ответ прозвучит" : "Ваш вопрос"}
          className="min-h-12 min-w-0 flex-1 resize-none border-b-2 border-basalt/30 bg-transparent py-2 text-[16px] placeholder:text-ash focus:border-copper focus:outline-none"
        />
        {!view.active && (
          <button type="button" onClick={() => session.start()} aria-label="Спросить голосом" title="Спросить голосом" className="grid size-12 shrink-0 place-items-center border border-basalt/35 hover:border-basalt">
            <Mic size={19} />
          </button>
        )}
        <button type="submit" disabled={(chat.busy && !view.active) || !text.trim()} aria-label="Отправить вопрос" className="grid size-12 shrink-0 place-items-center bg-copper text-stone hover:bg-basalt disabled:opacity-40">
          <ArrowUp size={20} />
        </button>
      </form>
    </>
  );
}
