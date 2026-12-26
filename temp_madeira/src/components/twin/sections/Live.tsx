"use client";

import { compass, haversine } from "@/lib/geo/util";
import { useState } from "react";
import { api, useTwin } from "../store";
import { ago, Block, Btn, Choice, dayName, dist, hour, num, Problem, Series, SourceNote, stamp, useLoad } from "../ui";

interface Obs {
  observedAt: string;
  temperature: number | null;
  windSpeed: number | null;
  pressure: number | null;
  humidity: number | null;
}
const METRICS = [
  { id: "temperature", label: "Температура", unit: "°C" },
  { id: "windSpeed", label: "Ветер", unit: "м/с" },
  { id: "humidity", label: "Влажность", unit: "%" },
  { id: "pressure", label: "Давление", unit: "гПа" },
] as const;
const LEVEL = { yellow: ["Жёлтый уровень", "#d9a520"], orange: ["Оранжевый уровень", "#d9662b"], red: ["Красный уровень", "#b03a2a"] } as const;

export default function LivePanel() {
  const { live, liveError, loadLive, territory, select, setSection, ask, chat, setLayer, layers } = useTwin();
  const [metric, setMetric] = useState<(typeof METRICS)[number]["id"]>("temperature");
  const [all, setAll] = useState(false);

  const wide = territory.kind === "archipelago" || territory.kind === "island";
  const ref = territory.kind === "archipelago" ? { lat: 32.648, lon: -16.888 } : territory;
  const stations = [...(live?.["ipma-observations"].data ?? [])].map((s) => ({ ...s, d: haversine(ref.lat, ref.lon, s.lat, s.lon) })).sort((a, b) => a.d - b.d);
  const near = stations[0];
  const series = useLoad(near ? `st:${near.id}:${near.observedAt}` : null, () => api<Obs[]>(`/api/stations?id=${near.id}&hours=48`));
  const m = METRICS.find((x) => x.id === metric)!;

  if (!live)
    return (
      <div className="space-y-4 pb-6 pl-10 pr-5">
        {liveError ? <Problem retry={loadLive}>{liveError}</Problem> : <><p className="text-[15px]">Опрашиваем станции и модели</p><div className="dataline" /></>}
      </div>
    );

  const warn = live["ipma-warnings"];
  const sea = [...(live["openmeteo-marine"].data ?? [])].sort((a, b) => haversine(ref.lat, ref.lon, a.lat, a.lon) - haversine(ref.lat, ref.lon, b.lat, b.lon));
  const air = [...(live["openmeteo-air"].data ?? [])].sort((a, b) => haversine(ref.lat, ref.lon, a.lat, a.lon) - haversine(ref.lat, ref.lon, b.lat, b.lon))[0];
  const place = ref.lat > 32.95 && ref.lon > -16.6 ? "Порту-Санту" : "Фуншал";
  const days = (live["ipma-forecast"].data ?? []).filter((f) => f.place === place);
  const quakes = live["ipma-seismic"].data ?? [];
  const flights = live["adsb-flights"].data ?? [];

  return (
    <div className="sheet-scroll min-h-0 flex-1 space-y-5 pb-6 pl-10 pr-5">
      {liveError && <Problem retry={loadLive}>{liveError} Показаны данные, полученные раньше.</Problem>}

      <div>
        {near ? (
          <>
            <div className="flex flex-wrap items-end gap-x-6 gap-y-1">
              <p className="display num text-[60px] text-copper">{near.temperature == null ? "нет" : `${num(near.temperature, 1)}°`}</p>
              <div className="pb-2 text-[15px] leading-relaxed">
                <p className="font-medium">Станция {near.name}</p>
                <p className="text-ash">{wide ? "" : `${dist(near.d)} от места «${territory.name}», `}{hour(near.observedAt)}, {ago(near.observedAt)}</p>
              </div>
            </div>
            <dl className="num mt-3 grid grid-cols-2 gap-x-6 gap-y-1.5 text-[15px]">
              {(
                [
                  ["Ветер", near.windSpeed == null ? "не измеряется" : `${num(near.windSpeed, 1)} м/с ${near.windDir ?? ""}`],
                  ["Осадки за час", near.rain == null ? "нет данных" : `${num(near.rain, 1)} мм`],
                  ["Влажность", near.humidity == null ? "нет данных" : `${num(near.humidity)} %`],
                  ["Давление", near.pressure == null ? "не измеряется" : `${num(near.pressure, 1)} гПа`],
                ] as const
              ).map(([k, v]) => (
                <div key={k}>
                  <dt className="text-[13px] text-ash">{k}</dt>
                  <dd className="font-medium">{v}</dd>
                </div>
              ))}
            </dl>
          </>
        ) : (
          <Problem retry={loadLive}>Измерений сейчас нет. {live["ipma-observations"].error}</Problem>
        )}
        <SourceNote id="ipma-observations" />
      </div>

      {near && (
        <Block title="Последние 48 часов">
          <Choice label="Показатель" value={metric} onChange={setMetric} options={METRICS.map((x) => ({ id: x.id, label: x.label }))} />
          <div className="mt-3">
            {series.loading && <div className="dataline" />}
            {series.error && <Problem retry={series.reload}>{series.error}</Problem>}
            {series.data && (
              <Series
                points={series.data.filter((o) => o[metric] != null).map((o) => ({ x: +new Date(o.observedAt), y: o[metric]! }))}
                unit={m.unit}
                label={series.data.length > 1 ? `${m.label}, с ${stamp(series.data[0].observedAt)} по ${stamp(series.data[series.data.length - 1].observedAt)}` : m.label}
              />
            )}
          </div>
        </Block>
      )}

      <Block title="Предупреждения">
        {warn.data?.length === 0 && <p className="text-[15px]">Для архипелага действующих предупреждений нет.</p>}
        <ul className="space-y-2">
          {warn.data?.map((w, i) => (
            <li key={i} className="border-l-4 pl-3 text-[15px]" style={{ borderColor: LEVEL[w.level]?.[1] }}>
              <p className="font-semibold">{w.type}: {w.area}</p>
              <p className="text-ash">{LEVEL[w.level]?.[0]}, с {stamp(w.start)} до {stamp(w.end)}</p>
              {w.text && <p lang="pt">{w.text}</p>}
            </li>
          ))}
        </ul>
        <SourceNote id="ipma-warnings" />
      </Block>

      <Block title={`Прогноз: ${place}`}>
        {days.length ? (
          <ul className="num text-[15px]">
            {days.map((d) => (
              <li key={d.date} className="grid grid-cols-[52px_84px_1fr_auto] items-baseline gap-2 py-1.5">
                <span className="font-medium">{dayName(d.date)}</span>
                <span>{num(d.tMin)}…{num(d.tMax)} °C</span>
                <span className="text-ash">{d.weather}, ветер {d.windDir}</span>
                <span className="text-ash" title="Вероятность осадков">дождь {num(d.rainProb)} %</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-[15px]">Прогноз недоступен.</p>
        )}
        <SourceNote id="ipma-forecast" />
      </Block>

      <Block title="Океан">
        {sea.length ? (
          <div className="overflow-x-auto">
            <table className="num w-full text-left text-[15px]">
              <thead className="text-[13px] text-ash">
                <tr><th className="py-1 pr-2 font-normal">Акватория</th><th className="pr-2 font-normal">Волна</th><th className="pr-2 font-normal">Период</th><th className="font-normal">Вода</th></tr>
              </thead>
              <tbody>
                {sea.slice(0, all ? 6 : 3).map((s) => (
                  <tr key={s.place}>
                    <td className="py-1.5 pr-2">{s.place}</td>
                    <td className="whitespace-nowrap pr-2">{num(s.waveHeight, 1)} м{s.waveDir != null && ` ${compass(s.waveDir)}`}</td>
                    <td className="whitespace-nowrap pr-2">{num(s.wavePeriod, 1)} с</td>
                    <td className="whitespace-nowrap">{num(s.sst, 1)} °C</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-[15px]">Данные океана недоступны.</p>
        )}
        <SourceNote id="openmeteo-marine" />
        {live["ipma-sea"].data?.[0] && (
          <>
            <p className="num mt-3 text-[15px]">
              Официальный прогноз на {dayName(live["ipma-sea"].data[0].date)}:{" "}
              {live["ipma-sea"].data.filter((s) => s.date === live["ipma-sea"].data![0].date).map((s) => `${s.place} ${num(s.waveMin, 1)}–${num(s.waveMax, 1)} м`).join(", ")}
            </p>
            <SourceNote id="ipma-sea" />
          </>
        )}
      </Block>

      <Block title="Воздух">
        {air ? (
          <p className="num text-[15px]">{air.place}: европейский индекс {num(air.aqi)}, PM10 {num(air.pm10, 1)}, PM2.5 {num(air.pm25, 1)}, пыль {num(air.dust, 1)} мкг/м³</p>
        ) : (
          <p className="text-[15px]">Данные о воздухе недоступны.</p>
        )}
        <SourceNote id="openmeteo-air" />
      </Block>

      <Block title="Землетрясения за 30 дней" aside={<button className="text-[14px] text-copper underline underline-offset-4" onClick={() => void setLayer("quakes", !layers.quakes)}>{layers.quakes ? "Убрать со сцены" : "Показать в сцене"}</button>}>
        {quakes.length ? (
          <ul className="num text-[15px]">
            {quakes.slice(0, all ? 30 : 4).map((q) => (
              <li key={q.time + q.lat}>
                <button onClick={() => { if (!layers.quakes) void setLayer("quakes", true); select({ kind: "point", id: `quake:${q.time}`, name: `Землетрясение ${q.time.slice(0, 10)}`, lat: q.lat, lon: q.lon }); }} className="grid min-h-9 w-full grid-cols-[64px_1fr_auto] items-baseline gap-2 text-left hover:text-copper">
                  <span className="font-medium">{q.magnitude == null ? "M ?" : `M ${num(q.magnitude, 1)}`}</span>
                  <span>{q.region}</span>
                  <span className="text-ash">{stamp(q.time)}</span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-[15px]">{live["ipma-seismic"].data ? "Событий рядом с архипелагом нет." : "Каталог недоступен."}</p>
        )}
        <SourceNote id="ipma-seismic" />
      </Block>

      <Block title="Самолёты рядом">
        <p className="num text-[15px]">
          {live["adsb-flights"].data ? (flights.length ? flights.slice(0, 8).map((f) => `${f.callsign} (${f.type}${f.onGround ? ", на земле" : f.altM != null ? `, ${num(f.altM)} м` : ""})`).join("; ") : "Приёмники сейчас не видят бортов.") : "Данные о полётах недоступны."}
        </p>
        <SourceNote id="adsb-flights" />
      </Block>

      <Block title="Все станции">
        <ul className="num text-[15px]">
          {stations.slice(0, all ? 40 : 5).map((s) => (
            <li key={s.id}>
              <button onClick={() => select({ kind: "feature", id: `ipma:station/${s.id}`, name: `Станция ${s.name}`, lat: s.lat, lon: s.lon })} className="grid min-h-9 w-full grid-cols-[1fr_70px_90px] items-baseline gap-2 text-left hover:text-copper">
                <span>{s.name}</span>
                <span>{s.temperature == null ? "" : `${num(s.temperature, 1)} °C`}</span>
                <span className="text-ash">{s.windSpeed == null ? "" : `${num(s.windSpeed, 1)} м/с ${s.windDir ?? ""}`}</span>
              </button>
            </li>
          ))}
        </ul>
        <div className="mt-2 flex flex-wrap items-center gap-4">
          <Btn onClick={() => setAll(!all)}>{all ? "Показать меньше" : "Показать все данные"}</Btn>
          <Btn tone="text" disabled={chat.busy} onClick={() => { setSection("ai"); void ask("Какая сейчас обстановка здесь и как она менялась за последние сутки?"); }}>Попросить ИИ объяснить обстановку</Btn>
        </div>
      </Block>
    </div>
  );
}
