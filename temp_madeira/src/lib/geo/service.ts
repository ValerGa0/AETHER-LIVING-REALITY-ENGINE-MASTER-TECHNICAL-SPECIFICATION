import { and, asc, desc, eq, gte, ilike, inArray, isNotNull, lte, or, sql, type SQL } from "drizzle-orm";
import type { Position } from "geojson";
import { db } from "@/db";
import { geoFeatures } from "@/db/schema";
import { ensureReady, geoVersion, reportStatus } from "@/lib/connectors/runtime";
import type { AreaStats, Inspection, NearItem, StationReading, Territory } from "@/lib/types";
import { elevationAt, reliefStats, slopeAt } from "./dem";
import { haversine, inGeometry, islandOf, ISLANDS, linesOf, nearestOnGeometry, ringArea } from "./util";

/** Для вершин берём высоту с карты (тег ele), если она указана: модель рельефа сглаживает пики. */
const heightSql = sql<number | null>`coalesce(case when ${geoFeatures.kind} = 'peak' and ${geoFeatures.tags}->>'ele' ~ '^[0-9]+([.][0-9]+)?$' then (${geoFeatures.tags}->>'ele')::float8 end, ${geoFeatures.elevation})`;

const summary = {
  id: geoFeatures.id,
  source: geoFeatures.source,
  kind: geoFeatures.kind,
  subkind: geoFeatures.subkind,
  name: geoFeatures.name,
  island: geoFeatures.island,
  municipality: geoFeatures.municipality,
  parish: geoFeatures.parish,
  lon: geoFeatures.lon,
  lat: geoFeatures.lat,
  elevation: heightSql,
  lengthM: geoFeatures.lengthM,
  areaM2: geoFeatures.areaM2,
};

export async function searchFeatures(f: { q?: string; kinds?: string[]; subkinds?: string[]; scope?: SQL; limit?: number }) {
  await ensureReady();
  const where: (SQL | undefined)[] = [f.scope];
  if (f.kinds?.length) where.push(inArray(geoFeatures.kind, f.kinds));
  if (f.subkinds?.length) where.push(inArray(geoFeatures.subkind, f.subkinds));
  const q = f.q?.trim().replace(/[%_\\]/g, "");
  if (q) {
    // Поиск без учёта диакритики: «Sao Vicente» находит «São Vicente».
    const from = "áàâãäéêèíìóòôõúùüçñ";
    const to = "aaaaaeeeiioooouuucn";
    const plain = q.toLowerCase().replace(/./g, (c) => (from.includes(c) ? to[from.indexOf(c)] : c));
    where.push(or(ilike(geoFeatures.name, `%${q}%`), sql`translate(lower(${geoFeatures.name}), ${from}, ${to}) like ${"%" + plain + "%"}`));
  }
  const rank = sql`case when ${geoFeatures.subkind} in ('city', 'town') then 0 else 9 end, case ${geoFeatures.kind} when 'municipality' then 0 when 'place' then 1 when 'peak' then 2 when 'parish' then 3 when 'airport' then 4 when 'port' then 4 when 'water' then 5 when 'viewpoint' then 6 else 8 end`;
  const sub = sql`case ${geoFeatures.subkind} when 'city' then 0 when 'island' then 0 when 'town' then 1 when 'village' then 2 when 'suburb' then 3 else 5 end`;
  return db
    .select(summary)
    .from(geoFeatures)
    .where(and(...where, q ? isNotNull(geoFeatures.name) : undefined))
    .orderBy(q ? sql`length(${geoFeatures.name}) > ${q.length + 1}` : sql`1`, rank, sub, desc(heightSql), asc(geoFeatures.name))
    .limit(Math.min(f.limit ?? 100, 2000));
}

export async function getFeature(id: string) {
  await ensureReady();
  const [row] = await db.select().from(geoFeatures).where(eq(geoFeatures.id, id));
  return row ?? null;
}

const layerCache = new Map<string, { version: number; body: string }>();
export const LAYERS: Record<string, string[]> = {
  roads: ["road", "aerialway"],
  streams: ["stream", "water"],
  levadas: ["levada"],
  admin: ["parish"],
  municipalities: ["municipality"],
  coast: ["coastline"],
  protected: ["protected"],
  points: ["place", "peak", "viewpoint", "airport", "port", "lighthouse", "hospital", "power"],
};

/** Компактная геометрия слоя для сцены: [id, name, subkind, линии]. */
export async function layer(name: string) {
  await ensureReady();
  const hit = layerCache.get(name);
  if (hit?.version === geoVersion()) return hit.body;
  const version = geoVersion();
  const rows = await db.select().from(geoFeatures).where(inArray(geoFeatures.kind, LAYERS[name]));
  const body = JSON.stringify(
    name === "points"
      ? rows.map((r) => ({ i: r.id, k: r.kind, s: r.subkind, n: r.name, x: r.lon, y: r.lat, h: r.elevation, e: Number(r.tags.ele) || null }))
      : rows.map((r) => ({ i: r.id, k: r.kind, s: r.subkind, n: r.name, l: linesOf(r.geometry).map((l) => l.map(([x, y]) => [+x.toFixed(5), +y.toFixed(5)])) })),
  );
  layerCache.set(name, { version, body });
  return body;
}

async function nearest(lat: number, lon: number, where: SQL, radii = [0.012, 0.05, 0.2]): Promise<NearItem | undefined> {
  for (const r of radii) {
    const rows = await db
      .select()
      .from(geoFeatures)
      .where(and(where, lte(geoFeatures.minLon, lon + r), gte(geoFeatures.maxLon, lon - r), lte(geoFeatures.minLat, lat + r), gte(geoFeatures.maxLat, lat - r)));
    let best: NearItem | undefined;
    for (const f of rows) {
      const p = nearestOnGeometry(lat, lon, f.geometry);
      if (!best || p.d < best.distanceM)
        best = { id: f.id, name: f.name, kind: f.kind, subkind: f.subkind, distanceM: p.d, lat: p.lat, lon: p.lon, elevation: (f.kind === "peak" && parseFloat(f.tags.ele)) || f.elevation };
    }
    if (best && best.distanceM <= r * 93000) return best;
  }
}

const named = isNotNull(geoFeatures.name);
const kind = (k: string) => eq(geoFeatures.kind, k);

/** Официальный класс землепользования COSRAM 2018 в точке. */
async function landCover(lat: number, lon: number) {
  let result: Inspection["landCover"] = null;
  await reportStatus("irig-landcover", async () => {
    const d = 0.0005;
    const q = new URLSearchParams({
      SERVICE: "WMS", VERSION: "1.1.1", REQUEST: "GetFeatureInfo", STYLES: "", SRS: "EPSG:4326",
      BBOX: `${lon - d},${lat - d},${lon + d},${lat + d}`, WIDTH: "101", HEIGHT: "101", X: "50", Y: "50",
      LAYERS: "LC.LandCoverSurfaces", QUERY_LAYERS: "LC.LandCoverSurfaces", INFO_FORMAT: "application/json", FEATURE_COUNT: "1",
    });
    const res = await fetch(`https://geoservices.madeira.gov.pt/geoserver/LC_COSRAM_2018/wms?${q}`, { signal: AbortSignal.timeout(7000), cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = (await res.json()) as { features: { properties: { n4: string; nivel4descricao: string } }[] };
    const p = json.features[0]?.properties;
    if (p) result = { label: p.nivel4descricao, code: p.n4 };
    return {};
  });
  return result;
}

const message = (e: unknown) => (e instanceof Error ? e.message : String(e));

export async function inspect(lat: number, lon: number, stations: StationReading[] | null, disabled: Set<string>): Promise<Inspection> {
  await ensureReady();
  const off = "Источник отключён в вашем рабочем пространстве";
  const admin = db
    .select()
    .from(geoFeatures)
    .where(and(kind("parish"), lte(geoFeatures.minLon, lon), gte(geoFeatures.maxLon, lon), lte(geoFeatures.minLat, lat), gte(geoFeatures.maxLat, lat)));
  const geo = !disabled.has("osm-geodata");
  const near = (w: SQL, r?: number[]) => (geo ? nearest(lat, lon, w, r) : Promise.resolve(undefined));
  const [parishes, dem, cover, settlement, peak, road, stream, levada, coastline, viewpoint] = await Promise.all([
    disabled.has("irig-admin") ? Promise.resolve([]) : admin,
    disabled.has("terrain") ? Promise.resolve({ error: off }) : Promise.all([elevationAt(lat, lon), slopeAt(lat, lon)]).then(([h, s]) => ({ h, ...s }), (e) => ({ error: message(e) })),
    disabled.has("irig-landcover") ? Promise.resolve({ error: off }) : landCover(lat, lon).then((v) => ({ v }), (e) => ({ error: message(e) })),
    near(and(kind("place"), named, inArray(geoFeatures.subkind, ["city", "town", "village", "hamlet", "suburb"]))!),
    near(and(kind("peak"), named)!),
    near(kind("road")),
    near(and(kind("stream"), named)!),
    near(kind("levada")),
    near(kind("coastline"), [0.03, 0.2]),
    near(and(kind("viewpoint"), named)!),
  ]);
  const parish = parishes.find((p) => inGeometry(lon, lat, p.geometry));
  const station = stations
    ?.map((s) => ({ s, d: haversine(lat, lon, s.lat, s.lon) }))
    .sort((a, b) => a.d - b.d)[0];
  const h = "h" in dem ? dem.h : null;
  return {
    lat,
    lon,
    onLand: parish ? true : (h ?? 0) > 0.5,
    elevation: h,
    elevationError: "error" in dem ? dem.error : null,
    slopeDeg: "h" in dem ? dem.slopeDeg : null,
    aspect: "h" in dem ? dem.aspect : null,
    island: islandOf(lat, lon),
    municipality: parish?.municipality ?? null,
    parish: parish?.name ?? null,
    landCover: "v" in cover ? cover.v : null,
    landCoverError: "error" in cover ? cover.error : null,
    nearest: {
      settlement, peak, road, stream, levada, coastline, viewpoint,
      station: station && { id: `ipma:station/${station.s.id}`, name: station.s.name, kind: "station", subkind: null, distanceM: station.d, lat: station.s.lat, lon: station.s.lon, elevation: null },
    },
  };
}

export const POINT_RADIUS_KM = 3;

/** SQL-условие «внутри территории» для любого вида выбора. */
export async function scopeOf(t: Territory): Promise<{ where: SQL | undefined; label: string; admin: SQL | undefined }> {
  if (t.kind === "archipelago") return { where: undefined, label: "Весь архипелаг", admin: kind("parish") };
  if (t.kind === "island") return { where: eq(geoFeatures.island, t.id), label: `Остров ${t.name}`, admin: kind("parish") };
  if (t.kind === "municipality") return { where: eq(geoFeatures.municipality, t.name), label: `Муниципалитет ${t.name}`, admin: and(kind("municipality"), eq(geoFeatures.name, t.name)) };
  if (t.kind === "parish") {
    const [p] = await db.select(summary).from(geoFeatures).where(eq(geoFeatures.id, t.id));
    const same = and(eq(geoFeatures.parish, p?.name ?? t.name), p?.municipality ? eq(geoFeatures.municipality, p.municipality) : undefined);
    return { where: same, label: `Приход ${t.name}`, admin: eq(geoFeatures.id, t.id) };
  }
  const dLat = POINT_RADIUS_KM / 111.32;
  const dLon = dLat / Math.cos((t.lat * Math.PI) / 180);
  return {
    where: sql`power((${geoFeatures.lat} - ${t.lat}::float8) / ${dLat}::float8, 2) + power((${geoFeatures.lon} - ${t.lon}::float8) / ${dLon}::float8, 2) <= 1`,
    label: `${POINT_RADIUS_KM} км вокруг: ${t.name}`,
    admin: undefined,
  };
}

function circle(lat: number, lon: number, km: number): Position[][] {
  const dLat = km / 111.32;
  const dLon = dLat / Math.cos((lat * Math.PI) / 180);
  const ring = Array.from({ length: 49 }, (_, i) => [lon + dLon * Math.cos((i * Math.PI) / 24), lat + dLat * Math.sin((i * Math.PI) / 24)]);
  return [ring];
}

const statsCache = new Map<string, { version: number; job: Promise<AreaStats> }>();

export async function areaStats(t: Territory, disabled: Set<string>): Promise<AreaStats> {
  await ensureReady();
  const key = [t.kind, t.id, t.lat.toFixed(4), t.lon.toFixed(4), disabled.has("terrain"), disabled.has("osm-geodata")].join("|");
  const hit = statsCache.get(key);
  if (hit?.version === geoVersion()) return hit.job;
  const job = computeStats(t, disabled);
  statsCache.set(key, { version: geoVersion(), job });
  if (statsCache.size > 200) statsCache.delete(statsCache.keys().next().value!);
  // Неполный результат не кэшируем, чтобы после восстановления источника он пересчитался.
  job.then((s) => s.reliefError && statsCache.delete(key), () => statsCache.delete(key));
  return job;
}

async function computeStats(t: Territory, disabled: Set<string>): Promise<AreaStats> {
  const scope = await scopeOf(t);
  const geo = !disabled.has("osm-geodata");
  const notAdmin = sql`${geoFeatures.kind} not in ('parish','municipality','coastline','channel')`;
  const [counts, peaks, areas] = await Promise.all([
    geo
      ? db
          .select({ kind: geoFeatures.kind, count: sql<number>`count(*)::int`, len: sql<number | null>`sum(${geoFeatures.lengthM})` })
          .from(geoFeatures)
          .where(and(scope.where, notAdmin))
          .groupBy(geoFeatures.kind)
          .orderBy(desc(sql`count(*)`))
      : [],
    geo
      ? db
          .select({ id: geoFeatures.id, name: geoFeatures.name, lat: geoFeatures.lat, lon: geoFeatures.lon, elevation: heightSql })
          .from(geoFeatures)
          .where(and(scope.where, kind("peak"), named))
          .orderBy(sql`${heightSql} desc nulls last`)
          .limit(8)
      : [],
    scope.admin ? db.select({ geometry: geoFeatures.geometry, areaM2: geoFeatures.areaM2 }).from(geoFeatures).where(scope.admin) : [],
  ]);
  let polys: Position[][][] = scope.admin ? areas.flatMap((a) => (a.geometry.type === "MultiPolygon" ? a.geometry.coordinates : [])) : [circle(t.lat, t.lon, POINT_RADIUS_KM)];
  let areaKm2 = areas.length ? areas.reduce((s, a) => s + (a.areaM2 ?? 0), 0) / 1e6 : null;
  if (t.kind === "island") {
    // Дезерташ и Селваженш входят в приходы других островов, поэтому отбираем части по положению.
    polys = polys.filter((p) => islandOf(p[0][0][1], p[0][0][0]) === t.id);
    areaKm2 = polys.reduce((s, p) => s + ringArea(p[0]), 0) / 1e6;
  }
  let relief: AreaStats["relief"] = null;
  let reliefError: string | null = null;
  if (disabled.has("terrain")) reliefError = "Источник рельефа отключён";
  else
    try {
      relief = polys.length ? await reliefStats(polys) : null;
      if (!relief) reliefError = "Внутри территории нет данных суши";
    } catch (e) {
      reliefError = message(e);
    }
  return {
    scope: scope.label,
    areaKm2,
    relief,
    reliefError,
    counts: counts.map((c) => ({ kind: c.kind, count: c.count, lengthKm: c.len != null && ["road", "stream", "levada", "aerialway"].includes(c.kind) ? c.len / 1000 : null })),
    peaks: peaks.map((p) => ({ id: p.id, name: p.name!, lat: p.lat, lon: p.lon, elevation: p.elevation ?? 0 })),
  };
}

export function islandTerritory(id: keyof typeof ISLANDS): Territory {
  return { kind: "island", id, ...ISLANDS[id] };
}
