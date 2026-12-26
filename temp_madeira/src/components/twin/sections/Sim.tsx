"use client";

import { Eye, EyeOff, Mic } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import type { SimResult } from "@/lib/sim/engine";
import type { Tri } from "@/lib/ai/phrases";
import { useVoice } from "../../voice/VoiceProvider";
import { api, useTwin } from "../store";
import { Btn, Problem, stamp } from "../ui";

type ScenarioId = "rain" | "drought" | "solar" | "fire" | "road";
interface Saved {
  id: string;
  scenario: ScenarioId;
  title: string;
  createdAt: string;
  result: Omit<SimResult, "overlay">;
}
const NAME: Record<ScenarioId, Tri> = {
  rain: { ru: "Сильные осадки", pt: "Chuva forte", en: "Heavy rain" },
  drought: { ru: "Засуха", pt: "Seca", en: "Drought" },
  solar: { ru: "Солнечные площадки", pt: "Locais solares", en: "Solar sites" },
  fire: { ru: "Пожарная опасность", pt: "Perigo de incêndio", en: "Fire risk" },
  road: { ru: "Закрытие дороги", pt: "Encerramento de estrada", en: "Road closure" },
};
const ORDER: ScenarioId[] = ["rain", "drought", "solar", "fire", "road"];
const num = (v: unknown, d = 0) => (typeof v === "number" ? new Intl.NumberFormat("ru-RU", { maximumFractionDigits: d }).format(v) : String(v ?? "—"));
const ts = (v: string | Date) => stamp(new Date(v).toISOString());
const sayText: Tri = { ru: "Объясни результат сценария.", pt: "Explica o resultado do cenário.", en: "Explain the scenario result." };

function Slider({ label, value, min, max, step, unit, set }: { label: string; value: number; min: number; max: number; step: number; unit: string; set: (v: number) => void }) {
  return (
    <label className="grid min-h-10 grid-cols-[1fr_84px] items-center gap-x-3 gap-y-0.5 text-[15px]">
      <span className="col-span-2 flex items-baseline justify-between gap-3">
        {label}
        <span className="num text-ash">{num(value, step < 1 ? 1 : 0)} {unit}</span>
      </span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => set(+e.target.value)} className="col-span-2 w-full accent-[#9c4d26]" />
    </label>
  );
}

/** Раздел «Моделирование»: сценарии на реальном рельефе и данных, с допущениями и пределами. */
export default function SimPanel() {
  const { territory, simOverlay, setSimOverlay, setNotice } = useTwin();
  const { session, view } = useVoice();
  const lang = view.lang;
  const L = (t: Tri) => t[lang];
  const [scenario, setScenario] = useState<ScenarioId>("rain");
  const [p, setP] = useState({ mm: 100, hours: 24, surface: "mixed", days: 90, rainPct: 0, demandPct: 0, radiusKm: 4, closureM: 300, speedKmh: 30 });
  const [res, setRes] = useState<SimResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [history, setHistory] = useState<Saved[]>([]);

  const loadHistory = useCallback(() => {
    api<Saved[]>("/api/simulate").then(setHistory, () => {});
  }, []);
  useEffect(() => {
    const first = setTimeout(loadHistory, 0);
    return () => clearTimeout(first);
  }, [loadHistory]);

  const params = () => {
    if (scenario === "rain") return { mm: p.mm, hours: p.hours, surface: p.surface };
    if (scenario === "drought") return { days: p.days, rainPct: p.rainPct, demandPct: p.demandPct };
    if (scenario === "solar") return { radiusKm: p.radiusKm };
    if (scenario === "road") return { closureM: p.closureM, speedKmh: p.speedKmh };
    return {};
  };

  const run = async () => {
    setBusy(true);
    setErr(null);
    setRes(null);
    try {
      const r = await api<SimResult>("/api/simulate", { body: { scenario, territory, params: params() } });
      setRes(r);
      if (r.overlay) setSimOverlay({ ...r.overlay, title: r.title }, true);
      loadHistory();
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const openSaved = (s: Saved) => {
    setRes({ ...s.result, id: s.id, scenario: s.scenario, title: s.title, createdAt: s.createdAt });
    setScenario(s.scenario);
    setNotice("Сохранённый сценарий открыт. Слой на карту не сохранён: пересчитайте сценарий, чтобы увидеть его на местности.");
  };

  const sourceNames = res ? [...new Map(res.sources.map((s) => [s.url, s])).values()] : [];

  return (
    <div className="sheet-scroll min-h-0 flex-1 space-y-5 pb-6 pl-10 pr-5">
      <p className="text-[15px] leading-relaxed">
        Сценарий — не прогноз. Расчёт показывает, что следует из заданных допущений и открытых данных: рельефа, геобазы, измерений IPMA и архива осадков. У каждого результата указаны пределы и неопределённость.
      </p>
      <div>
        <p className="mb-1 text-[13px] uppercase tracking-wide text-ash">Сценарий</p>
        <div className="flex flex-wrap gap-x-4 gap-y-1">
          {ORDER.map((s) => (
            <button key={s} onClick={() => { setScenario(s); setRes(null); }} aria-pressed={scenario === s} className={`min-h-9 border-b-2 text-[15px] ${scenario === s ? "border-copper font-semibold" : "border-transparent text-ash hover:text-basalt"}`}>
              {L(NAME[s])}
            </button>
          ))}
        </div>
      </div>
      <p className="text-[15px]">
        <span className="text-ash">Место расчёта: </span>
        <strong>{territory.name}</strong>
        <span className="block text-[13px] leading-snug text-ash">
          {scenario === "rain" && "Для водосбора берётся самый длинный именованный ручей территории; створ — его устье. Ниже по склону считаются зоны подтопления."}
          {scenario === "drought" && "Климатическая норма — архив Open-Meteo за 10 лет в точке места. Окно сценария начинается с сегодняшнего дня."}
          {scenario === "solar" && "Квадрат вокруг точки места: склон, азимут и приход Солнца по широте. Охраняемые территории исключаются."}
          {scenario === "fire" && "Прокси по текущим измерениям IPMA около места, топливу и крутизне склонов."}
          {scenario === "road" && "Граф дорог OpenStreetMap вокруг точки места и объезд после закрытия радиуса."}
        </span>
      </p>
      <div className="space-y-1.5">
        {scenario === "rain" && (
          <>
            <Slider label="Осадки за эпизод" value={p.mm} min={10} max={400} step={5} unit="мм" set={(mm) => setP((s) => ({ ...s, mm }))} />
            <Slider label="Длительность" value={p.hours} min={1} max={72} step={1} unit="ч" set={(hours) => setP((s) => ({ ...s, hours }))} />
            <label className="flex min-h-10 items-center justify-between gap-3 text-[15px]">
              Покров и сток
              <select value={p.surface} onChange={(e) => setP((s) => ({ ...s, surface: e.target.value }))} className="min-h-9 border-b border-basalt/40 bg-transparent text-[15px]">
                <option value="forest">лес, CN 60</option>
                <option value="mixed">смешанный, CN 78</option>
                <option value="urban">застройка, CN 88</option>
              </select>
            </label>
          </>
        )}
        {scenario === "drought" && (
          <>
            <Slider label="Длительность" value={p.days} min={14} max={365} step={1} unit="сут" set={(days) => setP((s) => ({ ...s, days }))} />
            <Slider label="Осадки от нормы" value={p.rainPct} min={0} max={100} step={5} unit="%" set={(rainPct) => setP((s) => ({ ...s, rainPct }))} />
            <Slider label="Рост потребления" value={p.demandPct} min={0} max={60} step={5} unit="%" set={(demandPct) => setP((s) => ({ ...s, demandPct }))} />
          </>
        )}
        {scenario === "solar" && <Slider label="Радиус отбора" value={p.radiusKm} min={1} max={10} step={1} unit="км" set={(radiusKm) => setP((s) => ({ ...s, radiusKm }))} />}
        {scenario === "road" && (
          <>
            <Slider label="Радиус закрытия" value={p.closureM} min={100} max={1500} step={50} unit="м" set={(closureM) => setP((s) => ({ ...s, closureM }))} />
            <Slider label="Средняя скорость" value={p.speedKmh} min={10} max={70} step={5} unit="км/ч" set={(speedKmh) => setP((s) => ({ ...s, speedKmh }))} />
          </>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Btn tone="fill" onClick={run} disabled={busy}>{busy ? "Считаю…" : "Рассчитать сценарий"}</Btn>
        {simOverlay && (
          <Btn onClick={() => setSimOverlay(null)}><EyeOff size={15} aria-hidden />Скрыть слой с карты</Btn>
        )}
      </div>
      {busy && <div className="dataline" aria-label="Идёт расчёт" />}
      {err && <Problem>{err}</Problem>}

      {res && (
        <section className="space-y-3 border-t border-basalt/15 pt-4">
          <div>
            <h3 className="serif text-[22px] leading-tight">{res.title}</h3>
            <p className="text-[13px] text-ash">Рассчитано {ts(res.createdAt)}. Сценарий сохранён в журнале.</p>
          </div>
          <ul className="space-y-2 text-[15px] leading-relaxed">
            {res.lines.map((l, i) => <li key={i}>{L(l)}</li>)}
          </ul>
          {Object.keys(res.numbers).length > 0 && (
            <dl className="num flex flex-wrap gap-x-5 gap-y-1.5 text-[14px]">
              {Object.entries(res.numbers).map(([k, v]) => (
                <div key={k}><dt className="text-[12px] text-ash">{k}</dt><dd className="font-medium">{typeof v === "number" ? num(v, 2) : String(v ?? "—")}</dd></div>
              ))}
            </dl>
          )}
          {res.overlay && (
            <div>
              <p className="text-[13px] font-semibold uppercase tracking-wide text-ash">Что на карте</p>
              <ul className="mt-1 space-y-1 text-[14px]">
                {res.overlay.legend.map((g) => (
                  <li key={g.color} className="flex items-center gap-2"><span className="inline-block size-3" style={{ background: g.color }} />{L(g.label)}</li>
                ))}
              </ul>
              <div className="mt-2 flex flex-wrap gap-2">
                <Btn onClick={() => setSimOverlay({ ...res.overlay!, title: res.title }, true)}><Eye size={15} aria-hidden />Показать на карте</Btn>
                <Btn onClick={() => void session.start({ text: sayText[lang], lang })} disabled={view.phase === "starting"}><Mic size={15} aria-hidden />Обсудить голосом</Btn>
              </div>
            </div>
          )}
          <div>
            <p className="text-[13px] font-semibold uppercase tracking-wide text-ash">Неопределённость</p>
            <ul className="mt-1 list-disc space-y-1 pl-4 text-[14px] leading-relaxed">{res.uncertainty.map((l, i) => <li key={i}>{L(l)}</li>)}</ul>
          </div>
          <div>
            <p className="text-[13px] font-semibold uppercase tracking-wide text-ash">Пределы модели</p>
            <ul className="mt-1 list-disc space-y-1 pl-4 text-[14px] leading-relaxed">{res.limits.map((l, i) => <li key={i}>{L(l)}</li>)}</ul>
          </div>
          <div>
            <p className="text-[13px] font-semibold uppercase tracking-wide text-ash">Источники</p>
            <ol className="mt-1 space-y-0.5 text-[13px]">
              {sourceNames.map((s, i) => (
                <li key={s.url} className="flex gap-2"><span className="num w-4 text-lagoon">{i + 1}</span><span><a href={s.url} target="_blank" rel="noreferrer" className="underline underline-offset-2">{s.name}</a>{s.observedAt && `, данные от ${ts(s.observedAt)}`}</span></li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {history.length > 0 && (
        <section className="border-t border-basalt/15 pt-4">
          <h3 className="serif text-[20px]">Журнал сценариев</h3>
          <ul className="mt-2 space-y-1.5">
            {history.slice(0, 10).map((h) => (
              <li key={h.id}>
                <button onClick={() => openSaved(h)} className={`flex min-h-9 w-full items-baseline justify-between gap-3 text-left text-[15px] hover:text-copper ${res?.id === h.id ? "font-semibold text-copper" : ""}`}>
                  <span className="min-w-0">{h.title}</span>
                  <span className="num shrink-0 text-[13px] text-ash">{ts(h.createdAt)}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
