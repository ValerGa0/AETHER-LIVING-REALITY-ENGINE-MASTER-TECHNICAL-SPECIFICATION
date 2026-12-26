import { sql } from "drizzle-orm";
import { db } from "@/db";
import { changeEvents, observations } from "@/db/schema";
import type { AirPoint, Flight, ForecastDay, LiveId, LivePayloads, MarinePoint, OsmChangeset, Quake, SeaDay, StationReading, Warning } from "@/lib/types";

export interface FetchResult<T> {
  data: T;
  dataTime: Date | null;
  records: number;
}
type Fetcher<K extends LiveId> = () => Promise<FetchResult<LivePayloads[K]>>;

const IPMA = "https://api.ipma.pt/open-data";
const UA = { "user-agent": "MadeiraAI-DigitalTwin/1.0" };

export async function getJson<T>(url: string, timeout = 20000): Promise<T> {
  const res = await fetch(url, { headers: UA, signal: AbortSignal.timeout(timeout), cache: "no-store" });
  if (!res.ok) throw new Error(`HTTP ${res.status} от ${new URL(url).host}`);
  return (await res.json()) as T;
}

const utc = (s: string) => new Date(/Z|[+-]\d\d:?\d\d$/.test(s) ? s : s + "Z");
const val = (v: number | null | undefined) => (v == null || v <= -98 ? null : v);
const max = (dates: Date[]) => (dates.length ? new Date(Math.max(...dates.map(Number))) : null);
const DIRS = [null, "С", "СВ", "В", "ЮВ", "Ю", "ЮЗ", "З", "СЗ", "С"];
const LATIN: Record<string, string> = { N: "С", NE: "СВ", E: "В", SE: "ЮВ", S: "Ю", SW: "ЮЗ", W: "З", NW: "СЗ" };

type Event = typeof changeEvents.$inferInsert;
const record = async (events: Event[]) => {
  if (events.length) await db.insert(changeEvents).values(events).onConflictDoNothing();
};

type RawObs = Record<string, Record<string, Record<string, number> | null>>;
type RawStation = { geometry: { coordinates: [number, number] }; properties: { idEstacao: number; localEstacao: string } };

const ipmaObservations: Fetcher<"ipma-observations"> = async () => {
  const [obs, stations] = await Promise.all([
    getJson<RawObs>(`${IPMA}/observation/meteorology/stations/observations.json`, 30000),
    getJson<RawStation[]>(`${IPMA}/observation/meteorology/stations/stations.json`),
  ]);
  const mine = stations.filter(({ geometry: { coordinates: c } }) => c[1] < 33.4 && c[1] > 29.9 && c[0] < -15.5 && c[0] > -17.6);
  const latest = new Map<string, StationReading>();
  const rows: (typeof observations.$inferInsert)[] = [];
  for (const time of Object.keys(obs).sort()) {
    for (const st of mine) {
      const id = String(st.properties.idEstacao);
      const o = obs[time][id];
      if (!o) continue;
      const r = {
        temperature: val(o.temperatura),
        humidity: val(o.humidade),
        pressure: val(o.pressao),
        windSpeed: val(o.intensidadeVento),
        windDir: val(o.intensidadeVento) == null ? null : (DIRS[o.idDireccVento] ?? null),
        rain: val(o.precAcumulada),
        radiation: val(o.radiacao),
      };
      if (Object.values(r).every((v) => v == null)) continue;
      const at = utc(time);
      rows.push({ stationId: id, observedAt: at, ...r });
      latest.set(id, {
        id,
        name: st.properties.localEstacao.replace(/^Madeira, /, ""),
        lat: st.geometry.coordinates[1],
        lon: st.geometry.coordinates[0],
        observedAt: at.toISOString(),
        ...r,
      });
    }
  }
  if (!rows.length) throw new Error("IPMA не вернул наблюдений по станциям архипелага");
  await db
    .insert(observations)
    .values(rows)
    .onConflictDoUpdate({
      target: [observations.stationId, observations.observedAt],
      set: Object.fromEntries(
        (["temperature", "humidity", "pressure", "rain", "radiation"] as const)
          .map((k) => [k, sql.raw(`excluded."${k}"`)] as [string, ReturnType<typeof sql.raw>])
          .concat([
            ["windSpeed", sql.raw(`excluded."wind_speed"`)],
            ["windDir", sql.raw(`excluded."wind_dir"`)],
          ]),
      ),
    });

  // Резкие изменения между соседними часами одной станции.
  const events: Event[] = [];
  for (const st of latest.values()) {
    const series = rows.filter((r) => r.stationId === st.id);
    for (let i = 1; i < series.length; i++) {
      const a = series[i - 1];
      const b = series[i];
      if (+b.observedAt - +a.observedAt !== 3600000) continue;
      const add = (key: string, title: string, detail: string) =>
        events.push({
          dedupeKey: `obs:${key}:${st.id}:${b.observedAt.toISOString()}`,
          sourceId: "ipma-observations",
          kind: "weather-shift",
          title: `${title}: ${st.name}`,
          detail,
          entityId: `ipma:station/${st.id}`,
          lat: st.lat,
          lon: st.lon,
          occurredAt: b.observedAt,
        });
      if (a.temperature != null && b.temperature != null && Math.abs(b.temperature - a.temperature) >= 4)
        add("t", "Резкая смена температуры", `С ${a.temperature} до ${b.temperature} °C за час.`);
      if (a.windSpeed != null && b.windSpeed != null && b.windSpeed - a.windSpeed >= 5)
        add("w", "Усиление ветра", `С ${a.windSpeed} до ${b.windSpeed} м/с за час.`);
      if (b.rain != null && b.rain >= 5) add("r", "Сильный дождь", `${b.rain} мм за час.`);
    }
  }
  await record(events);
  const data = [...latest.values()].sort((a, b) => a.name.localeCompare(b.name));
  return { data, dataTime: max(data.map((d) => new Date(d.observedAt))), records: rows.length };
};

export const WARNING_AREAS: Record<string, string> = {
  MCN: "Северное побережье Мадейры",
  MCS: "Южное побережье Мадейры",
  MRM: "Горные районы Мадейры",
  MPS: "Порту-Санту",
};
const WARNING_TYPES: Record<string, string> = {
  "Agitação Marítima": "Волнение на море",
  Nevoeiro: "Туман",
  "Tempo Quente": "Жара",
  "Tempo Frio": "Холод",
  Precipitação: "Осадки",
  Neve: "Снег",
  Trovoada: "Гроза",
  Vento: "Ветер",
};
const LEVEL_RU: Record<string, string> = { yellow: "жёлтый", orange: "оранжевый", red: "красный" };

const ipmaWarnings: Fetcher<"ipma-warnings"> = async () => {
  const raw = await getJson<{ text: string; awarenessTypeName: string; idAreaAviso: string; startTime: string; endTime: string; awarenessLevelID: string }[]>(
    `${IPMA}/forecast/warnings/warnings_www.json`,
  );
  const mine = raw.filter((w) => w.idAreaAviso in WARNING_AREAS);
  if (!mine.length) throw new Error("В ответе IPMA нет зон архипелага");
  const data: Warning[] = mine
    .filter((w) => w.awarenessLevelID !== "green")
    .map((w) => ({
      area: WARNING_AREAS[w.idAreaAviso],
      areaId: w.idAreaAviso,
      type: WARNING_TYPES[w.awarenessTypeName] ?? w.awarenessTypeName,
      level: w.awarenessLevelID as Warning["level"],
      start: utc(w.startTime).toISOString(),
      end: utc(w.endTime).toISOString(),
      text: w.text,
    }));
  await record(
    data.map((w) => ({
      dedupeKey: `warn:${w.areaId}:${w.type}:${w.level}:${w.start}`,
      sourceId: "ipma-warnings",
      kind: "warning",
      title: `Предупреждение (${LEVEL_RU[w.level] ?? w.level}): ${w.type}, ${w.area}`,
      detail: w.text || null,
      occurredAt: new Date(w.start),
    })),
  );
  return { data, dataTime: null, records: mine.length };
};

const WEATHER: Record<number, string> = {
  1: "ясно", 2: "малооблачно", 3: "переменная облачность", 4: "облачно", 5: "облачно, высокие облака",
  6: "ливни", 7: "слабые ливни", 8: "сильные ливни", 9: "дождь", 10: "слабый дождь", 11: "сильный дождь",
  12: "временами дождь", 13: "временами слабый дождь", 14: "временами сильный дождь", 15: "морось", 16: "дымка",
  17: "туман", 18: "снег", 19: "гроза", 20: "ливни и гроза", 21: "град", 22: "заморозки", 23: "дождь и гроза",
  24: "конвективная облачность", 25: "периоды облачности", 26: "туман", 27: "облачно", 28: "снегопад", 29: "дождь со снегом", 30: "дождь со снегом",
};

const ipmaForecast: Fetcher<"ipma-forecast"> = async () => {
  type Raw = { dataUpdate: string; data: { precipitaProb: string; tMin: string; tMax: string; predWindDir: string; idWeatherType: number; classWindSpeed: number; forecastDate: string }[] };
  const places: [string, number][] = [["Фуншал", 2310300], ["Порту-Санту", 2320100]];
  const res = await Promise.all(places.map(([, id]) => getJson<Raw>(`${IPMA}/forecast/meteorology/cities/daily/${id}.json`)));
  const data: ForecastDay[] = res.flatMap((r, i) =>
    r.data.map((d) => ({
      place: places[i][0],
      date: d.forecastDate,
      tMin: +d.tMin,
      tMax: +d.tMax,
      rainProb: +d.precipitaProb,
      windDir: LATIN[d.predWindDir] ?? d.predWindDir,
      windClass: d.classWindSpeed,
      weather: WEATHER[d.idWeatherType] ?? `код ${d.idWeatherType}`,
    })),
  );
  return { data, dataTime: max(res.map((r) => utc(r.dataUpdate))), records: data.length };
};

const ipmaSea: Fetcher<"ipma-sea"> = async () => {
  type Raw = { forecastDate: string; dataUpdate: string; data: { globalIdLocal: number; waveHighMin: string; waveHighMax: string; wavePeriodMax: string; predWaveDir: string; sstMax: string; latitude: string; longitude: string }[] };
  const res = await Promise.all([0, 1, 2].map((d) => getJson<Raw>(`${IPMA}/forecast/oceanography/daily/hp-daily-sea-forecast-day${d}.json`)));
  const names: Record<number, string> = { 2310326: "Мадейра", 2320126: "Порту-Санту" };
  const data: SeaDay[] = res.flatMap((r) =>
    r.data
      .filter((d) => +d.latitude < 34)
      .map((d) => ({
        place: names[d.globalIdLocal] ?? String(d.globalIdLocal),
        lat: +d.latitude,
        lon: +d.longitude,
        date: r.forecastDate,
        waveMin: +d.waveHighMin,
        waveMax: +d.waveHighMax,
        periodMax: +d.wavePeriodMax,
        dir: LATIN[d.predWaveDir] ?? d.predWaveDir,
        sst: +d.sstMax,
      })),
  );
  return { data, dataTime: max(res.map((r) => utc(r.dataUpdate))), records: data.length };
};

const ipmaSeismic: Fetcher<"ipma-seismic"> = async () => {
  type Raw = { updateDate: string; data: { time: string; lat: string; lon: string; depth: number; magnitud: string; magType: string; obsRegion: string; sensed: boolean | null }[] };
  const raw = await getJson<Raw>(`${IPMA}/observation/seismic/7.json`);
  const data: Quake[] = raw.data
    .filter((q) => +q.lat > 29 && +q.lat < 34.5 && +q.lon > -20.5 && +q.lon < -14)
    .map((q) => ({
      time: utc(q.time).toISOString(),
      lat: +q.lat,
      lon: +q.lon,
      depthKm: q.depth,
      magnitude: val(+q.magnitud),
      magType: q.magType,
      region: q.obsRegion.trim(),
      felt: !!q.sensed,
    }))
    .sort((a, b) => b.time.localeCompare(a.time));
  await record(
    data.map((q) => ({
      dedupeKey: `quake:${q.time}:${q.lat}:${q.lon}`,
      sourceId: "ipma-seismic",
      kind: "earthquake",
      title: `Землетрясение ${q.magnitude == null ? "без оценки магнитуды" : `M${q.magnitude}`}: ${q.region}`,
      detail: `Глубина ${q.depthKm} км.${q.felt ? " Ощущалось людьми." : ""}`,
      lat: q.lat,
      lon: q.lon,
      occurredAt: new Date(q.time),
    })),
  );
  return { data, dataTime: utc(raw.updateDate), records: data.length };
};

type OpenMeteo = { latitude: number; longitude: number; current: Record<string, number | null> & { time: string } };
const POINTS: [string, number, number][] = [
  ["Южный берег, Фуншал", 32.6, -16.9],
  ["Северный берег, Сан-Висенте", 32.87, -17.05],
  ["Запад, Понта-ду-Паргу", 32.8, -17.32],
  ["Порту-Санту", 33.03, -16.33],
  ["Дезерташ", 32.5, -16.45],
  ["Селваженш", 30.12, -15.85],
];

const marine: Fetcher<"openmeteo-marine"> = async () => {
  const raw = await getJson<OpenMeteo[]>(
    `https://marine-api.open-meteo.com/v1/marine?latitude=${POINTS.map((p) => p[1])}&longitude=${POINTS.map((p) => p[2])}&current=wave_height,wave_direction,wave_period,sea_surface_temperature,ocean_current_velocity,ocean_current_direction`,
  );
  const data: MarinePoint[] = raw.map((r, i) => ({
    place: POINTS[i][0],
    lat: POINTS[i][1],
    lon: POINTS[i][2],
    time: utc(r.current.time).toISOString(),
    waveHeight: r.current.wave_height,
    waveDir: r.current.wave_direction,
    wavePeriod: r.current.wave_period,
    sst: r.current.sea_surface_temperature,
    currentKmh: r.current.ocean_current_velocity,
    currentDir: r.current.ocean_current_direction,
  }));
  return { data, dataTime: utc(raw[0].current.time), records: data.length };
};

const air: Fetcher<"openmeteo-air"> = async () => {
  const pts: [string, number, number][] = [["Фуншал", 32.65, -16.91], ["Сан-Висенте", 32.8, -17.04], ["Порту-Санту", 33.06, -16.34]];
  const raw = await getJson<OpenMeteo[]>(
    `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${pts.map((p) => p[1])}&longitude=${pts.map((p) => p[2])}&current=european_aqi,pm10,pm2_5,dust,ozone`,
  );
  const data: AirPoint[] = raw.map((r, i) => ({
    place: pts[i][0],
    lat: pts[i][1],
    lon: pts[i][2],
    time: utc(r.current.time).toISOString(),
    aqi: r.current.european_aqi,
    pm10: r.current.pm10,
    pm25: r.current.pm2_5,
    dust: r.current.dust,
    ozone: r.current.ozone,
  }));
  return { data, dataTime: utc(raw[0].current.time), records: data.length };
};

const flights: Fetcher<"adsb-flights"> = async () => {
  type Raw = { now?: number; ac: { hex: string; flight?: string; t?: string; lat?: number; lon?: number; alt_baro?: number | "ground"; gs?: number; track?: number }[] };
  const raw = await getJson<Raw>("https://api.adsb.lol/v2/lat/32.7/lon/-16.9/dist/160", 12000);
  const data: Flight[] = raw.ac
    .filter((a) => a.lat != null && a.lon != null)
    .map((a) => ({
      hex: a.hex,
      callsign: a.flight?.trim() || a.hex,
      type: a.t ?? "тип неизвестен",
      lat: a.lat!,
      lon: a.lon!,
      altM: typeof a.alt_baro === "number" ? Math.round(a.alt_baro * 0.3048) : null,
      speedKmh: a.gs == null ? null : Math.round(a.gs * 1.852),
      track: a.track ?? null,
      onGround: a.alt_baro === "ground",
    }));
  return { data, dataTime: raw.now ? new Date(raw.now) : new Date(), records: data.length };
};

const changesets: Fetcher<"osm-changesets"> = async () => {
  type Raw = { changesets: { id: number; created_at: string; closed_at?: string; user?: string; changes_count: number; min_lat?: number; min_lon?: number; max_lat?: number; max_lon?: number; tags?: { comment?: string } }[] };
  const raw = await getJson<Raw>("https://api.openstreetmap.org/api/0.6/changesets.json?bbox=-17.35,32.35,-16.2,33.2&limit=100");
  const data: OsmChangeset[] = raw.changesets
    // Глобальные правки, лишь задевающие рамку Мадейры, к территории не относятся.
    .filter((c) => c.min_lat != null && c.max_lat! - c.min_lat < 0.9 && c.max_lon! - c.min_lon! < 1.3)
    .map((c) => ({
      id: c.id,
      at: c.closed_at ?? c.created_at,
      user: c.user ?? "аноним",
      comment: c.tags?.comment ?? "",
      changes: c.changes_count,
      lat: (c.min_lat! + c.max_lat!) / 2,
      lon: (c.min_lon! + c.max_lon!) / 2,
    }));
  await record(
    data
      .filter((c) => c.changes > 0)
      .map((c) => ({
        dedupeKey: `osm-cs:${c.id}`,
        sourceId: "osm-changesets",
        kind: "map-edit",
        title: `Правка карты: ${c.comment || "без описания"}`,
        detail: `Участник ${c.user}, изменено объектов: ${c.changes}.`,
        lat: c.lat,
        lon: c.lon,
        url: `https://www.openstreetmap.org/changeset/${c.id}`,
        occurredAt: new Date(c.at),
      })),
  );
  return { data, dataTime: max(data.map((c) => new Date(c.at))), records: data.length };
};

export const LIVE: { [K in LiveId]: Fetcher<K> } = {
  "ipma-observations": ipmaObservations,
  "ipma-warnings": ipmaWarnings,
  "ipma-forecast": ipmaForecast,
  "ipma-sea": ipmaSea,
  "ipma-seismic": ipmaSeismic,
  "openmeteo-marine": marine,
  "openmeteo-air": air,
  "adsb-flights": flights,
  "osm-changesets": changesets,
};
