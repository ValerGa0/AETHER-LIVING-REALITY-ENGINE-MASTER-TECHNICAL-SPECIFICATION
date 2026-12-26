import { and, desc, eq, gte, inArray, isNotNull, lte, sql } from "drizzle-orm";
import type { Geometry, Position } from "geojson";
import { db } from "@/db";
import { discoveries, discoveryRuns, geoFeatures, researchJobs, type EvidenceItem } from "@/db/schema";
import { fmt, tri, type Tri } from "@/lib/ai/phrases";
import { elevationAt, slopeAt } from "@/lib/geo/dem";
import { scopeOf } from "@/lib/geo/service";
import { bboxOf, haversine, ISLANDS, islandOf, linesOf, nearestOnGeometry, ringArea } from "@/lib/geo/util";
import { addFacts } from "@/lib/knowledge/graph";
import { log } from "@/lib/research/log";
import type { Territory } from "@/lib/types";
import type { Lang } from "@/lib/voice/lang";
import { CATEGORY_LABEL, type Confidence } from "./labels";

export type Row = typeof discoveries.$inferSelect;
export interface Gap {
  area: string;
  text: Tri;
}
export interface SourceNote {
  id: string;
  name: string;
  url: string;
  status: "ok" | "failed";
}
export interface ResearchResult {
  runId: number;
  territory: Territory;
  label: string;
  startedAt: string;
  finishedAt: string;
  counts: { total: number; confirmed: number; hypothesis: number; byCategory: Record<string, number> };
  discoveries: Row[];
  gaps: Gap[];
  sources: SourceNote[];
}

interface Item {
  id: string;
  category: string;
  kind: string;
  confidence: Confidence;
  title: Tri;
  summary: Tri;
  value: Tri | null;
  evidence: EvidenceItem[];
  lat: number;
  lon: number;
  municipality?: string | null;
  parish?: string | null;
  elevation?: number | null;
  slope?: number | null;
  aspect?: string | null;
  lengthM?: number | null;
  areaM2?: number | null;
  score: number;
}

const UA = { "user-agent": "MadeiraAI-DigitalTwin/1.0 (discovery)" };
const OSM_URL = "https://www.openstreetmap.org/#map=11/32.75/-16.95";
const IRIG = "https://irig.madeira.gov.pt/";
const SOURCE = {
  osm: { id: "osm-geodata", name: "OpenStreetMap (геобаза двойника)", url: OSM_URL },
  overpass: { id: "osm-geodata", name: "OpenStreetMap (Overpass API)", url: "https://overpass-api.de/" },
  terrain: { id: "terrain", name: "Terrain Tiles, EU-DEM (модель рельефа)", url: "https://registry.opendata.aws/terrain-tiles/" },
  admin: { id: "irig-admin", name: "iRIG Madeira, границы BARAM 2020", url: IRIG },
  landcover: { id: "irig-landcover", name: "iRIG Madeira, землепользование COSRAM 2018", url: IRIG },
  wiki: { id: "wikipedia", name: "Википедия (поиск статей рядом с точкой)", url: "https://www.wikipedia.org/" },
} as const;

const km = (l: Lang, v: number) => (l === "ru" ? `${fmt(v, 2, l)} км` : `${fmt(v, 2, l)} km`);
const m = (l: Lang, v: number, d = 0) => (l === "ru" ? `${fmt(v, d, l)} м` : `${fmt(v, d, l)} m`);
const seg = (l: Lang, v: number) => (l === "ru" ? `${fmt(v, 3, l)} км²` : `${fmt(v, 3, l)} km²`);
const oid = (id: string) => `https://www.openstreetmap.org/${id.replace(/^osm:/, "")}`;
const ev = (text: Tri, s: { id: string; name: string; url: string }, observedAt: string | null): EvidenceItem => ({ text, sourceId: s.id, sourceName: s.name, url: s.url, observedAt });
const abort = (signal?: AbortSignal) => {
  if (signal?.aborted) throw new DOMException("Остановлено", "AbortError");
};

/** Габарит территории для запроса к Overpass. */
function overpassBox(t: Territory, adminGeoms: Geometry[]): string {
  const fixed: Record<string, [number, number, number, number]> = {
    madeira: [32.6, -17.3, 32.9, -16.65],
    "porto-santo": [32.98, -16.55, 33.15, -16.25],
    desertas: [32.4, -16.6, 32.6, -16.4],
    selvagens: [30.0, -16.0, 30.23, -15.75],
    archipelago: [29.9, -17.4, 33.25, -15.7],
  };
  if (t.kind === "archipelago") return fixed.archipelago.join(",");
  if (t.kind === "island" && fixed[t.id]) return fixed[t.id].join(",");
  let b = { minLon: t.lon - 0.045, minLat: t.lat - 0.045, maxLon: t.lon + 0.045, maxLat: t.lat + 0.045 };
  if (t.kind === "municipality" || t.kind === "parish") {
    const boxes = adminGeoms.map(bboxOf);
    if (boxes.length) b = { minLon: Math.min(...boxes.map((x) => x.minLon)) - 0.008, minLat: Math.min(...boxes.map((x) => x.minLat)) - 0.008, maxLon: Math.max(...boxes.map((x) => x.maxLon)) + 0.008, maxLat: Math.max(...boxes.map((x) => x.maxLat)) + 0.008 };
  }
  return [b.minLat, b.minLon, b.maxLat, b.maxLon].map((v) => v.toFixed(4)).join(",");
}

async function overpass(box: string, signal?: AbortSignal) {
  const query = `[out:json][timeout:40][bbox:${box}];(nwr[natural~"^(arch|cave_entrance|cliff|bare_rock|scree|ridge|geological|hot_spring|spring)$"];nwr[geological];nwr[landuse=quarry];nwr[abandoned];nwr[disused];nwr[ruins];nwr[man_made~"^(adit|mineshaft|tailings|spoil_heap)$"];nwr[historic~"^(ruins|archaeological_site|mine)$"];);out center 120;`;
  let last = "нет ответа";
  for (const host of ["https://overpass-api.de/api/interpreter", "https://overpass.private.coffee/api/interpreter", "https://overpass.kumi.systems/api/interpreter"]) {
    try {
      const res = await fetch(host, {
        method: "POST",
        headers: { ...UA, "content-type": "application/x-www-form-urlencoded" },
        body: "data=" + encodeURIComponent(query),
        signal: AbortSignal.any([...(signal ? [signal] : []), AbortSignal.timeout(20000)]),
        cache: "no-store",
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = (await res.json()) as { elements?: OsmEl[]; remark?: string };
      if (json.remark || !Array.isArray(json.elements)) throw new Error(json.remark ?? "пустой ответ");
      return { ok: true as const, elements: json.elements };
    } catch (e) {
      if (signal?.aborted) throw e;
      last = e instanceof Error ? e.message : String(e);
    }
  }
  return { ok: false as const, error: last };
}

interface OsmEl {
  type: string;
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
}

/** Классы землепользования iRIG в точке. Возвращает null, если сервис не ответил. */
async function landCoverAt(lat: number, lon: number, signal?: AbortSignal) {
  const d = 0.0005;
  const q = new URLSearchParams({
    SERVICE: "WMS", VERSION: "1.1.1", REQUEST: "GetFeatureInfo", STYLES: "", SRS: "EPSG:4326",
    BBOX: `${lon - d},${lat - d},${lon + d},${lat + d}`, WIDTH: "101", HEIGHT: "101", X: "50", Y: "50",
    LAYERS: "LC.LandCoverSurfaces", QUERY_LAYERS: "LC.LandCoverSurfaces", INFO_FORMAT: "application/json", FEATURE_COUNT: "1",
  });
  try {
    const res = await fetch(`https://geoservices.madeira.gov.pt/geoserver/LC_COSRAM_2018/wms?${q}`, { headers: UA, signal: AbortSignal.any([...(signal ? [signal] : []), AbortSignal.timeout(7000)]), cache: "no-store" });
    if (!res.ok) return null;
    const json = (await res.json()) as { features?: { properties?: { n4?: string; nivel4descricao?: string } }[] };
    const p = json.features?.[0]?.properties;
    return p?.nivel4descricao ? { label: p.nivel4descricao, code: p.n4 ?? "" } : null;
  } catch {
    return null;
  }
}

/** Есть ли статьи Википедии в радиусе 1 км. ok=false, если сервис не ответил: это пробел данных, а не отсутствие статей. */
async function articlesNear(lat: number, lon: number, signal?: AbortSignal) {
  let ok = false;
  const titles = new Set<string>();
  for (const lang of ["pt", "en"]) {
    try {
      const q = new URLSearchParams({ action: "query", format: "json", formatversion: "2", list: "geosearch", gscoord: `${lat}|${lon}`, gsradius: "1000", gslimit: "6" });
      let res: Response | null = null;
      for (let attempt = 0; attempt < 2; attempt++) {
        res = await fetch(`https://${lang}.wikipedia.org/w/api.php?${q}`, { headers: UA, signal: AbortSignal.any([...(signal ? [signal] : []), AbortSignal.timeout(7000)]), cache: "no-store" });
        if (res.status !== 429 && res.status < 500) break;
        await new Promise((r) => setTimeout(r, 1200 * (attempt + 1)));
      }
      if (!res?.ok) continue;
      ok = true;
      const json = (await res.json()) as { query?: { geosearch?: { title: string }[] } };
      for (const g of json.query?.geosearch ?? []) titles.add(g.title);
    } catch (e) {
      if (signal?.aborted) throw e;
    }
  }
  return { ok, titles: [...titles] };
}

/** Ближайший объект заданных видов по геобазе. Расстояние считается по геометрии. */
async function nearestOf(lat: number, lon: number, kinds: string[], radii: number[]) {
  const k = Math.cos((lat * Math.PI) / 180);
  for (const r of radii) {
    const rows = await db
      .select({ geometry: geoFeatures.geometry })
      .from(geoFeatures)
      .where(and(inArray(geoFeatures.kind, kinds), lte(geoFeatures.maxLon, lon + r / k), gte(geoFeatures.minLon, lon - r / k), lte(geoFeatures.maxLat, lat + r), gte(geoFeatures.minLat, lat - r)));
    let best: number | null = null;
    for (const row of rows) {
      const n = nearestOnGeometry(lat, lon, row.geometry as Geometry);
      if (best == null || n.d < best) best = n.d;
    }
    if (best != null && best <= (r * 111320)) return best;
  }
  return null;
}

/** Сколько названных объектов заданного вида лежит в радиусе вокруг точки. */
async function countNearby(lat: number, lon: number, kinds: string[], metres: number) {
  const r = metres / 111320;
  const k = Math.cos((lat * Math.PI) / 180);
  const rows = await db
    .select({ id: geoFeatures.id, geometry: geoFeatures.geometry })
    .from(geoFeatures)
    .where(and(inArray(geoFeatures.kind, kinds), isNotNull(geoFeatures.name), lte(geoFeatures.maxLat, lat + r * 1.3), gte(geoFeatures.minLat, lat - r * 1.3), lte(geoFeatures.maxLon, lon + (r * 1.3) / k), gte(geoFeatures.minLon, lon - (r * 1.3) / k)));
  const ids = new Set<string>();
  for (const row of rows) if (nearestOnGeometry(lat, lon, row.geometry as Geometry).d <= metres) ids.add(row.id);
  return ids.size;
}

/** Промеры высот вдоль линии: до 14 точек, равномерно по длине. */
function pathSamples(line: Position[], max = 14): Position[] {
  if (line.length <= 2) return line;
  const at: { p: Position; d: number }[] = [];
  let total = 0;
  for (let i = 1; i < line.length; i++) {
    total += haversine(line[i - 1][1], line[i - 1][0], line[i][1], line[i][0]);
    at.push({ p: line[i], d: total });
  }
  const out: Position[] = [line[0]];
  for (let s = 1; s < max - 1; s++) {
    const target = (total * s) / (max - 1);
    const hit = at.find((x) => x.d >= target);
    if (hit) out.push(hit.p);
  }
  out.push(line[line.length - 1]);
  return out;
}

const KIND_WORD: Record<string, Tri> = {
  wind: tri("ветровая электростанция", "parque eólico", "wind power station"),
  hydro: tri("гидроэлектростанция", "central hídrica", "hydroelectric station"),
  solar: tri("солнечная электростанция", "central solar", "solar power station"),
  biomass: tri("биоэнергетическая установка", "central de biomassa", "biomass plant"),
  waste: tri("установка на отходах", "central de resíduos", "waste plant"),
  gas: tri("газовая установка", "central a gás", "gas plant"),
  thermal: tri("тепловая установка", "central térmica", "thermal plant"),
};

/**
 * Самостоятельное исследование территории. Ничего не выдумывает: каждый кандидат либо подтверждён источником,
 * либо помечен как гипотеза двойника, либо источник недоступен и это записано как пробел данных.
 */
export async function researchTerritory(input: { territory: Territory; trigger?: string; jobId?: number | null; signal?: AbortSignal }): Promise<ResearchResult> {
  const { territory: t, signal } = input;
  const startedAt = new Date();
  const [run] = await db.insert(discoveryRuns).values({ territory: t as unknown as Record<string, unknown>, label: t.name, trigger: input.trigger ?? "api", status: "running", startedAt }).returning({ id: discoveryRuns.id });
  const runId = run.id;
  const scope = await scopeOf(t);
  const where = scope.where;
  const isKind = (k: string) => eq(geoFeatures.kind, k);
  const out: Item[] = [];
  const gaps: Gap[] = [];
  const done = new Set<string>(["irig-admin"]);
  const broke = new Set<string>();
  const nowIso = () => new Date().toISOString();
  const usedAdmin = t.kind === "municipality" || t.kind === "parish";

  try {
    abort(signal);
    // ---------- рельеф в точке: общий помощник ----------
    const probe = async (lat: number, lon: number) => {
      try {
        const [dem, sl] = await Promise.all([elevationAt(lat, lon), slopeAt(lat, lon)]);
        done.add("terrain");
        return { dem, slope: sl.slopeDeg, aspect: sl.aspect };
      } catch {
        broke.add("terrain");
        return { dem: null, slope: null, aspect: null };
      }
    };

    // ---------- вершины ----------
    const heightExpr = sql`coalesce(nullif(regexp_replace(${geoFeatures.tags}->>'ele', '[^0-9.]', '', 'g'), '')::float8, ${geoFeatures.elevation})`;
    type GeoRow = { id: string; name: string | null; lat: number; lon: number; tags: Record<string, string>; elevation: number | null; updatedAt: Date; municipality: string | null; parish: string | null; geometry: Geometry };
    const peaks = (await db
      .select({ id: geoFeatures.id, name: geoFeatures.name, lat: geoFeatures.lat, lon: geoFeatures.lon, tags: geoFeatures.tags, elevation: geoFeatures.elevation, updatedAt: geoFeatures.updatedAt, municipality: geoFeatures.municipality, parish: geoFeatures.parish })
      .from(geoFeatures)
      .where(and(isKind("peak"), isNotNull(geoFeatures.name), where))
      .orderBy(sql`${heightExpr} desc nulls last`)
      .limit(7)) as Omit<GeoRow, "geometry">[];
    abort(signal);
    const peakInfo: { id: string; name: string; lat: number; lon: number; ele: number | null; dem: number | null; slope: number | null; roadM: number | null }[] = [];
    for (const p of peaks) {
      const pr = await probe(p.lat, p.lon);
      const ele = Number.parseFloat(p.tags?.ele ?? "");
      const hasEle = Number.isFinite(ele) && ele > 0;
      const diff = hasEle && pr.dem != null ? Math.abs(ele - pr.dem) : null;
      const agree = diff != null && diff <= 120;
      const evidence: EvidenceItem[] = [];
      if (hasEle)
        evidence.push(ev(tri(`OpenStreetMap: точка natural=peak, высота в теге ele — ${m("ru", ele)}.`, `OpenStreetMap: ponto natural=peak, altitude na etiqueta ele — ${m("pt", ele)}.`, `OpenStreetMap: natural=peak node, ele tag gives ${m("en", ele)}.`), SOURCE.osm, p.updatedAt.toISOString()));
      if (pr.dem != null)
        evidence.push(ev(tri(`Расчёт по модели рельефа на дату исследования: ${m("ru", pr.dem)} над морем, уклон ${fmt(pr.slope ?? 0, 0, "ru")}°.`, `Cálculo do modelo de relevo na data do estudo: ${m("pt", pr.dem)} acima do mar, declive ${fmt(pr.slope ?? 0, 0, "pt")}°.`, `Terrain model computation on the study date: ${m("en", pr.dem)} above sea level, slope ${fmt(pr.slope ?? 0, 0, "en")}°.`), SOURCE.terrain, nowIso()));
      if (!hasEle) evidence.push(ev(tri("В OpenStreetMap у вершины нет тега ele, высота ниже взята только из модели рельефа.", "O OpenStreetMap não tem etiqueta ele para este cume; a altitude abaixo vem só do modelo de relevo.", "OpenStreetMap has no ele tag for this summit; the height below comes from the terrain model only."), SOURCE.terrain, nowIso()));
      const plain = p.name!;
      out.push({
        id: `peak:${p.id}`, category: "relief", kind: "peak", confidence: agree ? "confirmed" : "hypothesis",
        title: tri(plain, plain, plain),
        summary: tri(
          `Вершина ${plain}${hasEle ? `, ${m("ru", ele)} по OpenStreetMap` : ""}. ${pr.dem != null ? `Модель рельефа у точки даёт ${m("ru", pr.dem)}${diff != null ? `, расхождение ${m("ru", diff)}` : ""}. ` : ""}${pr.slope != null ? `Уклон у вершины ${fmt(pr.slope, 0, "ru")}°.` : ""}${hasEle && !agree ? " Высоты расходятся больше чем на 120 м, поэтому объект отнесён к гипотезам." : ""}`,
          `Cume ${plain}${hasEle ? `, ${m("pt", ele)} segundo o OpenStreetMap` : ""}. ${pr.dem != null ? `O modelo de relevo dá ${m("pt", pr.dem)} no ponto${diff != null ? `, diferença de ${m("pt", diff)}` : ""}. ` : ""}${pr.slope != null ? `Declive no cume de ${fmt(pr.slope, 0, "pt")}°.` : ""}${hasEle && !agree ? " As altitudes diferem mais de 120 m, por isso o objeto fica como hipótese." : ""}`,
          `Summit ${plain}${hasEle ? `, ${m("en", ele)} per OpenStreetMap` : ""}. ${pr.dem != null ? `The terrain model gives ${m("en", pr.dem)} at the point${diff != null ? `, a difference of ${m("en", diff)}` : ""}. ` : ""}${pr.slope != null ? `Slope at the summit is ${fmt(pr.slope, 0, "en")}°.` : ""}${hasEle && !agree ? " The heights differ by more than 120 m, so the object is marked as a hypothesis." : ""}`,
        ),
        value: tri("Ориентир и точка наблюдений: высота нужна для климатических и геоморфологических сопоставлений. Доступ и режим посещения требуют проверки.", "Ponto de referência e de observação: a altitude serve para comparações climáticas e geomorfológicas. O acesso e as regras de visita têm de ser confirmados.", "Landmark and observation point: height matters for climate and landform comparison. Access and visiting rules need checking."),
        evidence, lat: p.lat, lon: p.lon, municipality: p.municipality, parish: p.parish, elevation: pr.dem, slope: pr.slope, aspect: pr.aspect, score: agree ? 70 + Math.min(20, (ele || 0) / 100) : 45,
      });
      peakInfo.push({ id: p.id, name: plain, lat: p.lat, lon: p.lon, ele: hasEle ? ele : null, dem: pr.dem, slope: pr.slope, roadM: null });
    }

    // ---------- водоёмы ----------
    abort(signal);
    const waters = (await db
      .select({ id: geoFeatures.id, name: geoFeatures.name, lat: geoFeatures.lat, lon: geoFeatures.lon, tags: geoFeatures.tags, updatedAt: geoFeatures.updatedAt, municipality: geoFeatures.municipality, parish: geoFeatures.parish, geometry: geoFeatures.geometry })
      .from(geoFeatures)
      .where(and(isKind("water"), isNotNull(geoFeatures.name), where))
      .orderBy(desc(geoFeatures.areaM2))
      .limit(10)) as GeoRow[];
    for (const w of waters.filter((x) => (x.geometry.type === "Polygon" || x.geometry.type === "MultiPolygon"))) {
      const area = linesOf(w.geometry).reduce((s, r) => s + ringArea(r), 0);
      if (area < 5000) continue;
      const pr = await probe(w.lat, w.lon);
      const kindTag = w.tags?.water ?? w.tags?.reservoir ?? "";
      const evidence = [
        ev(tri(`OpenStreetMap: контур natural=water${kindTag ? `, тип «${kindTag}»` : ""}; площадь по контуру — наш расчёт ${seg("ru", area / 1e6)}.`, `OpenStreetMap: polígono natural=water${kindTag ? `, tipo «${kindTag}»` : ""}; área calculada por nós a partir do contorno: ${seg("pt", area / 1e6)}.`, `OpenStreetMap: natural=water polygon${kindTag ? `, type "${kindTag}"` : ""}; area computed by us from the outline: ${seg("en", area / 1e6)}.`), SOURCE.osm, w.updatedAt.toISOString()),
      ];
      if (pr.dem != null) evidence.push(ev(tri(`Модель рельефа на дату исследования: зеркало воды на высоте ${m("ru", pr.dem)}.`, `Modelo de relevo na data do estudo: superfície da água a ${m("pt", pr.dem)}.`, `Terrain model on the study date: water surface at ${m("en", pr.dem)}.`), SOURCE.terrain, nowIso()));
      out.push({
        id: `water:${w.id}`, category: "water", kind: "water", confidence: "confirmed",
        title: tri(w.name!, w.name!, w.name!),
        summary: tri(`Водоём ${w.name} площадью ${seg("ru", area / 1e6)} по нашему расчёту контура OpenStreetMap.${pr.dem != null ? ` Высота зеркала ${m("ru", pr.dem)}.` : ""}${kindTag ? ` В источнике указан тип «${kindTag}».` : ""}`, `Massa de água ${w.name}, ${seg("pt", area / 1e6)} segundo o nosso cálculo do contorno do OpenStreetMap.${pr.dem != null ? ` Superfície a ${m("pt", pr.dem)}.` : ""}${kindTag ? ` A fonte indica o tipo «${kindTag}».` : ""}`, `Water body ${w.name}, ${seg("en", area / 1e6)} by our calculation from the OpenStreetMap outline.${pr.dem != null ? ` Surface at ${m("en", pr.dem)}.` : ""}${kindTag ? ` The source gives the type "${kindTag}".` : ""}`),
        value: tri("Поверхностная вода: возможный интерес для водоснабжения, ирригации и противопожарных запасов. Статус, собственник и доступ в источниках не указаны.", "Água superficial: possível interesse para abastecimento, rega e reservas de combate a incêndios. Estatuto, proprietário e acesso não constam das fontes.", "Surface water: possible interest for supply, irrigation and fire-fighting reserves. Status, owner and access are not stated in the sources."),
        evidence, lat: w.lat, lon: w.lon, municipality: w.municipality, parish: w.parish, elevation: pr.dem, slope: pr.slope, areaM2: area, score: 68 + Math.min(20, (area / 1e6) * 12),
      });
    }

    // ---------- левады: длина и ход высот ----------
    abort(signal);
    const levadas = (await db
      .select({ id: geoFeatures.id, name: geoFeatures.name, lat: geoFeatures.lat, lon: geoFeatures.lon, tags: geoFeatures.tags, lengthM: geoFeatures.lengthM, updatedAt: geoFeatures.updatedAt, municipality: geoFeatures.municipality, parish: geoFeatures.parish, geometry: geoFeatures.geometry })
      .from(geoFeatures)
      .where(and(isKind("levada"), isNotNull(geoFeatures.name), where))
      .orderBy(desc(geoFeatures.lengthM))
      .limit(5)) as (GeoRow & { lengthM: number | null })[];
    for (const l of levadas) {
      const len = l.lengthM ?? linesOf(l.geometry).reduce((s, line) => s + line.reduce((a, p, i) => a + (i ? haversine(line[i - 1][1], line[i - 1][0], p[1], p[0]) : 0), 0), 0);
      if (len < 1200) continue;
      const line = linesOf(l.geometry).sort((a, b) => b.length - a.length)[0] ?? [];
      const hs: number[] = [];
      for (const p of pathSamples(line)) {
        try {
          hs.push(await elevationAt(p[1], p[0]));
          done.add("terrain");
        } catch {
          broke.add("terrain");
          break;
        }
      }
      abort(signal);
      const lo = hs.length ? Math.min(...hs) : null;
      const hi = hs.length ? Math.max(...hs) : null;
      const span = lo != null && hi != null ? hi - lo : null;
      const evidence = [
        ev(tri(`OpenStreetMap: линейный объект с названием «${l.name}», длина по геометрии — наш расчёт ${km("ru", len / 1000)}.`, `OpenStreetMap: via linear chamada «${l.name}», comprimento calculado por nós a partir da geometria: ${km("pt", len / 1000)}.`, `OpenStreetMap: linear way named "${l.name}", length computed by us from the geometry: ${km("en", len / 1000)}.`), SOURCE.osm, l.updatedAt.toISOString()),
      ];
      if (hs.length >= 3 && lo != null && hi != null)
        evidence.push(ev(tri(`Расчёт по модели рельефа: ${hs.length} промеров вдоль линии дают высоты от ${m("ru", lo)} до ${m("ru", hi)}.`, `Cálculo do modelo de relevo: ${hs.length} medições ao longo da linha dão altitudes de ${m("pt", lo)} a ${m("pt", hi)}.`, `Terrain model computation: ${hs.length} samples along the line give heights from ${m("en", lo)} to ${m("en", hi)}.`), SOURCE.terrain, nowIso()));
      out.push({
        id: `levada:${l.id}`, category: "water", kind: "levada", confidence: hs.length >= 3 ? "confirmed" : "hypothesis",
        title: tri(l.name!, l.name!, l.name!),
        summary: tri(`Левада ${l.name}: длина ${km("ru", len / 1000)} по геометрии OpenStreetMap.${lo != null && hi != null ? ` По модели рельефа высота вдоль неё меняется от ${m("ru", lo)} до ${m("ru", hi)}, перепад ${m("ru", span ?? 0)}.` : " Высоты вдоль линии получить не удалось."}`, `Levada ${l.name}: ${km("pt", len / 1000)} de comprimento segundo a geometria do OpenStreetMap.${lo != null && hi != null ? ` Pelo modelo de relevo, a altitude varia de ${m("pt", lo)} a ${m("pt", hi)}, desnível de ${m("pt", span ?? 0)}.` : " Não foi possível obter altitudes ao longo da linha."}`, `Levada ${l.name}: ${km("en", len / 1000)} long by the OpenStreetMap geometry.${lo != null && hi != null ? ` By the terrain model its height runs from ${m("en", lo)} to ${m("en", hi)}, a difference of ${m("en", span ?? 0)}.` : " Heights along the line could not be obtained."}`),
        value: tri("Водоток исторической системы орошения: возможная ценность для водоснабжения и пеших маршрутов вдоль канала. Состояние и доступность в источниках не подтверждены.", "Canal do sistema histórico de irrigação: possível valor para abastecimento e caminhadas ao longo do canal. O estado e o acesso não estão confirmados nas fontes.", "Channel of the historic irrigation system: possible value for water supply and walking routes along it. Condition and access are not confirmed in the sources."),
        evidence, lat: l.lat, lon: l.lon, municipality: l.municipality, parish: l.parish, elevation: lo != null && hi != null ? (lo + hi) / 2 : null, lengthM: len, score: 64 + Math.min(20, len / 1000),
      });
      if (span != null && span <= 140 && len >= 3000 && lo != null && hi != null)
        out.push({
          id: `spatial:levada:${l.id}`, category: "spatial", kind: "levada-contour", confidence: "confirmed",
          title: tri(`${l.name}: высота почти не меняется`, `${l.name}: altitude quase constante`, `${l.name}: almost constant height`),
          summary: tri(`По модели рельефа левада ${l.name} проходит ${km("ru", len / 1000)} в диапазоне высот ${m("ru", lo)}–${m("ru", hi)}, перепад всего ${m("ru", span)} на ${hs.length} промерах. Это согласуется с тем, что канал ведёт воду самотёком вдоль склона.`, `Pelo modelo de relevo, a levada ${l.name} percorre ${km("pt", len / 1000)} entre ${m("pt", lo)} e ${m("pt", hi)}, com um desnível de apenas ${m("pt", span)} em ${hs.length} medições. Isto é compatível com um canal que conduz água por gravidade ao longo da encosta.`, `By the terrain model, ${l.name} runs ${km("en", len / 1000)} between ${m("en", lo)} and ${m("en", hi)}, a difference of only ${m("en", span)} over ${hs.length} samples. That fits a channel carrying water downhill by gravity along the slope.`),
          value: tri("Пространственная связь рельефа и воды: такие участки удобны для восстановления самотёчных систем и для наблюдений за устойчивостью склонов.", "Relação espacial entre relevo e água: estes troços servem para recuperar sistemas por gravidade e para observar a estabilidade das encostas.", "A spatial link between relief and water: such stretches suit restoring gravity-fed systems and watching slope stability."),
          evidence, lat: l.lat, lon: l.lon, municipality: l.municipality, parish: l.parish, elevation: (lo + hi) / 2, lengthM: len, score: 62,
        });
    }

    // ---------- охраняемые территории ----------
    abort(signal);
    const protectedAreas = (await db
      .select({ id: geoFeatures.id, name: geoFeatures.name, lat: geoFeatures.lat, lon: geoFeatures.lon, tags: geoFeatures.tags, updatedAt: geoFeatures.updatedAt, municipality: geoFeatures.municipality, parish: geoFeatures.parish, geometry: geoFeatures.geometry })
      .from(geoFeatures)
      .where(and(isKind("protected"), isNotNull(geoFeatures.name), where))
      .orderBy(desc(geoFeatures.areaM2))
      .limit(4)) as GeoRow[];
    let landcoverMissed = false;
    for (const a of protectedAreas.filter((x) => x.geometry.type === "Polygon" || x.geometry.type === "MultiPolygon")) {
      const area = linesOf(a.geometry).reduce((s, r) => s + ringArea(r), 0);
      if (area < 50000) continue;
      const pr = await probe(a.lat, a.lon);
      const lc = await landCoverAt(a.lat, a.lon, signal);
      const evidence = [ev(tri(`OpenStreetMap: охраняемая территория (boundary=protected_area или leisure=nature_reserve), площадь по контуру — наш расчёт ${seg("ru", area / 1e6)}.`, `OpenStreetMap: área protegida (boundary=protected_area ou leisure=nature_reserve), área calculada por nós: ${seg("pt", area / 1e6)}.`, `OpenStreetMap: protected area (boundary=protected_area or leisure=nature_reserve), area computed by us: ${seg("en", area / 1e6)}.`), SOURCE.osm, a.updatedAt.toISOString())];
      if (lc) {
        done.add("irig-landcover");
        evidence.push(ev(tri(`Официальная карта землепользования COSRAM 2018 (iRIG Madeira): в центре контура класс «${lc.label}» (${lc.code}).`, `Carta oficial de ocupação do solo COSRAM 2018 (iRIG Madeira): no centro do contorno, classe «${lc.label}» (${lc.code}).`, `Official COSRAM 2018 land cover map (iRIG Madeira): at the centre of the outline, class "${lc.label}" (${lc.code}).`), SOURCE.landcover, "2018-12-31T00:00:00.000Z"));
      } else {
        landcoverMissed = true;
        broke.add("irig-landcover");
      }
      if (pr.dem != null) evidence.push(ev(tri(`Модель рельефа: в центре контура ${m("ru", pr.dem)} над морем.`, `Modelo de relevo: no centro do contorno, ${m("pt", pr.dem)} acima do mar.`, `Terrain model: ${m("en", pr.dem)} above sea level at the centre of the outline.`), SOURCE.terrain, nowIso()));
      out.push({
        id: `protected:${a.id}`, category: "forest", kind: "protected", confidence: "confirmed",
        title: tri(a.name!, a.name!, a.name!),
        summary: tri(`Охраняемая территория ${a.name} площадью ${seg("ru", area / 1e6)} по нашему расчёту контура OpenStreetMap.${lc ? ` Официальный класс землепользования в центре контура на 2018 год: «${lc.label}».` : " Класс землепользования iRIG получить не удалось."}${pr.dem != null ? ` Высота в центре ${m("ru", pr.dem)}.` : ""}`, `Área protegida ${a.name}, ${seg("pt", area / 1e6)} segundo o nosso cálculo do contorno do OpenStreetMap.${lc ? ` Classe oficial de ocupação do solo no centro em 2018: «${lc.label}».` : " Não foi possível obter a classe de ocupação do solo do iRIG."}${pr.dem != null ? ` Altitude no centro: ${m("pt", pr.dem)}.` : ""}`, `Protected area ${a.name}, ${seg("en", area / 1e6)} by our calculation from the OpenStreetMap outline.${lc ? ` Official 2018 land cover class at its centre: "${lc.label}".` : " The iRIG land cover class could not be obtained."}${pr.dem != null ? ` Height at the centre: ${m("en", pr.dem)}.` : ""}`),
        value: tri("Охрана природы, научные наблюдения и ограниченный туризм. Режим посещения устанавливает управляющая организация, а не этот двойник.", "Conservação, observação científica e turismo condicionado. As regras de visita são definidas pela entidade gestora, não por este gémeo digital.", "Nature conservation, scientific observation and limited tourism. Visiting rules are set by the managing authority, not by this digital twin."),
        evidence, lat: a.lat, lon: a.lon, municipality: a.municipality, parish: a.parish, elevation: pr.dem, slope: pr.slope, areaM2: area, score: 72 + Math.min(14, (area / 1e6) * 2),
      });
    }

    // ---------- электростанции ----------
    abort(signal);
    const plants = (await db
      .select({ id: geoFeatures.id, name: geoFeatures.name, lat: geoFeatures.lat, lon: geoFeatures.lon, tags: geoFeatures.tags, updatedAt: geoFeatures.updatedAt, municipality: geoFeatures.municipality, parish: geoFeatures.parish })
      .from(geoFeatures)
      .where(and(isKind("power"), where))
      .limit(8)) as Omit<GeoRow, "geometry">[];
    for (const pl of plants) {
      const src = (pl.tags?.["plant:source"] ?? pl.tags?.["generator:source"] ?? "").split(";")[0].trim().toLowerCase();
      const word = KIND_WORD[src];
      const label = word?.ru ?? (src ? src : "источник не указан");
      const pr = await probe(pl.lat, pl.lon);
      const where2 = [pl.parish, pl.municipality].filter(Boolean).join(", ");
      const nameRu = pl.name ?? `${word?.ru ? word.ru[0].toUpperCase() + word.ru.slice(1) : "Электростанция"} без названия${where2 ? `, ${where2}` : ""}`;
      const namePt = pl.name ?? `${word?.pt ?? "Central elétrica"} sem nome${where2 ? `, ${where2}` : ""}`;
      const nameEn = pl.name ?? `${word?.en ?? "Power station"} without a name${where2 ? `, ${where2}` : ""}`;
      const evidence = [ev(tri(`OpenStreetMap: объект power=plant${src ? `, источник энергии в теге — «${src}»` : ", источник энергии в теге не указан"}.`, `OpenStreetMap: objeto power=plant${src ? `, fonte de energia na etiqueta — «${src}»` : ", fonte de energia não indicada na etiqueta"}.`, `OpenStreetMap: power=plant object${src ? `, energy source tag "${src}"` : ", no energy source tag"}.`), SOURCE.osm, pl.updatedAt.toISOString())];
      if (pr.dem != null) evidence.push(ev(tri(`Модель рельефа: площадка на высоте ${m("ru", pr.dem)}.`, `Modelo de relevo: plataforma a ${m("pt", pr.dem)}.`, `Terrain model: site at ${m("en", pr.dem)}.`), SOURCE.terrain, nowIso()));
      out.push({
        id: `energy:${pl.id}`, category: "energy", kind: "power-plant", confidence: src ? "confirmed" : "hypothesis",
        title: tri(nameRu, namePt, nameEn),
        summary: tri(`${word?.ru ? word.ru[0].toUpperCase() + word.ru.slice(1) : "Электростанция"}${pl.name ? ` ${pl.name}` : ""}${src && !word ? ` (источник «${src}»)` : ""} по данным OpenStreetMap.${pr.dem != null ? ` Высота площадки ${m("ru", pr.dem)}.` : ""}${src ? "" : " Источник энергии в карте не указан, поэтому объект отнесён к гипотезам."}`, `${word?.pt ? word.pt[0].toUpperCase() + word.pt.slice(1) : "Central elétrica"}${pl.name ? ` ${pl.name}` : ""}${src && !word ? ` (fonte «${src}»)` : ""} segundo o OpenStreetMap.${pr.dem != null ? ` Altitude da plataforma: ${m("pt", pr.dem)}.` : ""}${src ? "" : " A fonte de energia não está indicada no mapa, por isso o objeto fica como hipótese."}`, `${word?.en ? word.en[0].toUpperCase() + word.en.slice(1) : "Power station"}${pl.name ? ` ${pl.name}` : ""}${src && !word ? ` (source "${src}")` : ""} per OpenStreetMap.${pr.dem != null ? ` Site altitude: ${m("en", pr.dem)}.` : ""}${src ? "" : " The map does not give the energy source, so the object is marked as a hypothesis."}`),
        value: tri("Возобновляемая энергетика и энергетическая независимость острова. Мощность и собственник в наших источниках не указаны: нужны данные оператора.", "Energia renovável e autonomia energética da ilha. A potência e o proprietário não constam das nossas fontes: faltam dados do operador.", "Renewable energy and the island's energy independence. Capacity and owner are not in our sources: operator data is needed."),
        evidence, lat: pl.lat, lon: pl.lon, municipality: pl.municipality, parish: pl.parish, elevation: pr.dem, score: 66,
      });
    }

    // ---------- смотровые точки и дороги рядом ----------
    abort(signal);
    const views = (await db
      .select({ id: geoFeatures.id, name: geoFeatures.name, lat: geoFeatures.lat, lon: geoFeatures.lon, tags: geoFeatures.tags, elevation: geoFeatures.elevation, updatedAt: geoFeatures.updatedAt, municipality: geoFeatures.municipality, parish: geoFeatures.parish })
      .from(geoFeatures)
      .where(and(isKind("viewpoint"), isNotNull(geoFeatures.name), where))
      .orderBy(desc(heightExpr))
      .limit(3)) as Omit<GeoRow, "geometry">[];
    const roadInfo: { name: string; lat: number; lon: number; dem: number | null; roadM: number | null; ele: number | null }[] = [];
    for (const v of views) {
      const pr = await probe(v.lat, v.lon);
      const roadM = await nearestOf(v.lat, v.lon, ["road"], [0.004, 0.02, 0.06]);
      const evidence = [ev(tri(`OpenStreetMap: смотровая точка tourism=viewpoint, название ${v.name}.`, `OpenStreetMap: miradouro tourism=viewpoint, nome ${v.name}.`, `OpenStreetMap: viewpoint tourism=viewpoint, named ${v.name}.`), SOURCE.osm, v.updatedAt.toISOString())];
      if (pr.dem != null) evidence.push(ev(tri(`Модель рельефа на дату исследования: ${m("ru", pr.dem)} над морем, уклон ${fmt(pr.slope ?? 0, 0, "ru")}°.`, `Modelo de relevo na data do estudo: ${m("pt", pr.dem)} acima do mar, declive ${fmt(pr.slope ?? 0, 0, "pt")}°.`, `Terrain model on the study date: ${m("en", pr.dem)} above sea level, slope ${fmt(pr.slope ?? 0, 0, "en")}°.`), SOURCE.terrain, nowIso()));
      if (roadM != null) evidence.push(ev(tri(`Расчёт по геобазе: до ближайшей дороги ${m("ru", roadM)}.`, `Cálculo sobre a base geográfica: ${m("pt", roadM)} até à estrada mais próxima.`, `Computed from the geo database: ${m("en", roadM)} to the nearest road.`), SOURCE.osm, nowIso()));
      out.push({
        id: `viewpoint:${v.id}`, category: "infrastructure", kind: "viewpoint", confidence: "confirmed",
        title: tri(v.name!, v.name!, v.name!),
        summary: tri(`Смотровая точка ${v.name}${pr.dem != null ? ` на высоте ${m("ru", pr.dem)}` : ""}${pr.slope != null ? `, уклон ${fmt(pr.slope, 0, "ru")}°` : ""}.${roadM != null ? ` До ближайшей дороги по геобазе ${km("ru", roadM / 1000)}.` : ""}`, `Miradouro ${v.name}${pr.dem != null ? ` a ${m("pt", pr.dem)}` : ""}${pr.slope != null ? `, declive ${fmt(pr.slope, 0, "pt")}°` : ""}.${roadM != null ? ` Até à estrada mais próxima, ${km("pt", roadM / 1000)}.` : ""}`, `Viewpoint ${v.name}${pr.dem != null ? ` at ${m("en", pr.dem)}` : ""}${pr.slope != null ? `, slope ${fmt(pr.slope, 0, "en")}°` : ""}.${roadM != null ? ` Nearest road ${km("en", roadM / 1000)} away.` : ""}`),
        value: tri("Туристический и научный потенциал: обзорная точка для наблюдений и объяснения рельефа посетителям.", "Potencial turístico e científico: ponto de observação para explicar o relevo aos visitantes.", "Tourism and science potential: an overlook for observations and explaining the relief to visitors."),
        evidence, lat: v.lat, lon: v.lon, municipality: v.municipality, parish: v.parish, elevation: pr.dem, slope: pr.slope, score: 58 + Math.min(10, (pr.dem ?? 0) / 200),
      });
      roadInfo.push({ name: v.name!, lat: v.lat, lon: v.lon, dem: pr.dem, roadM, ele: null });
    }

    // ---------- дороги рядом с вершинами, ручьи вокруг гребней ----------
    for (const p of peakInfo.slice(0, 4)) {
      p.roadM = await nearestOf(p.lat, p.lon, ["road"], [0.005, 0.02, 0.06]);
    }
    for (const p of peakInfo.slice(0, 2)) {
      if (p.ele == null && p.dem == null) continue;
      const streams = await countNearby(p.lat, p.lon, ["stream"], 2000);
      if (streams < 3) continue;
      const h = p.ele ?? p.dem ?? 0;
      out.push({
        id: `spatial:streams:${p.id}`, category: "spatial", kind: "drainage", confidence: "confirmed",
        title: tri(`Вокруг вершины ${p.name}: ${streams} именованных ручьёв`, `Em volta do cume ${p.name}: ${streams} ribeiras com nome`, `Around ${p.name}: ${streams} named streams`),
        summary: tri(`В радиусе 2 км от вершины ${p.name} (${m("ru", h)}) геобаза насчитывает ${streams} водотоков с названиями в OpenStreetMap. Это согласуется с тем, что истоки ручьёв на острове приурочены к высоким гребням.`, `Num raio de 2 km do cume ${p.name} (${m("pt", h)}), a base geográfica conta ${streams} linhas de água com nome no OpenStreetMap. Isto é compatível com o facto de as nascentes da ilha se concentrarem nas cristas altas.`, `Within 2 km of ${p.name} (${m("en", h)}) the geo database counts ${streams} named watercourses in OpenStreetMap. That fits the island's streams rising along the high ridges.`),
        value: tri("Связь рельефа и стока: важно для охраны истоков, наблюдений за паводками и планирования троп.", "Relação entre relevo e escoamento: importante para proteger nascentes, observar cheias e planear trilhos.", "A relief-and-drainage link: relevant to protecting springs, watching flash floods and planning trails."),
        evidence: [
          ev(tri(`OpenStreetMap: подсчёт по геобазе двойника, в радиусе 2 км — ${streams} объектов waterway=river/stream с названиями.`, `OpenStreetMap: contagem na base geográfica do gémeo digital, num raio de 2 km — ${streams} objetos waterway=river/stream com nome.`, `OpenStreetMap: counted in the twin's geo database within 2 km — ${streams} named waterway=river/stream features.`), SOURCE.osm, nowIso()),
          ...(p.dem != null ? [ev(tri(`Модель рельефа: высота вершины ${m("ru", p.dem)}.`, `Modelo de relevo: altitude do cume ${m("pt", p.dem)}.`, `Terrain model: summit height ${m("en", p.dem)}.`), SOURCE.terrain, nowIso())] : []),
        ],
        lat: p.lat, lon: p.lon, elevation: p.dem, score: 60,
      });
    }
    abort(signal);

    // ---------- малоизученные места: далеко от дорог и нет статей рядом ----------
    const distant = [...peakInfo.slice(0, 3).map((p) => ({ name: p.name, lat: p.lat, lon: p.lon, dem: p.dem, roadM: p.roadM, kind: "вершина" as const })), ...roadInfo.slice(0, 2).map((v) => ({ name: v.name, lat: v.lat, lon: v.lon, dem: v.dem, roadM: v.roadM, kind: "смотровая точка" as const }))].filter((x) => x.roadM != null && x.roadM >= 700);
    let wikiChecked = 0;
    for (const d of distant.slice(0, 4)) {
      const near = await articlesNear(d.lat, d.lon, signal);
      wikiChecked++;
      if (!near.ok) {
        broke.add("wikipedia");
        continue;
      }
      done.add("wikipedia");
      if (near.titles.length > 0) continue;
      const kindRu = d.kind === "вершина" ? "Вершина" : "Смотровая точка";
      const kindPt = d.kind === "вершина" ? "Cume" : "Miradouro";
      const kindEn = d.kind === "вершина" ? "Summit" : "Viewpoint";
      out.push({
        id: `remote:${d.lat.toFixed(5)},${d.lon.toFixed(5)}`, category: "remoteness", kind: "remote-point", confidence: "hypothesis",
        title: tri(`${kindRu} ${d.name}: далеко от дорог и без статьи в энциклопедии`, `${kindPt} ${d.name}: longe das estradas e sem artigo na enciclopédia`, `${kindEn} ${d.name}: far from roads, no encyclopedia article`),
        summary: tri(`${kindRu} ${d.name}${d.dem != null ? ` (${m("ru", d.dem)})` : ""} находится в ${km("ru", (d.roadM ?? 0) / 1000)} от ближайшей дороги по расчёту на геобазе. Поиск статей Википедии в радиусе 1 км вокруг точки в проверенных языковых разделах результатов не дал. Двойник считает место малоизученным, но это вывод, а не установленный факт.`, `${kindPt} ${d.name}${d.dem != null ? ` (${m("pt", d.dem)})` : ""} está a ${km("pt", (d.roadM ?? 0) / 1000)} da estrada mais próxima, segundo cálculo sobre a base geográfica. A pesquisa de artigos da Wikipédia num raio de 1 km, nos idiomas verificados, não deu resultados. O gémeo digital considera o local pouco estudado, mas isso é uma conclusão, não um facto estabelecido.`, `${kindEn} ${d.name}${d.dem != null ? ` (${m("en", d.dem)})` : ""} lies ${km("en", (d.roadM ?? 0) / 1000)} from the nearest road, computed from the geo database. A search for Wikipedia articles within 1 km in the language editions checked found none. The digital twin treats the place as little studied, but that is a conclusion, not established fact.`),
        value: tri("Научный потенциал: наблюдения за погодой, флорой и эрозией в труднодоступной точке. Отсутствие статьи не означает отсутствия исследований: проверьте научные базы.", "Potencial científico: observação do tempo, da flora e da erosão num ponto de difícil acesso. A ausência de artigo não significa ausência de estudos: consulte bases científicas.", "Scientific potential: weather, flora and erosion observation at a hard-to-reach point. No encyclopedia article does not mean no research: check scientific databases."),
        evidence: [
          ev(tri(`Расчёт по геобазе двойника: расстояние до ближайшей дороги ${m("ru", d.roadM ?? 0)} (геометрия OpenStreetMap).`, `Cálculo sobre a base geográfica do gémeo digital: distância à estrada mais próxima ${m("pt", d.roadM ?? 0)} (geometria do OpenStreetMap).`, `Computed from the twin's geo database: ${m("en", d.roadM ?? 0)} to the nearest road (OpenStreetMap geometry).`), SOURCE.osm, nowIso()),
          ev(tri(`Википедия: поиск статей в радиусе 1 км на дату исследования не дал результатов в проверенных разделах.`, `Wikipédia: pesquisa de artigos num raio de 1 km na data do estudo sem resultados nos idiomas verificados.`, `Wikipedia: article search within 1 km on the study date returned nothing in the editions checked.`), SOURCE.wiki, nowIso()),
          ...(d.dem != null ? [ev(tri(`Модель рельефа: высота ${m("ru", d.dem)}.`, `Modelo de relevo: altitude ${m("pt", d.dem)}.`, `Terrain model: height ${m("en", d.dem)}.`), SOURCE.terrain, nowIso())] : []),
        ],
        lat: d.lat, lon: d.lon, elevation: d.dem, score: 55,
      });
    }

    // ---------- геология, пещеры и заброшенные объекты: отдельный источник, Overpass ----------
    let adminGeoms: Geometry[] = [];
    if (usedAdmin && scope.admin) adminGeoms = (await db.select({ geometry: geoFeatures.geometry }).from(geoFeatures).where(scope.admin)).map((r) => r.geometry);
    const box = overpassBox(t, adminGeoms);
    const ov = await overpass(box, signal);
    if (!ov.ok) {
      gaps.push({ area: "geology", text: tri("Геологические обнажения, пещеры, родники и заброшенные объекты: сервис Overpass API не ответил, поэтому эта часть территории не проверена. Это пробел в данных, а не отсутствие таких объектов.", "Afloramentos geológicos, grutas, nascentes e objetos abandonados: o serviço Overpass API não respondeu, por isso esta parte do território não foi verificada. É uma lacuna de dados, não a ausência destes objetos.", "Geological outcrops, caves, springs and abandoned objects: the Overpass API did not respond, so this part of the territory was not checked. This is a data gap, not an absence of such objects.") });
    } else {
      done.add("osm-overpass");
      const els = ov.elements
        .map((e) => ({ e, lat: e.lat ?? e.center?.lat, lon: e.lon ?? e.center?.lon }))
        .filter((x): x is { e: OsmEl; lat: number; lon: number } => typeof x.lat === "number" && typeof x.lon === "number");
      const shown: typeof els = [];
      const rank = (e: OsmEl) => (e.tags?.name ? 0 : 2) + (["arch", "cave_entrance", "geological", "hot_spring", "spring", "adit", "mineshaft"].includes(e.tags?.natural ?? e.tags?.man_made ?? "") ? 0 : 1);
      els.sort((a, b) => rank(a.e) - rank(b.e));
      for (const { e, lat, lon } of els) {
        if (shown.length >= 8) break;
        const tags = e.tags ?? {};
        const nat = tags.natural;
        const isGeo = ["arch", "cave_entrance", "cliff", "bare_rock", "scree", "ridge", "valley", "geological", "hot_spring", "spring", "rock", "stone", "sinkhole"].includes(nat ?? "") || !!tags.geological;
        const stateTag = Object.keys(tags).find((k) => ["abandoned", "disused", "ruins", "was"].some((p) => k === p || k.startsWith(p + ":")));
        const isAbandoned = !!stateTag || tags.landuse === "quarry" || ["adit", "mineshaft", "tailings", "spoil_heap"].includes(tags.man_made ?? "") || ["ruins", "mine", "archaeological_site"].includes(tags.historic ?? "");
        if (!isGeo && !isAbandoned) continue;
        if (tags.natural === "cliff" && !tags.name) continue;
        const url = `https://www.openstreetmap.org/${e.type}/${e.id}`;
        const tagList = Object.entries(tags).filter(([k]) => !["name", "source", "wikidata", "wikipedia", "note"].includes(k)).slice(0, 5).map(([k, v]) => `${k}=${v}`).join(", ");
        const name = tags.name;
        const pr = await probe(lat, lon);
        const label = isGeo ? (nat === "cave_entrance" ? { ru: "Пещера или вход в полость", pt: "Gruta ou entrada de cavidade", en: "Cave or cavity entrance" } : nat === "cliff" ? { ru: "Скальный обрыв", pt: "Escarpa rochosa", en: "Rock cliff" } : nat === "bare_rock" ? { ru: "Открытая скальная порода", pt: "Rocha exposta", en: "Bare rock" } : nat === "scree" ? { ru: "Осыпь", pt: "Pedreira solta", en: "Scree" } : nat === "arch" ? { ru: "Природная арка", pt: "Arco natural", en: "Natural arch" } : nat === "ridge" ? { ru: "Скальный гребень", pt: "Crista rochosa", en: "Rock ridge" } : nat === "spring" || nat === "hot_spring" ? { ru: "Источник", pt: "Nascente", en: "Spring" } : { ru: "Геологический объект", pt: "Objeto geológico", en: "Geological feature" }) : { ru: "Заброшенный или неиспользуемый объект", pt: "Objeto abandonado ou sem uso", en: "Abandoned or unused object" };
        const titleRu = name ? `${name}` : `${label.ru}, ${lat.toFixed(4)}, ${lon.toFixed(4)}`;
        const titlePt = name ? name : `${label.pt}, ${lat.toFixed(4)}, ${lon.toFixed(4)}`;
        const titleEn = name ? name : `${label.en}, ${lat.toFixed(4)}, ${lon.toFixed(4)}`;
        const confirmed = isGeo || !!stateTag || ["ruins", "mine", "archaeological_site"].includes(tags.historic ?? "");
        shown.push({ e, lat, lon });
        out.push({
          id: `geology:${e.type}/${e.id}`, category: isGeo ? "geology" : "abandoned", kind: isGeo ? "geological" : "abandoned", confidence: confirmed ? "confirmed" : "hypothesis",
          title: tri(titleRu, titlePt, titleEn),
          summary: tri(`${label.ru}${name ? ` ${name}` : ""} по данным OpenStreetMap: ${tagList}.${pr.dem != null ? ` Модель рельефа даёт высоту ${m("ru", pr.dem)}.` : ""}${isAbandoned && !confirmed ? " Состояние заброшенности в тегах не указано, поэтому объект отнесён к гипотезам." : ""}${isAbandoned && confirmed ? ` Заброшенность или неиспользование подтверждены тегом ${stateTag ?? "landuse/historic"}.` : ""} На месте объект не осматривался.`, `${label.pt}${name ? ` ${name}` : ""} segundo o OpenStreetMap: ${tagList}.${pr.dem != null ? ` O modelo de relevo dá ${m("pt", pr.dem)}.` : ""}${isAbandoned && !confirmed ? " O estado de abandono não está indicado nas etiquetas, por isso o objeto fica como hipótese." : ""}${isAbandoned && confirmed ? ` O abandono está confirmado pela etiqueta ${stateTag ?? "landuse/historic"}.` : ""} O local não foi inspecionado.`, `${label.en}${name ? ` ${name}` : ""} per OpenStreetMap: ${tagList}.${pr.dem != null ? ` The terrain model gives ${m("en", pr.dem)}.` : ""}${isAbandoned && !confirmed ? " The tags do not state that it is abandoned, so the object is marked as a hypothesis." : ""}${isAbandoned && confirmed ? ` Abandonment is confirmed by the ${stateTag ?? "landuse/historic"} tag.` : ""} The site has not been inspected.`),
          value: isGeo ? tri("Геологическое наследие: возможная ценность для науки и геотуризма. Состояние и безопасность подхода требуют осмотра на месте.", "Património geológico: possível valor científico e geoturístico. O estado e a segurança do acesso exigem inspeção no local.", "Geological heritage: possible value for science and geotourism. Condition and approach safety need an on-site check.") : tri("Возможность повторного использования площадки или объекта. Права, состояние конструкций и доступность не подтверждены.", "Possibilidade de reutilizar o local ou o objeto. Direitos, estado das estruturas e acesso não estão confirmados.", "Possibility of reusing the site or structure. Rights, structural condition and access are not confirmed."),
          evidence: [ev(tri(`OpenStreetMap (Overpass API): объект ${e.type}/${e.id}, теги: ${tagList || "без тегов"}.`, `OpenStreetMap (Overpass API): objeto ${e.type}/${e.id}, etiquetas: ${tagList || "sem etiquetas"}.`, `OpenStreetMap (Overpass API): ${e.type}/${e.id}, tags: ${tagList || "no tags"}.`), { ...SOURCE.overpass, url }, nowIso()), ...(pr.dem != null ? [ev(tri(`Модель рельефа на дату исследования: ${m("ru", pr.dem)} над морем.`, `Modelo de relevo na data do estudo: ${m("pt", pr.dem)} acima do mar.`, `Terrain model on the study date: ${m("en", pr.dem)} above sea level.`), SOURCE.terrain, nowIso())] : [])],
          lat, lon, elevation: pr.dem, slope: pr.slope, score: confirmed ? 60 : 48,
        });
      }
      if (!els.length)
        gaps.push({ area: "geology", text: tri("В запрошенной области Overpass вернул ноль объектов с тегами геологии, пещер или заброшенности. Это результат по одному источнику, а не доказательство отсутствия таких объектов.", "Na área pedida, o Overpass devolveu zero objetos com etiquetas de geologia, grutas ou abandono. É o resultado de uma fonte, não prova da ausência destes objetos.", "In the requested area Overpass returned no objects tagged as geology, caves or abandonment. That is one source's result, not proof that such objects do not exist.") });
    }

    if (landcoverMissed)
      gaps.push({ area: "irig-landcover", text: tri("Официальная карта землепользования iRIG для части охраняемых территорий не ответила; класс земли в этих точках не проверен.", "A carta oficial de ocupação do solo do iRIG não respondeu para parte das áreas protegidas; a classe do solo nesses pontos não foi verificada.", "The official iRIG land cover map did not respond for some protected areas; the land class at those points was not checked.") });
    if (broke.has("terrain")) gaps.push({ area: "terrain", text: tri("Модель рельефа отвечала не для всех точек: высоты и уклоны проверены частично.", "O modelo de relevo não respondeu para todos os pontos: altitudes e declives foram verificados em parte.", "The terrain model did not answer for every point: heights and slopes were only partly checked.") });
    if (broke.has("wikipedia")) gaps.push({ area: "wikipedia", text: tri("Поиск статей Википедии рядом с частью точек не выполнен из-за ошибки сервиса; выводы о малоизученности сделаны только там, где поиск ответил.", "A pesquisa de artigos da Wikipédia perto de alguns pontos falhou; as conclusões sobre falta de estudos só foram tiradas onde a pesquisa respondeu.", "The Wikipedia article search near some points failed; conclusions about lack of study were drawn only where the search answered.") });

    // ---------- сохранение ----------
    const now = new Date();
    for (const d of out) {
      const row = {
        id: d.id, category: d.category, kind: d.kind, confidence: d.confidence, title: d.title, summary: d.summary, value: d.value, evidence: d.evidence,
        sourceIds: [...new Set(d.evidence.map((e) => e.sourceId))], lat: d.lat, lon: d.lon, island: islandOf(d.lat, d.lon), municipality: d.municipality ?? null, parish: d.parish ?? null,
        elevation: d.elevation ?? null, slope: d.slope ?? null, aspect: d.aspect ?? null, lengthM: d.lengthM ?? null, areaM2: d.areaM2 ?? null, score: Math.round(d.score), lastRunId: runId, checkedAt: now,
      };
      const { id: _id, ...upd } = row;
      void _id;
      await db.insert(discoveries).values({ ...row, firstRunId: runId }).onConflictDoUpdate({ target: discoveries.id, set: { ...upd, firstRunId: sql`${discoveries.firstRunId}` } });
    }
    const rows = out.length ? await db.select().from(discoveries).where(inArray(discoveries.id, out.map((d) => d.id))) : [];

    // Подтверждённые открытия становятся знанием двойника: с источником, датой и ссылкой.
    const confirmed = rows.filter((r) => r.confidence === "confirmed").slice(0, 14);
    if (confirmed.length)
      await addFacts(confirmed.map((r) => ({ subjectId: `disc:${r.id}`, text: `${r.title.ru}: ${r.summary.ru}`.slice(0, 900), lang: "ru" as const, sourceId: r.evidence[0]?.sourceId ?? "osm-geodata", sourceName: r.evidence[0]?.sourceName ?? "Двойник", sourceUrl: r.evidence[0]?.url ?? OSM_URL, observedAt: now, runId: input.jobId ?? runId }))).catch((e) => console.error("[discovery] знание", e));

    const ordered = [...rows].sort((a, b) => b.score - a.score || a.title.ru.localeCompare(b.title.ru));
    const byCategory: Record<string, number> = {};
    for (const r of ordered) byCategory[r.category] = (byCategory[r.category] ?? 0) + 1;
    const counts = { total: ordered.length, confirmed: ordered.filter((r) => r.confidence === "confirmed").length, hypothesis: ordered.filter((r) => r.confidence === "hypothesis").length, byCategory };
    const sources: SourceNote[] = Object.values(SOURCE)
      .filter((s, i, all) => all.findIndex((x) => x.id === s.id) === i)
      .map((s): SourceNote => ({ id: s.id, name: s.name, url: s.url, status: broke.has(s.id) && !done.has(s.id) ? "failed" : "ok" }))
      .filter((s) => done.has(s.id) || broke.has(s.id));
    const finishedAt = new Date();
    await db.update(discoveryRuns).set({ status: "done", finishedAt, counts, gaps, sources }).where(eq(discoveryRuns.id, runId));
    await log("ok", "discovery", `Исследование: ${t.name}. Объектов ${counts.total}, подтверждено ${counts.confirmed}, гипотез ${counts.hypothesis}, пробелов данных ${gaps.length}`, { runId, ...byCategory });
    return { runId, territory: t, label: scope.label, startedAt: startedAt.toISOString(), finishedAt: finishedAt.toISOString(), counts, discoveries: ordered, gaps, sources };
  } catch (e) {
    await db.update(discoveryRuns).set({ status: "failed", finishedAt: new Date() }).where(eq(discoveryRuns.id, runId)).catch(() => {});
    throw e;
  }
}

/** Список открытий для интерфейса и карты. */
export async function listDiscoveries(o: { map?: boolean; category?: string | null; confidence?: string | null; limit?: number } = {}) {
  const where: ReturnType<typeof eq>[] = [];
  if (o.category) where.push(eq(discoveries.category, o.category));
  if (o.confidence) where.push(eq(discoveries.confidence, o.confidence));
  const rows = await db
    .select()
    .from(discoveries)
    .where(where.length ? and(...where) : undefined)
    .orderBy(desc(discoveries.score), desc(discoveries.checkedAt))
    .limit(Math.min(o.limit ?? 200, 500));
  return rows;
}

export async function getDiscovery(id: string) {
  const [row] = await db.select().from(discoveries).where(eq(discoveries.id, id));
  return row ?? null;
}

export async function latestDiscoveryRun() {
  const [row] = await db.select().from(discoveryRuns).orderBy(desc(discoveryRuns.id)).limit(1);
  return row ?? null;
}

export async function runsFor(limit = 8) {
  return db.select().from(discoveryRuns).orderBy(desc(discoveryRuns.id)).limit(limit);
}

/** Запускает исследование территории в фоне через общую очередь задач. */
export async function enqueueDiscovery(territory: Territory, trigger = "ui") {
  const [job] = await db.insert(researchJobs).values({ kind: "discover", params: { territory, trigger } }).returning({ id: researchJobs.id });
  return job.id;
}

export { CATEGORY_LABEL };
export const sinceDate = (days: number) => new Date(Date.now() - days * 864e5);
export const recentDiscoveries = (limit = 4) => db.select().from(discoveries).where(gte(discoveries.checkedAt, sinceDate(60))).orderBy(desc(discoveries.checkedAt), desc(discoveries.score)).limit(limit);
