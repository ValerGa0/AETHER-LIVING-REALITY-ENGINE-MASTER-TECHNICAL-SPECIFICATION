import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { gunzipSync } from "node:zlib";
import { and, eq, inArray, sql } from "drizzle-orm";
import type { Geometry, Position } from "geojson";
import { db } from "@/db";
import { changeEvents, geoFeatures } from "@/db/schema";
import { elevationAt } from "./dem";
import { bboxOf, inGeometry, islandOf, KIND_LABEL, lineLength, linesOf, ringArea, simplify } from "./util";

export type FeatureRow = typeof geoFeatures.$inferInsert;

const OVERPASS = ["https://overpass-api.de/api/interpreter", "https://overpass.private.coffee/api/interpreter"];
const QUERY = `[out:json][timeout:120][bbox:29.9,-17.4,33.2,-15.7];(
node[place];way[place~"^(island|islet)$"];relation[place~"^(island|islet)$"];
node[natural=peak];
way[highway~"^(trunk|primary|secondary|tertiary)$"];
way[waterway~"^(river|stream|canal|ditch|drain)$"];
nwr[natural=water];way[natural=coastline];nwr[natural=beach];
nwr[aeroway~"^(aerodrome|helipad)$"];nwr[amenity~"^(ferry_terminal|hospital)$"];
nwr[harbour];nwr[leisure~"^(marina|nature_reserve)$"];nwr[boundary=protected_area];
node[tourism=viewpoint];nwr[man_made=lighthouse];nwr[power=plant];way[aerialway~"^(cable_car|gondola)$"];
);out geom;`;

interface OsmElement {
  type: "node" | "way" | "relation";
  id: number;
  lat?: number;
  lon?: number;
  geometry?: { lat: number; lon: number }[];
  members?: { type: string; role: string; geometry?: { lat: number; lon: number }[] }[];
  tags?: Record<string, string>;
}

function classify(t: Record<string, string>): [string, string | null] | null {
  if (t.aeroway === "aerodrome" || t.aeroway === "helipad") return ["airport", t.aeroway];
  if (t.leisure === "marina") return ["port", "marina"];
  if (t.amenity === "ferry_terminal") return ["port", "ferry_terminal"];
  if (t.amenity === "hospital") return ["hospital", null];
  if (t.man_made === "lighthouse") return ["lighthouse", null];
  if (t.boundary === "protected_area" || t.leisure === "nature_reserve") return ["protected", null];
  if (t.place && /^(city|town|village|hamlet|suburb|neighbourhood|locality|island|islet)$/.test(t.place)) return ["place", t.place];
  if (t.natural === "peak") return ["peak", null];
  if (/^(trunk|primary|secondary|tertiary)$/.test(t.highway ?? "")) return ["road", t.highway];
  if (t.waterway === "river" || t.waterway === "stream") return ["stream", t.waterway];
  if (/^(canal|ditch|drain)$/.test(t.waterway ?? "")) return [/levada/i.test(t.name ?? "") ? "levada" : "channel", t.waterway];
  if (t.natural === "water") return ["water", t.water ?? null];
  if (t.natural === "beach") return ["beach", t.surface ?? null];
  if (t.tourism === "viewpoint") return ["viewpoint", null];
  if (t.power === "plant") return ["power", t["plant:source"] ?? null];
  if (t.aerialway) return ["aerialway", t.aerialway];
  if (t.harbour) return ["port", "harbour"];
  if (t.natural === "coastline") return ["coastline", null];
  return null;
}

/** Собирает кольца полигона из отдельных линий-участников отношения OSM. */
function stitch(parts: Position[][]): Position[][] {
  const pool = parts.map((p) => [...p]);
  const rings: Position[][] = [];
  const same = (a: Position, b: Position) => a[0] === b[0] && a[1] === b[1];
  while (pool.length) {
    const ring = pool.pop()!;
    for (let moved = true; moved && !same(ring[0], ring[ring.length - 1]); ) {
      moved = false;
      for (let i = 0; i < pool.length; i++) {
        const p = pool[i];
        const end = ring[ring.length - 1];
        if (same(p[0], end)) ring.push(...p.slice(1));
        else if (same(p[p.length - 1], end)) ring.push(...p.reverse().slice(1));
        else continue;
        pool.splice(i, 1);
        moved = true;
        break;
      }
    }
    rings.push(ring);
  }
  return rings;
}

function geometryOf(e: OsmElement, kind: string): Geometry | null {
  if (e.type === "node") return { type: "Point", coordinates: [e.lon!, e.lat!] };
  const toLine = (g: { lat: number; lon: number }[]): Position[] => g.filter(Boolean).map((p) => [p.lon, p.lat]);
  if (e.type === "way") {
    const line = simplify(toLine(e.geometry ?? []));
    if (line.length < 2) return null;
    const closed = line[0][0] === line[line.length - 1][0] && line[0][1] === line[line.length - 1][1];
    const isLine = ["road", "stream", "levada", "channel", "coastline", "aerialway"].includes(kind);
    return closed && !isLine && line.length > 3 ? { type: "Polygon", coordinates: [line] } : { type: "LineString", coordinates: line };
  }
  const parts = (e.members ?? []).filter((m) => m.geometry && m.role !== "inner").map((m) => toLine(m.geometry!)).filter((l) => l.length > 1);
  if (!parts.length) return null;
  const rings = stitch(parts).map((r) => simplify(r, 0.00005));
  const closed = rings.filter((r) => r.length > 3 && r[0][0] === r[r.length - 1][0] && r[0][1] === r[r.length - 1][1]);
  return closed.length
    ? { type: "MultiPolygon", coordinates: closed.map((r) => [r]) }
    : { type: "MultiLineString", coordinates: rings };
}

function buildRow(id: string, source: string, kind: string, subkind: string | null, name: string | null, geometry: Geometry, tags: Record<string, string>): FeatureRow {
  const box = bboxOf(geometry);
  const lines = linesOf(geometry);
  const isPoint = geometry.type === "Point";
  const isArea = geometry.type === "Polygon" || geometry.type === "MultiPolygon";
  let lon = (box.minLon + box.maxLon) / 2;
  let lat = (box.minLat + box.maxLat) / 2;
  if (geometry.type === "MultiPolygon") {
    // Центр по крупнейшей части: Фуншал официально включает далёкие Селваженш.
    const weight = (p: Position[][]) => ringArea(p[0]) * (/selvagens|desertas/.test(islandOf(p[0][0][1], p[0][0][0])) ? 0.01 : 1);
    const main = geometry.coordinates.reduce((a, b) => (weight(b) > weight(a) ? b : a));
    const m = bboxOf({ type: "Polygon", coordinates: main });
    lon = (m.minLon + m.maxLon) / 2;
    lat = (m.minLat + m.maxLat) / 2;
  }
  if (!isPoint && !isArea) [lon, lat] = lines[0][Math.floor(lines[0].length / 2)];
  return {
    id,
    source,
    kind,
    subkind,
    name,
    island: islandOf(lat, lon),
    lon,
    lat,
    ...box,
    elevation: null,
    lengthM: isPoint || isArea ? null : lines.reduce((s, l) => s + lineLength(l), 0),
    areaM2: isArea ? lines.reduce((s, r) => s + ringArea(r), 0) : null,
    geometry,
    tags,
    hash: createHash("md5").update(JSON.stringify([kind, subkind, name, geometry, tags])).digest("hex"),
    updatedAt: new Date(),
  };
}

export async function fetchOsm() {
  let last: unknown;
  for (const url of OVERPASS) {
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "content-type": "application/x-www-form-urlencoded", "user-agent": "MadeiraAI-DigitalTwin/1.0" },
        body: "data=" + encodeURIComponent(QUERY),
        signal: AbortSignal.timeout(150000),
        cache: "no-store",
      });
      if (!res.ok) throw new Error(`Overpass: HTTP ${res.status}`);
      const json = (await res.json()) as { osm3s: { timestamp_osm_base: string }; elements: OsmElement[]; remark?: string };
      if (json.remark || json.elements.length < 3000) throw new Error(`Overpass вернул неполный ответ: ${json.remark ?? json.elements.length}`);
      const rows: FeatureRow[] = [];
      for (const e of json.elements) {
        const cls = e.tags && classify(e.tags);
        if (!cls) continue;
        const g = geometryOf(e, cls[0]);
        if (g) rows.push(buildRow(`osm:${e.type}/${e.id}`, "osm-geodata", cls[0], cls[1], e.tags!.name ?? null, g, e.tags!));
      }
      return { rows, dataTime: new Date(json.osm3s.timestamp_osm_base) };
    } catch (e) {
      last = e;
    }
  }
  throw last;
}

const GEOSERVER = "https://geoservices.madeira.gov.pt/geoserver";

/** Официальные границы BARAM 2020 из GeoServer iRIG Madeira. */
export async function fetchAdmin() {
  const get = async (suffix: string) => {
    const q = new URLSearchParams({
      service: "WFS",
      version: "2.0.0",
      request: "GetFeature",
      typeNames: `AU_UnidadesAdministrativas_BARAM2020:au_BaseAdministrativaRAM_2020 — AU_AdministrativeUnit_${suffix}`,
      outputFormat: "application/json",
      srsName: "EPSG:4326",
    });
    const res = await fetch(`${GEOSERVER}/AU_UnidadesAdministrativas_BARAM2020/ows?${q}`, { signal: AbortSignal.timeout(60000), cache: "no-store" });
    if (!res.ok) throw new Error(`iRIG GeoServer: HTTP ${res.status}`);
    return (await res.json()) as { features: { properties: Record<string, string | number | null>; geometry: Geometry }[] };
  };
  const slim = (g: Geometry): Geometry => {
    const polys = g.type === "Polygon" ? [g.coordinates] : g.type === "MultiPolygon" ? g.coordinates : [];
    const out = polys.map((p) => [simplify(p[0], 0.00006)]).filter((p) => p[0].length > 3 && ringArea(p[0]) > 400);
    return { type: "MultiPolygon", coordinates: out };
  };
  // GeoServer отдаёт названия в двойной кодировке («SÃ£o»), восстанавливаем исходный UTF-8.
  const fix = (v: unknown) => {
    const t = String(v ?? "");
    return /Ã|Â/.test(t) ? Buffer.from(t, "latin1").toString("utf8") : t;
  };
  const parishes = await get("Fregues");
  // Один приход может состоять из нескольких записей (острова), поэтому группируем по коду.
  const byCode = new Map<string, { props: Record<string, string | number | null>; polys: Position[][][]; area: number }>();
  for (const f of parishes.features) {
    const code = String(f.properties.Dicofre);
    const g = slim(f.geometry) as { coordinates: Position[][][] };
    const cur = byCode.get(code) ?? { props: f.properties, polys: [], area: Number(f.properties.Area_t_ha) || 0 };
    cur.polys.push(...g.coordinates);
    byCode.set(code, cur);
  }
  const rows: FeatureRow[] = [];
  const muni = new Map<string, { polys: Position[][][]; area: number; codes: number }>();
  for (const [code, v] of byCode) {
    const name = fix(v.props.Freguesia);
    const concelho = fix(v.props.Concelho);
    const row = buildRow(`irig:parish/${code}`, "irig-admin", "parish", null, name, { type: "MultiPolygon", coordinates: v.polys }, {
      dicofre: code,
      concelho,
      ilha: fix(v.props.Ilha),
      area_ha: String(v.area),
    });
    row.parish = name;
    row.municipality = concelho;
    if (v.area) row.areaM2 = v.area * 10000;
    rows.push(row);
    const m = muni.get(concelho) ?? { polys: [], area: 0, codes: 0 };
    m.polys.push(...v.polys);
    m.area += v.area;
    m.codes++;
    muni.set(concelho, m);
  }
  for (const [name, m] of muni) {
    const row = buildRow(`irig:municipality/${name}`, "irig-admin", "municipality", null, name, { type: "MultiPolygon", coordinates: m.polys }, {
      freguesias: String(m.codes),
      area_ha: m.area.toFixed(1),
    });
    row.municipality = name;
    if (m.area) row.areaM2 = m.area * 10000;
    rows.push(row);
  }
  if (byCode.size < 40) throw new Error(`iRIG GeoServer вернул только ${byCode.size} приходов`);
  return rows;
}

async function enrich(rows: FeatureRow[], admin: FeatureRow[]) {
  const parishes = admin.filter((r) => r.kind === "parish");
  for (const r of rows) {
    if (r.kind === "parish" || r.kind === "municipality") continue;
    const p = parishes.find(
      (a) => r.lon >= a.minLon && r.lon <= a.maxLon && r.lat >= a.minLat && r.lat <= a.maxLat && inGeometry(r.lon, r.lat, a.geometry as Geometry),
    );
    r.parish = p?.name ?? null;
    r.municipality = p?.municipality ?? null;
  }
  for (let i = 0; i < rows.length; i += 200) {
    await Promise.all(
      rows.slice(i, i + 200).map(async (r) => {
        if (r.kind === "coastline") return;
        r.elevation = await elevationAt(r.lat, r.lon).then((h) => Math.round(h * 10) / 10, () => null);
      }),
    );
  }
}

async function insertRows(rows: FeatureRow[]) {
  for (let i = 0; i < rows.length; i += 400) {
    await db
      .insert(geoFeatures)
      .values(rows.slice(i, i + 400))
      .onConflictDoUpdate({
        target: geoFeatures.id,
        set: Object.fromEntries(
          (
            [
              ["kind", "kind"],
              ["subkind", "subkind"],
              ["name", "name"],
              ["island", "island"],
              ["municipality", "municipality"],
              ["parish", "parish"],
              ["lon", "lon"],
              ["lat", "lat"],
              ["minLon", "min_lon"],
              ["minLat", "min_lat"],
              ["maxLon", "max_lon"],
              ["maxLat", "max_lat"],
              ["elevation", "elevation"],
              ["lengthM", "length_m"],
              ["areaM2", "area_m2"],
              ["geometry", "geometry"],
              ["tags", "tags"],
              ["hash", "hash"],
              ["updatedAt", "updated_at"],
            ] as const
          ).map(([k, c]) => [k, sql.raw(`excluded."${c}"`)]),
        ),
      });
  }
}

/** Сравнивает новую выгрузку с базой, записывает различия как события и обновляет базу. */
export async function applyRows(source: string, rows: FeatureRow[], dataTime: Date) {
  const old = await db
    .select({ id: geoFeatures.id, hash: geoFeatures.hash, name: geoFeatures.name, kind: geoFeatures.kind, lat: geoFeatures.lat, lon: geoFeatures.lon })
    .from(geoFeatures)
    .where(eq(geoFeatures.source, source));
  const before = new Map(old.map((o) => [o.id, o]));
  const now = new Set(rows.map((r) => r.id));
  const added = rows.filter((r) => !before.has(r.id));
  const modified = rows.filter((r) => before.has(r.id) && before.get(r.id)!.hash !== r.hash);
  const removed = old.filter((o) => !now.has(o.id));
  const admin = source === "irig-admin" ? rows : await db.select().from(geoFeatures).where(eq(geoFeatures.source, "irig-admin"));
  const changed = [...added, ...modified];
  await enrich(changed, admin);
  await insertRows(changed);
  for (let i = 0; i < removed.length; i += 500)
    await db.delete(geoFeatures).where(and(eq(geoFeatures.source, source), inArray(geoFeatures.id, removed.slice(i, i + 500).map((r) => r.id))));

  if (old.length && added.length + modified.length + removed.length > 0) {
    const label = (r: { name?: string | null; kind: string }) => r.name ?? `${KIND_LABEL[r.kind] ?? r.kind}, без названия`;
    const events = [
      ...added.map((r) => ({ r, k: "geo-added", t: "Новый объект" })),
      ...modified.map((r) => ({ r, k: "geo-modified", t: "Объект изменён" })),
      ...removed.map((r) => ({ r, k: "geo-removed", t: "Объект удалён" })),
    ]
      .sort((a, b) => Number(!!b.r.name) - Number(!!a.r.name))
      .slice(0, 300)
      .map(({ r, k, t }) => ({
        dedupeKey: `${k}:${r.id}:${dataTime.toISOString()}`,
        sourceId: source,
        kind: k,
        title: `${t}: ${label(r)}`,
        detail: `${KIND_LABEL[r.kind] ?? r.kind}. Различие между двумя выгрузками базы.`,
        entityId: r.id,
        lat: r.lat,
        lon: r.lon,
        url: r.id.startsWith("osm:") ? `https://www.openstreetmap.org/${r.id.slice(4)}/history` : null,
        occurredAt: dataTime,
      }));
    await db.insert(changeEvents).values(events).onConflictDoNothing();
  }
  return { added: added.length, modified: modified.length, removed: removed.length, total: rows.length };
}

const SEED = path.join(process.cwd(), "data", "geo-seed.json.gz");

/** Первое заполнение из настоящей выгрузки, сохранённой в репозитории (дата внутри файла). */
export async function loadSeed() {
  if (!existsSync(SEED)) return null;
  const seed = JSON.parse(gunzipSync(await readFile(SEED)).toString()) as { osmTime: string; adminTime: string; rows: FeatureRow[] };
  await insertRows(seed.rows.map((r) => ({ ...r, updatedAt: new Date(r.updatedAt as unknown as string) })));
  return { osmTime: new Date(seed.osmTime), adminTime: new Date(seed.adminTime), count: seed.rows.length };
}
