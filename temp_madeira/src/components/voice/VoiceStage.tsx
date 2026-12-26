"use client";

import { ExternalLink, Mic, MicOff, SlidersHorizontal, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import type { LangMode, VoiceGender } from "@/lib/voice/lang";
import { useTwin } from "../twin/store";
import { Choice } from "../twin/ui";
import type { Line } from "./player";
import { Presence } from "./Presence";
import { PROBLEM, STATUS } from "./strings";
import { useVoice } from "./VoiceProvider";

/** Титры: слова загораются в такт голосу. */
function Caption({ line, progress }: { line: Line; progress: () => number }) {
  const words = useMemo(() => line.text.replace(/\s*\[\d+(?:\s*,\s*\d+)*\]/g, "").split(/\s+/), [line]);
  const [lit, setLit] = useState(0);
  useEffect(() => {
    const total = words.join(" ").length;
    const id = setInterval(() => {
      const p = progress() * total + 3;
      let at = 0;
      let n = 0;
      while (n < words.length && at + words[n].length / 2 <= p) at += words[n++].length + 1;
      setLit(n);
    }, 90);
    return () => clearInterval(id);
  }, [words, progress]);
  return (
    <p lang={line.lang} className={`serif on-scene text-balance leading-[1.22] text-white ${line.text.length > 130 ? "text-[21px] min-[900px]:text-[27px]" : "text-[24px] min-[900px]:text-[34px]"}`}>
      {words.map((w, i) => (
        <span key={i} className={`transition-opacity duration-200 ${i < lit ? "" : "opacity-45"}`}>
          {w}{" "}
        </span>
      ))}
    </p>
  );
}

function Round({ label, onClick, on, children }: { label: string; onClick: () => void; on?: boolean; children: React.ReactNode }) {
  return (
    <button onClick={onClick} aria-label={label} title={label} aria-pressed={on} className={`grid size-11 shrink-0 place-items-center rounded-full border backdrop-blur-sm transition-colors ${on ? "border-ember bg-ember text-abyss" : "border-stone/25 bg-abyss/60 text-stone hover:bg-abyss/85"}`}>
      {children}
    </button>
  );
}

function Settings({ close }: { close: () => void }) {
  const { session, view } = useVoice();
  const p = view.prefs;
  const slider = (label: string, value: number, min: number, max: number, set: (v: number) => void) => (
    <label className="grid min-h-10 grid-cols-[88px_1fr] items-center gap-3">
      {label}
      <input type="range" min={min} max={max} step={0.05} value={value} onChange={(e) => set(+e.target.value)} className="min-w-0 accent-[#9c4d26]" />
    </label>
  );
  return (
    <div role="dialog" aria-label="Настройки голоса" className="panel-in absolute bottom-full mb-3 w-[330px] max-w-[92vw] bg-stone/96 px-5 pb-5 pt-3 text-left text-[15px] text-basalt">
      <div className="flex items-center justify-between">
        <h3 className="serif text-[22px]">Голос</h3>
        <button onClick={close} aria-label="Закрыть настройки" className="-mr-2 grid size-10 place-items-center hover:bg-basalt/8">
          <X size={17} />
        </button>
      </div>
      <Choice<LangMode> label="Язык разговора" value={p.mode} onChange={(mode) => session.setPrefs({ mode })} options={[{ id: "auto", label: "Сам поймёт" }, { id: "ru", label: "Русский" }, { id: "pt", label: "Português" }, { id: "en", label: "English" }]} />
      <Choice<VoiceGender> label="Тембр" value={p.gender} onChange={(gender) => session.setPrefs({ gender })} options={[{ id: "m", label: "Мужской голос" }, { id: "f", label: "Женский голос" }]} />
      <div className="mt-2">
        {slider("Скорость", p.speed, 0.75, 1.4, (speed) => session.setPrefs({ speed }))}
        {slider("Громкость", p.volume, 0.2, 1.6, (volume) => session.setPrefs({ volume }))}
      </div>
      {(
        [
          ["barge", "Можно перебивать голосом"],
          ["byName", "Отвечать, только когда зовут «Мадейра»"],
        ] as const
      ).map(([k, label]) => (
        <label key={k} className="flex min-h-10 cursor-pointer items-center gap-2.5">
          <input type="checkbox" checked={p[k]} onChange={(e) => session.setPrefs({ [k]: e.target.checked })} className="size-4 accent-[#9c4d26]" />
          {label}
        </label>
      ))}
      <p className="mt-2 text-[13px] leading-snug text-ash">
        {view.source === "browser" ? "Сейчас работает встроенная речь браузера. Язык она сама не определяет, выберите его выше." : "Речь распознаёт и произносит наш сервер. Звук не сохраняется, в истории остаётся только текст."}
      </p>
    </div>
  );
}

/** Присутствие MADEIRA AI в мире: остров, титры и немногие органы управления. */
export function VoiceStage({ compact }: { compact: boolean }) {
  const { session, view, findings } = useVoice();
  const { territory, sceneReady } = useTwin();
  const [settings, setSettings] = useState(false);
  const [turn, setTurn] = useState(0);
  const { active, phase, mic, lang, line, heard, problem, engine } = view;
  const calm = phase === "off" || phase === "listening";

  useEffect(() => {
    const id = setInterval(() => setTurn((n) => n + 1), 12000);
    return () => clearInterval(id);
  }, []);
  const finding = findings.length ? findings[turn % findings.length] : null;
  const waiting = engine?.phase === "downloading" ? `Голос загружается, ${Math.round(engine.progress * 100)} %` : null;
  const status = active && !mic && phase === "listening" ? STATUS.muted[lang] : phase === "researching" || phase === "thinking" ? (view.step ?? STATUS[phase][lang]) : phase === "starting" && waiting ? waiting : STATUS[phase][lang];
  const showFinding = calm && !line && !problem && finding && !compact && !(active && heard) && (territory.kind === "archipelago" || territory.kind === "island");

  const press = () => {
    if (!active) void session.start();
    else if (phase === "speaking" || phase === "researching" || phase === "thinking") session.interrupt();
    else if (!mic) void session.setMic(true);
  };

  return (
    <div className="pointer-events-none relative flex w-[min(760px,calc(100vw-var(--drawer)-40px))] flex-col items-center text-center text-stone max-[899px]:w-[calc(100vw-28px)]">
      {!compact && (
        <div className="mb-1 flex min-h-[40px] w-full flex-col items-center justify-end gap-2">
          {heard && active && phase !== "listening" && (
            <p className="on-scene max-w-[620px] text-[15px] text-stone/90 min-[900px]:text-[17px]" aria-live="polite">
              {heard}
            </p>
          )}
          {line && <Caption line={line} progress={session.progress} />}
          {showFinding && (
            <button key={finding.id} onClick={() => session.start({ text: finding.ask[lang], lang })} className="panel-in on-scene pointer-events-auto max-w-[560px] px-3 text-[15px] text-stone hover:text-white">
              {finding.title[lang]}. <span className="underline decoration-ember decoration-2 underline-offset-4">{finding.ask[lang]}</span>
            </button>
          )}
        </div>
      )}

      {problem && (
        <div role="alert" className="pointer-events-auto mb-2 max-w-[560px] bg-stone/96 px-4 py-3 text-left text-[15px] leading-snug text-basalt">
          <p lang={lang}>{PROBLEM[problem][lang]}</p>
          {(problem === "policy" || problem === "denied") && (
            <a href={typeof location === "undefined" ? "/" : location.href} target="_blank" rel="noreferrer" className="mt-1.5 inline-flex min-h-9 items-center gap-1.5 font-medium text-copper underline underline-offset-4">
              Открыть в отдельной вкладке <ExternalLink size={15} />
            </a>
          )}
        </div>
      )}

      <button
        onClick={press}
        aria-label={!active ? "Начать разговор голосом" : phase === "speaking" ? "Остановить речь" : !mic ? "Включить микрофон" : "MADEIRA AI слушает"}
        className={`pointer-events-auto block transition-[width,height] duration-500 ${compact ? "h-[56px] w-[132px]" : active ? "h-[132px] w-[330px] max-[899px]:h-[104px] max-[899px]:w-[250px]" : "h-[92px] w-[230px] max-[899px]:h-[76px] max-[899px]:w-[186px]"}`}
      >
        <Presence session={session} className="block h-full w-full" />
      </button>

      {active ? (
        <div className="pointer-events-auto relative flex items-center justify-center gap-3">
          {settings && <Settings close={() => setSettings(false)} />}
          <Round label={mic ? "Выключить микрофон" : "Включить микрофон"} onClick={() => session.setMic(!mic)} on={mic}>
            {mic ? <Mic size={19} /> : <MicOff size={19} />}
          </Round>
          <p role="status" className="on-scene w-[190px] text-[16px] leading-tight max-[899px]:w-[150px]">
            {status}
            <span className="block text-[13px] text-stone/75">{view.prefs.mode === "auto" ? { ru: "по-русски", pt: "em português", en: "in English" }[lang] : { ru: "только русский", pt: "só português", en: "English only" }[lang]}</span>
          </p>
          <Round label="Настройки голоса" onClick={() => setSettings(!settings)}>
            <SlidersHorizontal size={18} />
          </Round>
          <Round label="Закончить разговор" onClick={() => session.stop()}>
            <X size={19} />
          </Round>
        </div>
      ) : (
        <button onClick={press} disabled={!sceneReady && false} className="on-scene pointer-events-auto flex min-h-10 items-center gap-2 text-[17px] font-medium text-white">
          <Mic size={17} className="text-ember" aria-hidden />
          {phase === "speaking" ? STATUS.speaking.ru : STATUS.off.ru}
          {waiting && <span className="text-[13px] font-normal text-stone/80">{waiting}</span>}
        </button>
      )}
    </div>
  );
}
