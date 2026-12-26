import { createHash } from "node:crypto";
import { eq, gte, lte, sql, and, desc, isNotNull } from "drizzle-orm";
import type { Geometry, Position } from "geojson";
import { PNG } from "pngjs";
import { db } from "@/db";
import { geoFeatures, simulations } from "@/db/schema";
import { tri, type Tri } from "@/lib/ai/phrases";
import { buildingTile } from "@/lib/buildings";
import { getJson } from "@/lib/connectors/live";
import { liveBundle } from "@/lib/connectors/runtime";
import { elevationAt, slopeAt } from "@/lib/geo/dem";
import { bboxOf, haversine, inGeometry, islandOf, ISLANDS, linesOf, nearestOnGeometry, ringArea } from "@/lib/geo/util";
import type { Territory } from "@/lib/types";

/**
 * Движок сценариев. Все расчёты — сценарные оценки по документированным моделям и открытым данным, а не прогноз.
 * Рельеф: EU-DEM через Terrain Tiles. Сток: SCS Curve Number. Паводок: SCS-CN + Маннинг для русла.
 * Инсоляция: геометрия Солнца для широты и склона. Засуха: архив Open-Meteo (ERA5) как норма. Пожар: прокси по измерениям IPMA.
 */
export type ScenarioId = "rain" | "drought" | "solar" | "fire" | "road";
export const SCENARIOS: ScenarioId[] = ["rain", "drought", "solar", "fire", "road"];
export interface SimOverlay {
  bbox: [number, number, number, number];
  image: string;
  legend: { color: string; label: Tri }[];
}
export interface SimSource {
  id: string;
  name: string;
  url: string;
  observedAt: string | null;
}
export interface SimResult {
  id: string;
  scenario: ScenarioId;
  title: string;
  createdAt: string;
  territory: Territory;
  params: Record<string, unknown>;
  lines: Tri[];
  uncertainty: Tri[];
  limits: Tri[];
  sources: SimSource[];
  numbers: Record<string, number | string | null>;
  overlay?: SimOverlay;
}

const SRC = {
  terrain: { id: "terrain", name: "Terrain Tiles, EU-DEM (модель рельефа)", url: "https://registry.opendata.aws/terrain-tiles/" },
  osm: { id: "osm-geodata", name: "OpenStreetMap (геобаза двойника)", url: "https://www.openstreetmap.org/" },
  archive: { id: "openmeteo-archive", name: "Архив Open-Meteo (ERA5)", url: "https://open-meteo.com/en/docs/historical-weather-api" },
  ipma: { id: "ipma-observations", name: "Метеостанции IPMA", url: "https://api.ipma.pt/" },
  admin: { id: "irig-admin", name: "iRIG Madeira, границы BARAM 2020", url: "https://irig.madeira.gov.pt/" },
} as const;
const src = (s: { id: string; name: string; url: string }, observedAt: string | null = null): SimSource => ({ ...s, observedAt });

// ---------- сетка по рельефу ----------

interface Grid {
  rows: number;
  cols: number;
  w: number;
  s: number;
  e: number;
  n: number;
  cellW: number;
  cellH: number;
  elev: Float32Array;
  slope: Float32Array; // градусы
  aspect: Float32Array; // направление склона вниз, градусы от севера
}
const inside = (g: Grid, i: number, j: number) => i >= 0 && j >= 0 && i < g.rows && j < g.cols;
const cellOf = (g: Grid, lat: number, lon: number) => {
  const j = Math.min(g.cols - 1, Math.max(0, Math.floor(((lon - g.w) / (g.e - g.w)) * g.cols)));
  const i = Math.min(g.rows - 1, Math.max(0, Math.floor(((g.n - lat) / (g.n - g.s)) * g.rows)));
  return i * g.cols + j;
};
const centerOf = (g: Grid, idx: number): [number, number] => {
  const i = Math.floor(idx / g.cols);
  const j = idx % g.cols;
  return [g.n - ((i + 0.5) / g.rows) * (g.n - g.s), g.w + ((j + 0.5) / g.cols) * (g.e - g.w)];
};
const metresPerCell = (g: Grid) => {
  const midLat = (g.s + g.n) / 2;
  const dy = ((g.n - g.s) / g.rows) * 111320;
  const dx = ((g.e - g.w) / g.cols) * 111320 * Math.cos((midLat * Math.PI) / 180);
  return { dx, dy, area: dx * dy };
};

async function buildGrid(bbox: [number, number, number, number], maxCells = 84): Promise<Grid> {
  const [w, s, e, n] = bbox;
  const midLat = (s + n) / 2;
  const spanX = (e - w) * Math.cos((midLat * Math.PI) / 180);
  const spanY = n - s;
  const cols = Math.max(16, Math.min(maxCells, Math.round(maxCells * Math.min(1, spanX / spanY || 1))));
  const rows = Math.max(16, Math.min(maxCells, Math.round(maxCells * Math.min(1, spanY / spanX || 1))));
  const elev = new Float32Array(rows * cols);
  const stepLat = (n - s) / rows;
  const stepLon = (e - w) / cols;
  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols; j++) {
      const lat = n - (i + 0.5) * stepLat;
      const lon = w + (j + 0.5) * stepLon;
      try {
        elev[i * cols + j] = await elevationAt(lat, lon);
      } catch {
        elev[i * cols + j] = NaN;
      }
    }
  }
  const slope = new Float32Array(rows * cols);
  const aspect = new Float32Array(rows * cols);
  const { dx, dy } = metresPerCell({ rows, cols, w, s, e, n, cellW: stepLon, cellH: stepLat, elev, slope, aspect });
  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols; j++) {
      const k = i * cols + j;
      if (!Number.isFinite(elev[k])) continue;
      const l = inside({ rows, cols } as Grid, i, j - 1) ? elev[k - 1] : elev[k];
      const r = inside({ rows, cols } as Grid, i, j + 1) ? elev[k + 1] : elev[k];
      const u = i > 0 ? elev[k - cols] : elev[k];
      const d = i < rows - 1 ? elev[k + cols] : elev[k];
      const e = (Number.isFinite(r) && Number.isFinite(l) ? r - l : 0) / (2 * dx);
      const n0 = (Number.isFinite(u) && Number.isFinite(d) ? u - d : 0) / (2 * dy);
      slope[k] = (Math.atan(Math.hypot(e, n0)) * 180) / Math.PI;
      // Азимут направления вниз по склону (от севера по часовой): вектор стока = (-e, -n).
      aspect[k] = ((Math.atan2(-e, -n0) * 180) / Math.PI + 360) % 360;
    }
  }
  return { rows, cols, w, s, e, n, cellW: stepLon, cellH: stepLat, elev, slope, aspect };
}

/** Направление стока D8, накопление и водосбор выше заданной точки. */
function flow(g: Grid) {
  const N = g.rows * g.cols;
  const { dx, dy } = metresPerCell(g);
  // Индексы ячеек больше 127, поэтому нужен Int32Array: Int8Array переполнялся и рвал сеть стока.
  const dir = new Int32Array(N).fill(-1);
  const NB: [number, number][] = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
  for (let i = 0; i < g.rows; i++) {
    for (let j = 0; j < g.cols; j++) {
      const k = i * g.cols + j;
      if (!Number.isFinite(g.elev[k])) continue;
      let best = -1;
      let bestDrop = 0;
      for (let n = 0; n < 8; n++) {
        const ni = i + NB[n][0];
        const nj = j + NB[n][1];
        if (ni < 0 || nj < 0 || ni >= g.rows || nj >= g.cols) continue;
        const nk = ni * g.cols + nj;
        if (!Number.isFinite(g.elev[nk])) continue;
        const dist = Math.hypot(NB[n][0] * dy, NB[n][1] * dx);
        const drop = (g.elev[k] - g.elev[nk]) / dist;
        if (drop > bestDrop) {
          bestDrop = drop;
          best = nk;
        }
      }
      dir[k] = best;
    }
  }
  const acc = new Int32Array(N).fill(1);
  const order = Array.from({ length: N }, (_, k) => k).sort((a, b) => g.elev[b] - g.elev[a]);
  for (const k of order) {
    const d = dir[k];
    if (d >= 0) acc[d] += acc[k];
  }
  const up: number[][] = Array.from({ length: N }, () => []);
  for (let k = 0; k < N; k++) if (dir[k] >= 0) up[dir[k]].push(k);
  return { dir, acc, up, order };
}

function catchmentOf(g: Grid, up: number[][], outlet: number) {
  const mask = new Uint8Array(g.rows * g.cols);
  const stack = [outlet];
  mask[outlet] = 1;
  while (stack.length) {
    const k = stack.pop()!;
    for (const u of up[k]) {
      if (!mask[u]) {
        mask[u] = 1;
        stack.push(u);
      }
    }
  }
  return mask;
}

// ---------- изображение для карты ----------

function heatmap(paint: (x: number, y: number) => [number, number, number, number] | null, w: number, h: number): string {
  const png = new PNG({ width: w, height: h });
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const c = paint(x, y);
      const i = (y * w + x) * 4;
      if (!c) {
        png.data[i + 3] = 0;
        continue;
      }
      png.data[i] = c[0];
      png.data[i + 1] = c[1];
      png.data[i + 2] = c[2];
      png.data[i + 3] = c[3];
    }
  }
  return `data:image/png;base64,${PNG.sync.write(png).toString("base64")}`;
}
const mix = (a: number[], b: number[], t: number, alpha: number): [number, number, number, number] => [Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t), Math.round(a[2] + (b[2] - a[2]) * t), Math.round(alpha)];

// ---------- общие помощники ----------

async function nearestNamedStream(t: Territory) {
  const by = (w: ReturnType<typeof eq> | ReturnType<typeof sql>) =>
    db
      .select({ id: geoFeatures.id, name: geoFeatures.name, geometry: geoFeatures.geometry, lengthM: geoFeatures.lengthM })
      .from(geoFeatures)
      .where(and(eq(geoFeatures.kind, "stream"), isNotNull(geoFeatures.name), w))
      .orderBy(desc(geoFeatures.lengthM))
      .limit(10);
  let rows = t.kind === "municipality" ? await by(eq(geoFeatures.municipality, t.name)) : t.kind === "island" ? await by(eq(geoFeatures.island, t.id)) : await by(sql`abs(${geoFeatures.lat} - ${t.lat}::float8) < 0.06 and abs(${geoFeatures.lon} - ${t.lon}::float8) < 0.06`);
  // В муниципалитете может не быть длинных именованных ручьёв: тогда берём остров целиком.
  if (!rows.length && t.kind !== "archipelago") rows = await by(eq(geoFeatures.island, islandOf(t.lat, t.lon)));
  let best: { name: string; id: string; outlet: [number, number]; outletM: number; bbox: [number, number, number, number]; lengthM: number } | null = null;
  for (const r of rows) {
    if ((r.lengthM ?? 0) < 900) continue;
    const all = linesOf(r.geometry).flat();
    if (all.length < 2) continue;
    // Промеры по всей линии; створ — самая низкая закартированная точка русла.
    const step = Math.max(1, Math.floor(all.length / 60));
    const pts = all.filter((_, i) => i % step === 0 || i === all.length - 1);
    let lowPt: [number, number] = [pts[0][0], pts[0][1]];
    let low = Infinity;
    for (const p of pts) {
      const h = await elevationAt(p[1], p[0]).catch(() => NaN);
      if (Number.isFinite(h) && h < low) {
        low = h;
        lowPt = [p[0], p[1]];
      }
    }
    if (!Number.isFinite(low)) continue;
    if (!best || low < best.outletM) {
      const b = bboxOf(r.geometry);
      best = { name: r.name!, id: r.id, outlet: lowPt, outletM: low, bbox: [Math.min(b.minLon, lowPt[0] - 0.012), Math.min(b.minLat, lowPt[1] - 0.012), Math.max(b.maxLon, lowPt[0] + 0.012), Math.max(b.maxLat, lowPt[1] + 0.012)], lengthM: r.lengthM ?? 0 };
    }
  }
  return best;
}

async function roadsIn(bbox: [number, number, number, number]) {
  const [w, s, e, n] = bbox;
  return db
    .select({ id: geoFeatures.id, name: geoFeatures.name, subkind: geoFeatures.subkind, geometry: geoFeatures.geometry })
    .from(geoFeatures)
    .where(and(eq(geoFeatures.kind, "road"), gte(geoFeatures.maxLon, w), lte(geoFeatures.minLon, e), gte(geoFeatures.maxLat, s), lte(geoFeatures.minLat, n)))
    .limit(700);
}

/** Крупные рамочные статусы и морские акватории не годятся для исключения клеток суши. */
const MARINE = /cet[áa]ceos|marinh|mar[ií]tim|marine|oceano|tartaruga|golfinh|baleia/i;
async function protectedIn(bbox: [number, number, number, number]) {
  const [w, s, e, n] = bbox;
  const rows = await db
    .select({ name: geoFeatures.name, geometry: geoFeatures.geometry })
    .from(geoFeatures)
    .where(and(eq(geoFeatures.kind, "protected"), isNotNull(geoFeatures.name), gte(geoFeatures.maxLon, w), lte(geoFeatures.minLon, e), gte(geoFeatures.maxLat, s), lte(geoFeatures.minLat, n)))
    .limit(40);
  return rows
    .map((r) => ({ name: r.name!, geometry: r.geometry as Geometry }))
    .filter((r) => !MARINE.test(r.name))
    // Рамочные статусы вроде «Parque Natural da Madeira» покрывают пол-острова; их учитывает управляющая организация, а не сценарий.
    .filter((r) => linesOf(r.geometry).reduce((s, ring) => s + ringArea(ring), 0) < 300e6);
}

async function save(scenario: ScenarioId, title: string, territory: Territory, params: Record<string, unknown>, r: Omit<SimResult, "id" | "scenario" | "title" | "createdAt" | "territory" | "params">): Promise<SimResult> {
  const createdAt = new Date();
  const id = `sim_${createHash("sha1").update(JSON.stringify([scenario, params, territory.id, createdAt.toISOString()])).digest("hex").slice(0, 12)}`;
  const full: SimResult = { id, scenario, title, createdAt: createdAt.toISOString(), territory, params, ...r };
  const { overlay: _ov, ...stored } = full;
  void _ov;
  await db.insert(simulations).values({ id, scenario, title, territory: territory as unknown as Record<string, unknown>, params, result: stored as unknown as Record<string, unknown>, createdAt });
  return full;
}

export async function listSimulations(limit = 30) {
  const rows = await db.select().from(simulations).orderBy(desc(simulations.createdAt)).limit(limit);
  return rows.map((r) => ({ id: r.id, scenario: r.scenario as ScenarioId, title: r.title, createdAt: r.createdAt.toISOString(), territory: r.territory as unknown as Territory, params: r.params as Record<string, unknown>, result: r.result as unknown as Omit<SimResult, "overlay"> }));
}
export async function getSimulation(id: string) {
  const [r] = await db.select().from(simulations).where(eq(simulations.id, id));
  return r ? { id: r.id, scenario: r.scenario as ScenarioId, title: r.title, createdAt: r.createdAt.toISOString(), territory: r.territory as unknown as Territory, params: r.params as Record<string, unknown>, result: r.result as unknown as Omit<SimResult, "overlay"> } : null;
}

// ---------- сценарий сильных осадков ----------

const CN: Record<string, number> = { forest: 60, mixed: 78, urban: 88 };
const SURFACE: Record<string, Tri> = {
  forest: tri("лес и лаурисилва, CN 60", "floresta e laurissilva, CN 60", "forest and laurissilva, CN 60"),
  mixed: tri("смешанные склоны, сады и пригород, CN 78", "encostas mistas, quintas e subúrbio, CN 78", "mixed slopes, gardens and suburb, CN 78"),
  urban: tri("плотная застройка, CN 88", "edificado denso, CN 88", "dense built-up area, CN 88"),
};

export async function runRain(t: Territory, p: { mm?: number; hours?: number; surface?: string; basin?: string }): Promise<SimResult> {
  const P = Math.min(500, Math.max(10, Number(p.mm) || 100));
  const hours = Math.min(96, Math.max(1, Number(p.hours) || 24));
  const surface = p.surface && p.surface in CN ? p.surface : "mixed";
  const cn = CN[surface];
  const st = await nearestNamedStream(t);
  if (!st) throw new Error("В этой территории не найдено именованного водотока для расчёта бассейна. Выберите муниципалитет или остров Мадейра.");
  const g = await buildGrid(st.bbox, 84);
  const fl = flow(g);
  // Привязка створа к линии стока сетки: среди ячеек рядом с низшей точкой русла берём самую многоводную.
  const near = cellOf(g, st.outlet[1], st.outlet[0]);
  let outlet = near;
  let bestAcc = -1;
  for (let di = -4; di <= 4; di++) {
    for (let dj = -4; dj <= 4; dj++) {
      const i = Math.floor(near / g.cols) + di;
      const j = (near % g.cols) + dj;
      if (i < 0 || j < 0 || i >= g.rows || j >= g.cols) continue;
      const k = i * g.cols + j;
      if (!Number.isFinite(g.elev[k])) continue;
      if (fl.acc[k] > bestAcc || (fl.acc[k] === bestAcc && g.elev[k] < g.elev[outlet])) {
        bestAcc = fl.acc[k];
        outlet = k;
      }
    }
  }
  const outp = centerOf(g, outlet);
  const mask = catchmentOf(g, fl.up, outlet);
  const { area: cellArea, dx, dy } = metresPerCell(g);
  const cells: number[] = [];
  for (let k = 0; k < mask.length; k++) if (mask[k]) cells.push(k);
  const A = (cells.length * cellArea) / 1e6;

  // SCS-CN: эффективный сток
  const S = 25400 / cn - 254;
  const runoff = P > 0.2 * S ? ((P - 0.2 * S) ** 2) / (P + 0.8 * S) : 0;
  // Самая длинная линия стока до замыкающего створа и время добегания по Кирпичу
  const distTo = new Float32Array(g.rows * g.cols).fill(-1);
  let L = 0;
  let top = outlet;
  for (const k of [...fl.order].reverse()) {
    if (!mask[k]) continue;
    const d = fl.dir[k];
    if (k === outlet) distTo[k] = 0;
    else if (d >= 0 && distTo[d] >= 0) distTo[k] = distTo[d] + Math.hypot(dx, dy);
    if (distTo[k] > L) {
      L = distTo[k];
      top = k;
    }
  }
  const drop = Math.max(1, (g.elev[top] || 0) - (g.elev[outlet] || 0));
  const slopeCh = Math.max(0.005, (g.slope[outlet] || 1) * Math.PI / 180);
  const tcMin = Math.max(5, 0.0195 * Math.pow(Math.max(L, 100), 0.77) * Math.pow(drop / Math.max(L, 100), -0.385));
  const tp = Math.max(0.15, (0.67 * tcMin) / 60);
  const qp = (0.208 * A * runoff) / tp; // м³/с, SCS треугольный гидрограф
  // Маннинг для русла шириной 10 м (допущение): Q = (1/n) * W * h^(5/3) * sqrt(S)
  const W = 10;
  const n = 0.045;
  const hFlood = Math.min(8, Math.pow((qp * n) / (W * Math.sqrt(slopeCh)), 0.6));
  // Зона подтопления — долина ниже створа: русло по линии стока от створа вниз до края сетки
  // и прилегающие ячейки, чья высота не выше отметки русла плюс расчётная глубина.
  const floodLevel = (g.elev[outlet] || 0) + hFlood;
  const channel = new Map<number, number>();
  const seen = new Set<number>();
  let cur = outlet;
  for (let step = 0; step < 400 && cur >= 0 && !seen.has(cur); step++) {
    seen.add(cur);
    if (Number.isFinite(g.elev[cur])) channel.set(cur, g.elev[cur]);
    const d = fl.dir[cur];
    if (d < 0) break;
    cur = d;
  }
  const isFlood = (k: number, h: number) => {
    if (!Number.isFinite(g.elev[k])) return false;
    const c0 = channel.get(k);
    if (c0 != null) return true;
    const i = Math.floor(k / g.cols);
    const j = k % g.cols;
    for (let di = -1; di <= 1; di++) {
      for (let dj = -1; dj <= 1; dj++) {
        const ni = i + di;
        const nj = j + dj;
        if (ni < 0 || nj < 0 || ni >= g.rows || nj >= g.cols || (!di && !dj)) continue;
        const c = channel.get(ni * g.cols + nj);
        if (c != null && g.elev[k] <= c + h) return true;
      }
    }
    return false;
  };
  const flood = (k: number) => isFlood(k, hFlood);
  let floodCells = 0;
  for (let k = 0; k < g.rows * g.cols; k++) if (flood(k)) floodCells++;
  const floodArea = (floodCells * cellArea) / 1e6;

  // Что попадает в зону: дороги (по геометрии OpenStreetMap) и здания (слой z14)
  let roadKm = 0;
  const roadNames = new Set<string>();
  for (const r of await roadsIn(st.bbox)) {
    for (const line of linesOf(r.geometry)) {
      if (line.length < 2) continue;
      for (let i = 1; i < line.length; i++) {
        const a = line[i - 1];
        const b = line[i];
        const segLen = haversine(a[1], a[0], b[1], b[0]);
        const steps = Math.max(1, Math.ceil(segLen / 40));
        for (let s = 0; s < steps; s++) {
          const u = (s + 0.5) / steps;
          const lat = a[1] + (b[1] - a[1]) * u;
          const lon = a[0] + (b[0] - a[0]) * u;
          if (lat < g.s || lat > g.n || lon < g.w || lon > g.e) continue;
          if (flood(cellOf(g, lat, lon))) {
            roadKm += segLen / steps / 1000;
            if (r.name) roadNames.add(r.name);
          }
        }
      }
    }
  }
  let affectedBuildings = 0;
  let tileBuildings = 0;
  const n14 = 2 ** 14;
  const tx = (lon: number) => Math.floor(((lon + 180) / 360) * n14);
  const ty = (lat: number) => Math.floor(((0.5 - Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) / (2 * Math.PI)) * n14));
  for (let y = ty(g.n); y <= ty(g.s); y++) {
    for (let x = tx(g.w); x <= tx(g.e); x++) {
      try {
        const tile = await buildingTile(x, y);
        for (const b of tile.buildings) {
          const lat = b.r.slice(0, -1).reduce((s, q) => s + q[1], 0) / Math.max(1, b.r.length - 1);
          const lon = b.r.slice(0, -1).reduce((s, q) => s + q[0], 0) / Math.max(1, b.r.length - 1);
          if (lat < g.s || lat > g.n || lon < g.w || lon > g.e) continue;
          tileBuildings++;
          if (flood(cellOf(g, lat, lon))) affectedBuildings++;
        }
      } catch {
        /* тайл недоступен: здания не считаем */
      }
    }
  }
  // Неопределённость: прочность грунта/покрова ±8 CN и глубина осадков ±25 %
  const qpAt = (pp: number, c: number) => {
    const s2 = 25400 / c - 254;
    const q2 = pp > 0.2 * s2 ? ((pp - 0.2 * s2) ** 2) / (pp + 0.8 * s2) : 0;
    return (0.208 * A * q2) / tp;
  };
  const qpLow = qpAt(P * 0.75, cn - 8);
  const qpHigh = qpAt(P * 1.25, cn + 8);
  const hAt = (q: number) => Math.min(8, Math.pow((q * n) / (W * Math.sqrt(slopeCh)), 0.6));
  const areaAt = (h: number) => {
    let c = 0;
    for (let k = 0; k < g.rows * g.cols; k++) if (isFlood(k, h)) c++;
    return (c * cellArea) / 1e6;
  };

  const overlay: SimOverlay = {
    bbox: [g.w, g.s, g.e, g.n],
    image: heatmap((x, y) => {
      const k = y * g.cols + x;
      if (flood(k)) return [236, 122, 62, 220];
      if (!mask[k]) return null;
      return [120, 200, 230, 62];
    }, g.cols, g.rows),
    legend: [
      { color: "#ec7a3e", label: tri("зона затопления и подтопления (оценка)", "zona de inundação (estimativa)", "flood-prone zone (estimate)") },
      { color: "#78c8e6", label: tri("водосбор выше створа", "bacia a montante", "catchment above the outlet") },
    ],
  };
  const now = new Date().toISOString();
  const lines: Tri[] = [
    tri(`Сценарий: ${P} мм осадков за ${hours} ч над водосбором ручья ${st.name} (замыкающий створ ${outp[1].toFixed(4)}, ${outp[0].toFixed(4)}).`, `Cenário: ${P} mm de chuva em ${hours} h sobre a bacia da ribeira ${st.name} (secção ${outp[1].toFixed(4)}, ${outp[0].toFixed(4)}).`, `Scenario: ${P} mm of rain over ${hours} h on the catchment of ${st.name} (outlet ${outp[1].toFixed(4)}, ${outp[0].toFixed(4)}).`),
    tri(`Створ привязан к линии стока сетки у низшей закартированной точки русла (высота ${st.outletM.toFixed(0)} м).${st.outletM > 30 ? " Нижнее течение в OpenStreetMap не продолжается до моря, поэтому расчёт относится к верхней части бассейна." : ""}`, `A secção de fecho é o ponto mais baixo do leito cartografado, a ${st.outletM.toFixed(0)} m.${st.outletM > 30 ? " O troço inferior não continua até ao mar no OpenStreetMap, por isso o cálculo refere-se à parte superior da bacia." : ""}`, `The outlet is the lowest mapped point of the channel, at ${st.outletM.toFixed(0)} m.${st.outletM > 30 ? " The lower reach does not continue to the sea in OpenStreetMap, so the calculation covers the upper catchment." : ""}`),
    tri(`Площадь водосбора по модели рельефа: ${A.toFixed(1)} км² (${cells.length} клеток сетки по ${Math.round(dx)}×${Math.round(dy)} м).`, `Área da bacia pelo modelo de relevo: ${A.toFixed(1)} km² (${cells.length} células de ${Math.round(dx)}×${Math.round(dy)} m).`, `Catchment area from the terrain model: ${A.toFixed(1)} km² (${cells.length} cells of ${Math.round(dx)}×${Math.round(dy)} m).`),
    tri(`Эффективный сток по методу SCS-CN (${SURFACE[surface].ru}): ${runoff.toFixed(1)} мм. Время добегания по Кирпичу ${tcMin.toFixed(0)} мин, длина главной линии стока ${(L / 1000).toFixed(1)} км, перепад ${drop.toFixed(0)} м.`, `Escoamento efectivo pelo método SCS-CN (${SURFACE[surface].pt}): ${runoff.toFixed(1)} mm. Tempo de concentração de Kirpich ${tcMin.toFixed(0)} min, linha de escoamento ${(L / 1000).toFixed(1)} km, desnível ${drop.toFixed(0)} m.`, `Effective runoff by SCS-CN (${SURFACE[surface].en}): ${runoff.toFixed(1)} mm. Kirpich time of concentration ${tcMin.toFixed(0)} min, main flow path ${(L / 1000).toFixed(1)} km, drop ${drop.toFixed(0)} m.`),
    tri(`Пиковый расход по треугольному гидрографу SCS: ${qp.toFixed(1)} м³/с. Оценка глубины в русле по Маннингу (ширина 10 м, шероховатость 0,045): ${hFlood.toFixed(2)} м.`, `Caudal de pico pelo hidrograma triangular SCS: ${qp.toFixed(1)} m³/s. Profundidade no leito por Manning (largura 10 m, rugosidade 0,045): ${hFlood.toFixed(2)} m.`, `Peak discharge by the SCS triangular hydrograph: ${qp.toFixed(1)} m³/s. Channel depth by Manning (width 10 m, roughness 0.045): ${hFlood.toFixed(2)} m.`),
    tri(`Ниже створа, вдоль русла вниз до края расчёта, при отметке воды у створа ${floodLevel.toFixed(0)} м — ${floodArea.toFixed(2)} км² зоны возможного затопления и подтопления. В ней по геобазе: ${roadKm.toFixed(1)} км дорог${roadNames.size ? ` (в том числе ${[...roadNames].slice(0, 4).join(", ")})` : ""}; зданий из покрытых слоем тайлов — ${affectedBuildings} из ${tileBuildings}.`, `A jusante da secção, ao longo do leito até à borda do cálculo, com cota de água ${floodLevel.toFixed(0)} m — ${floodArea.toFixed(2)} km² de zona possível de inundação. Aí, pela base geográfica: ${roadKm.toFixed(1)} km de estradas${roadNames.size ? ` (${[...roadNames].slice(0, 4).join(", ")})` : ""}; edifícios nos talhões cobertos — ${affectedBuildings} de ${tileBuildings}.`, `Downstream of the outlet along the channel to the edge of the calculation, at a water level of ${floodLevel.toFixed(0)} m — ${floodArea.toFixed(2)} km² of possible flooding. Within it, per the geo database: ${roadKm.toFixed(1)} km of roads${roadNames.size ? ` (${[...roadNames].slice(0, 4).join(", ")})` : ""}; buildings in the covered tiles — ${affectedBuildings} of ${tileBuildings}.`),
    tri("Это сценарий по заданным допущениям, а не прогноз погоды. Предупреждения и решения о безопасности даёт IPMA и службы защиты населения.", "Este é um cenário com hipóteses declaradas, não uma previsão. Os avisos e as decisões de segurança cabem ao IPMA e à protecção civil.", "This is a scenario under stated assumptions, not a weather forecast. Warnings and safety decisions belong to IPMA and civil protection."),
  ];
  const uncertainty: Tri[] = [
    tri(`При осадках на 25 % меньше и CN на 8 меньше расход падает до ${qpLow.toFixed(1)} м³/с, зона — до ${areaAt(hAt(qpLow)).toFixed(2)} км²; при осадках на 25 % больше и CN на 8 больше — ${qpHigh.toFixed(1)} м³/с и ${areaAt(hAt(qpHigh)).toFixed(2)} км².`, `Com menos 25 % de chuva e CN 8 abaixo, o caudal desce a ${qpLow.toFixed(1)} m³/s e a zona a ${areaAt(hAt(qpLow)).toFixed(2)} km²; com mais 25 % e CN 8 acima — ${qpHigh.toFixed(1)} m³/s e ${areaAt(hAt(qpHigh)).toFixed(2)} km².`, `With 25 % less rain and CN 8 lower the discharge falls to ${qpLow.toFixed(1)} m³/s and the zone to ${areaAt(hAt(qpLow)).toFixed(2)} km²; with 25 % more and CN 8 higher — ${qpHigh.toFixed(1)} m³/s and ${areaAt(hAt(qpHigh)).toFixed(2)} km².`),
    tri("Неопределённость выше для малых водосборов и при ливнях короче времени добегания.", "A incerteza é maior em bacias pequenas e com chuvadas mais curtas do que o tempo de concentração.", "Uncertainty is greater for small catchments and for bursts shorter than the time of concentration."),
  ];
  const limits: Tri[] = [
    tri(`Сетка ${g.cols}×${g.rows} построена по модели рельефа (EU-DEM, шаг около ${Math.round(dx)} м); форм русла, дамб, мостов и пропускной способности ливневой сети модель не знает.`, `A grelha ${g.cols}×${g.rows} usa o modelo de relevo (EU-DEM, passo cerca de ${Math.round(dx)} m); a forma do leito, diques, pontes e capacidade da drenagem não são conhecidos.`, `The ${g.cols}×${g.rows} grid uses the terrain model (EU-DEM, about ${Math.round(dx)} m spacing); channel shape, embankments, bridges and drainage capacity are not represented.`),
    tri("Число кривых стока, ширина русла и шероховатость — задаваемые допущения. Почвы и растительность по клеткам не измерялись.", "O número de curva, a largura do leito e a rugosidade são hipóteses do utilizador. Solos e vegetação por célula não foram medidos.", "Runoff curve number, channel width and roughness are user assumptions. Soil and vegetation per cell were not measured."),
    tri("Здания учтены только в тех тайлах, где источник их отдаёт (слой OpenStreetMap на уровне 14 покрывает не все кварталы).", "Os edifícios só foram contados nos talhões fornecidos pela fonte (o nível 14 do OpenStreetMap não cobre todos os bairros).", "Buildings were counted only in tiles the source provides (the OpenStreetMap z14 layer does not cover every neighbourhood)."),
    tri("Если русло в источнике не доходит до моря (частый случай в городах), зона подтопления относится к долине выше последней закартированной точки и не охватывает городские кварталы в устье.", "Se o leito na fonte não chega ao mar (frequente nas cidades), a zona de inundação refere-se ao vale acima do último ponto cartografado e não abrange os bairros da foz.", "If the channel in the source does not reach the sea (common in towns), the flood zone covers the valley above the last mapped point and not the urban area at the mouth."),
    tri("Водосбор ограничен рамкой расчёта: часть склонов за её пределами могла бы добавиться к стоку.", "A bacia está limitada à moldura do cálculo: vertentes fora dela poderiam acrescentar escoamento.", "The catchment is limited to the calculation frame: slopes outside it could add runoff."),
  ];
  return save("rain", `Сильные осадки, ${P} мм за ${hours} ч: водосбор ${st.name}`, t, { mm: P, hours, surface, cn, basin: st.name, outlet: { lat: st.outlet[1], lon: st.outlet[0] } }, { lines, uncertainty, limits, sources: [src(SRC.terrain, now), src(SRC.osm, now), src(SRC.admin)], numbers: { mm: P, hours, catchmentKm2: +A.toFixed(1), runoffMm: +runoff.toFixed(1), peakM3s: +qp.toFixed(1), floodDepthM: +hFlood.toFixed(2), floodAreaKm2: +floodArea.toFixed(2), roadKm: +roadKm.toFixed(1), affectedBuildings, tileBuildings }, overlay });
}

// ---------- сценарий солнечной энергетики ----------

/** Отношение прихода на наклонную площадку к горизонтальной за год, без облачности: только геометрия Солнца. */
function solarRatio(lat: number, slopeDeg: number, aspectDeg: number) {
  const rad = Math.PI / 180;
  const tilt = slopeDeg * rad;
  const surfaceAz = (aspectDeg + 180) * rad; // нормаль склона смотрит вверх по склону
  let sumTilt = 0;
  let sumFlat = 0;
  for (let m = 0; m < 12; m++) {
    const dec = 23.44 * rad * Math.sin(((284 + 15 * (m * 30 + 15)) * rad) ) * 0 + 23.44 * rad * Math.sin(((360 / 365) * (284 + m * 30 + 15) * rad));
    const days = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m];
    for (let h = 9; h <= 15; h += 1.5) {
      const H = (h - 12) * 15 * rad;
      const sinAlt = Math.sin(lat * rad) * Math.sin(dec) + Math.cos(lat * rad) * Math.cos(dec) * Math.cos(H);
      if (sinAlt <= 0.02) continue;
      const alt = Math.asin(sinAlt);
      const cosAlt = Math.cos(alt);
      const az = Math.atan2(Math.sin(H), Math.cos(H) * Math.sin(lat * rad) - Math.tan(dec) * Math.cos(lat * rad)) + Math.PI;
      const inc = sinAlt * Math.cos(tilt) + cosAlt * Math.sin(tilt) * Math.cos(az - surfaceAz);
      sumTilt += Math.max(0, inc) * days;
      sumFlat += sinAlt * days;
    }
  }
  return sumFlat > 0 ? sumTilt / sumFlat : 0;
}

export async function runSolar(t: Territory, p: { radiusKm?: number }): Promise<SimResult> {
  const km = Math.min(12, Math.max(1, Number(p.radiusKm) || 4));
  const midLat = t.lat;
  const dLat = km / 111.32;
  const dLon = dLat / Math.cos((midLat * Math.PI) / 180);
  const bbox: [number, number, number, number] = [t.lon - dLon, t.lat - dLat, t.lon + dLon, t.lat + dLat];
  const g = await buildGrid(bbox, 72);
  const prot = await protectedIn(bbox);
  const { area: cellArea } = metresPerCell(g);
  const ratio = new Float32Array(g.rows * g.cols).fill(NaN);
  const ok = new Uint8Array(g.rows * g.cols);
  const clusters = new Map<string, { n: number; sum: number; elev: number; slope: number; lat: number; lon: number }>();
  for (let i = 0; i < g.rows; i++) {
    for (let j = 0; j < g.cols; j++) {
      const k = i * g.cols + j;
      if (!Number.isFinite(g.elev[k])) continue;
      if (g.elev[k] < 3) continue;
      const [lat, lon] = centerOf(g, k);
      if (prot.some((a) => inGeometry(lon, lat, a.geometry))) continue;
      const r = solarRatio(lat, g.slope[k], g.aspect[k]);
      ratio[k] = r;
      const suitable = g.slope[k] <= 10 && r >= 0.9 && g.elev[k] <= 1000;
      ok[k] = suitable ? 1 : 2;
      if (suitable) {
        const key = `${Math.round(lat / 0.006)}:${Math.round(lon / 0.006)}`;
        const c = clusters.get(key) ?? { n: 0, sum: 0, elev: 0, slope: 0, lat: 0, lon: 0 };
        c.n++;
        c.sum += r;
        c.elev += g.elev[k];
        c.slope += g.slope[k];
        c.lat += lat;
        c.lon += lon;
        clusters.set(key, c);
      }
    }
  }
  const cand = [...clusters.values()].filter((c) => c.n >= 4).sort((a, b) => b.n * (b.sum / b.n) - a.n * (a.sum / a.n)).slice(0, 5);
  let best = 0;
  let worst = 9;
  for (let k = 0; k < ratio.length; k++) {
    if (!Number.isFinite(ratio[k])) continue;
    best = Math.max(best, ratio[k]);
    worst = Math.min(worst, ratio[k]);
  }
  const overlay: SimOverlay = {
    bbox,
    image: heatmap((x, y) => {
      const k = y * g.cols + x;
      if (!Number.isFinite(ratio[k])) return null;
      const tt = Math.min(1, Math.max(0, (ratio[k] - worst) / Math.max(0.01, best - worst)));
      return ok[k] === 1 ? mix([236, 214, 140], [214, 122, 46], tt, 190) : mix([70, 120, 160], [150, 190, 210], tt, 95);
    }, g.cols, g.rows),
    legend: [
      { color: "#d67a2e", label: tri("пригодно по уклону и инсоляции (уклон ≤ 10°)", "adequado por declive e insolação (declive ≤ 10°)", "suitable by slope and insolation (slope ≤ 10°)") },
      { color: "#3f7ba6", label: tri("круче 10°, в расчёт площадок не идёт", "mais de 10°, não entra na selecção", "steeper than 10°, excluded from candidate sites") },
    ],
  };
  const lines: Tri[] = [
    tri(`Расчёт площадок в радиусе ${km} км вокруг точки ${t.name} (${t.lat.toFixed(4)}, ${t.lon.toFixed(4)}). Склон и азимут берутся из модели рельефа, приход Солнца считается по широте и наклону площадки без облачности.`, `Cálculo de locais num raio de ${km} km em torno de ${t.name} (${t.lat.toFixed(4)}, ${t.lon.toFixed(4)}). O declive e a exposição vêm do modelo de relevo; a radiação solar é calculada pela latitude e inclinação, sem nuvens.`, `Site screening within ${km} km of ${t.name} (${t.lat.toFixed(4)}, ${t.lon.toFixed(4)}). Slope and aspect come from the terrain model; solar input is computed from latitude and tilt, without cloud cover.`),
    tri(`Отношение годового прихода на склон к горизонтальной площадке меняется в пределах ${worst.toFixed(2)}–${best.toFixed(2)}. Охраняемые территории из перечня iRIG в отбор не входят.`, `O rácio anual da radiação no declive face à horizontal varia entre ${worst.toFixed(2)} e ${best.toFixed(2)}. As áreas protegidas do iRIG ficam fora da selecção.`, `The annual ratio of tilted to horizontal input ranges from ${worst.toFixed(2)} to ${best.toFixed(2)}. Protected areas from the iRIG list are excluded from selection.`),
  ];
  cand.slice(0, 3).forEach((c, i) => {
    const lat = c.lat / c.n;
    const lon = c.lon / c.n;
    lines.push(tri(`Площадка ${i + 1}: ${lat.toFixed(4)}, ${lon.toFixed(4)}; подходящих клеток ${c.n} (около ${((c.n * cellArea) / 1e6).toFixed(2)} км²), средний уклон ${(c.slope / c.n).toFixed(1)}°, высота ${(c.elev / c.n).toFixed(0)} м, средний коэффициент ${(c.sum / c.n).toFixed(2)}.`, `Local ${i + 1}: ${lat.toFixed(4)}, ${lon.toFixed(4)}; ${c.n} células adequadas (cerca de ${((c.n * cellArea) / 1e6).toFixed(2)} km²), declive médio ${(c.slope / c.n).toFixed(1)}°, altitude ${(c.elev / c.n).toFixed(0)} m, coeficiente médio ${(c.sum / c.n).toFixed(2)}.`, `Site ${i + 1}: ${lat.toFixed(4)}, ${lon.toFixed(4)}; ${c.n} suitable cells (about ${((c.n * cellArea) / 1e6).toFixed(2)} km²), mean slope ${(c.slope / c.n).toFixed(1)}°, elevation ${(c.elev / c.n).toFixed(0)} m, mean ratio ${(c.sum / c.n).toFixed(2)}.`));
  });
  if (!cand.length) lines.push(tri("В пределах расчёта не нашлось клеток с уклоном не круче 10° и коэффициентом не ниже 0,90 вне охраняемых территорий.", "Não há células com declive até 10° e coeficiente a partir de 0,90 fora das áreas protegidas nesta área.", "No cells with slope up to 10° and a ratio of at least 0.90 outside protected areas were found in this area."));
  return save("solar", `Солнечная энергетика: площадки вокруг ${t.name}`, t, { radiusKm: km }, {
    lines,
    uncertainty: [tri("Облачность, затенение рельефом, температура панелей и потери сети не учтены. Реальные значения прихода в Фуншале могут быть ниже расчётной геометрии на десятки процентов.", "Nebulosidade, sombreamento pelo relevo, temperatura dos painéis e perdas de rede não são considerados. Os valores reais no Funchal podem ser dezenas por cento inferiores.", "Cloud cover, terrain shading, panel temperature and grid losses are not included. Real irradiance in Funchal may be tens of percent below the geometric estimate.")],
    limits: [
      tri("Это отбор по геометрии, а не оценка выработки в кВт·ч: нужны данные о сети, землепользовании и собственности.", "É uma selecção geométrica, não uma estimativa em kWh: faltam dados de rede, ocupação do solo e propriedade.", "This is a geometric screening, not a kWh estimate: grid, land use and ownership data are missing."),
      tri("Слой землепользования iRIG в расчёт не подгружался; охраняемые территории взяты из OpenStreetMap.", "A carta de ocupação do solo do iRIG não foi usada; as áreas protegidas vêm do OpenStreetMap.", "The iRIG land cover layer was not used; protected areas come from OpenStreetMap."),
    ],
    sources: [src(SRC.terrain), src(SRC.osm)],
    numbers: { radiusKm: km, ratioMin: +worst.toFixed(2), ratioMax: +best.toFixed(2), candidates: cand.length },
    overlay,
  });
}

// ---------- сценарий пожарной опасности ----------

export async function runFire(t: Territory): Promise<SimResult> {
  const live = await liveBundle(null, ["ipma-observations"], 3000);
  const stations = live["ipma-observations"].data ?? [];
  const near = stations
    .map((s) => ({ s, d: haversine(t.lat, t.lon, s.lat, s.lon) }))
    .sort((a, b) => a.d - b.d)
    .slice(0, 4);
  if (!near.length) throw new Error("Измерения IPMA сейчас недоступны: без температуры, влажности и ветра сценарий пожарной опасности не построить.");
  const T = Math.max(...near.map((x) => x.s.temperature ?? -99));
  const RH = Math.min(...near.map((x) => x.s.humidity ?? 999).filter((v) => v > -90));
  const Wind = Math.max(...near.map((x) => x.s.windSpeed ?? -99));
  const dry = T >= 0 && RH < 900 ? Math.min(1, Math.max(0, (T - 15) / 25 + (60 - RH) / 60)) : 0.4;
  const dLat = 0.045;
  const dLon = dLat / Math.cos((t.lat * Math.PI) / 180);
  const bbox: [number, number, number, number] = [t.lon - dLon, t.lat - dLat, t.lon + dLon, t.lat + dLat];
  const g = await buildGrid(bbox, 64);
  const prot = await protectedIn(bbox);
  const risk = new Float32Array(g.rows * g.cols).fill(NaN);
  let max = 0;
  for (let i = 0; i < g.rows; i++) {
    for (let j = 0; j < g.cols; j++) {
      const k = i * g.cols + j;
      if (!Number.isFinite(g.elev[k]) || g.elev[k] < 3) continue;
      const [lat, lon] = centerOf(g, k);
      // Топливо: охраняемые и лесные массивы выше, открытые низменности ниже. Это прокси, а не карта растительности.
      const fuel = prot.some((a) => inGeometry(lon, lat, a.geometry)) ? 1 : g.elev[k] > 150 && g.elev[k] < 1400 ? 0.7 : 0.3;
      const windF = Math.min(1, Math.max(0, (Wind - 1) / 12));
      const slopeF = Math.min(1, g.slope[k] / 30);
      risk[k] = fuel * (0.45 + 0.35 * windF) * (0.35 + 0.65 * dry) * (0.75 + 0.25 * slopeF);
      max = Math.max(max, risk[k]);
    }
  }
  const overlay: SimOverlay = {
    bbox,
    image: heatmap((x, y) => {
      const k = y * g.cols + x;
      if (!Number.isFinite(risk[k]) || max <= 0) return null;
      const tt = risk[k] / max;
      return tt < 0.25 ? [220, 190, 90, 110] : tt < 0.45 ? [222, 140, 60, 150] : [190, 60, 40, 190];
    }, g.cols, g.rows),
    legend: [
      { color: "#d9be5a", label: tri("низкий прокси-риск", "risco-proxy baixo", "low proxy risk") },
      { color: "#de8c3c", label: tri("средний", "médio", "medium") },
      { color: "#be3c28", label: tri("повышенный", "elevado", "elevated") },
    ],
  };
  const lines: Tri[] = [
    tri(`Входные измерения IPMA около ${t.name}: температура до ${T.toFixed(1)} °C, влажность от ${RH.toFixed(0)} %, ветер до ${Wind.toFixed(1)} м/с (станции: ${near.map((x) => x.s.name).join(", ")}).`, `Medições do IPMA perto de ${t.name}: temperatura até ${T.toFixed(1)} °C, humidade a partir de ${RH.toFixed(0)} %, vento até ${Wind.toFixed(1)} m/s (${near.map((x) => x.s.name).join(", ")}).`, `IPMA readings near ${t.name}: temperature up to ${T.toFixed(1)} °C, humidity from ${RH.toFixed(0)} %, wind up to ${Wind.toFixed(1)} m/s (${near.map((x) => x.s.name).join(", ")}).`),
    tri(`Прокси риска распространения огня рассчитан по сетке ${g.cols}×${g.rows}: топливо (охраняемые и лесные склоны выше открытых низменностей), сухость воздуха и температура, ветер и крутизна. Наибольшее значение индекса — ${max.toFixed(2)} на шкале от 0 до 1.`, `O risco-proxy de propagação foi calculado na grelha ${g.cols}×${g.rows}: combustível (encostas protegidas e florestais acima das terras baixas), secura do ar e temperatura, vento e declive. O índice máximo é ${max.toFixed(2)} numa escala de 0 a 1.`, `A fire-spread proxy risk was computed on the ${g.cols}×${g.rows} grid: fuel (protected and forested slopes above open lowland), air dryness and temperature, wind and steepness. The highest index is ${max.toFixed(2)} on a 0–1 scale.`),
    tri("Это не официальный индекс пожарной опасности: он показывает, где при текущих измерениях сочетание топлива, сухости и ветра неблагоприятнее всего.", "Não é um índice oficial de perigo de incêndio: indica onde, com as medições actuais, a combinação de combustível, secura e vento é mais desfavorável.", "This is not an official fire danger index: it shows where, under current readings, the combination of fuel, dryness and wind is least favourable."),
  ];
  return save("fire", `Пожарная опасность: прокси-оценка вокруг ${t.name}`, t, {}, {
    lines,
    uncertainty: [tri("Влажность горючих материалов не измеряется в открытых данных; индекс чувствителен к ней сильнее всего.", "A humidade dos combustíveis não é medida nos dados abertos; o índice é sobretudo sensível a ela.", "Fuel moisture is not measured in open data; the index is most sensitive to it.")],
    limits: [
      tri("Прокси, а не модель распространения пожара: нет расчёта скорости фронта, пятен возгорания и времени прибытия.", "É um proxy, não um modelo de propagação: não calcula velocidade da frente, focos secundários nem tempo de chegada.", "A proxy, not a fire spread model: no front rate, spotting or arrival time."),
      tri("Карта растительности по клеткам не использована; топливо задано по охраняемым территориям и высоте.", "Não foi usada carta de vegetação por célula; o combustível vem das áreas protegidas e da altitude.", "No per-cell vegetation map was used; fuel comes from protected areas and elevation."),
      tri("Пожароопасный сезон и запреты устанавливают официальные службы; решения о безопасности принимаются по их данным.", "A época crítica e as interdições são definidas pelas autoridades; as decisões de segurança seguem os seus dados.", "The fire season and restrictions are set by official services; safety decisions follow their data."),
    ],
    sources: [src(SRC.ipma, live["ipma-observations"].dataTime), src(SRC.terrain), src(SRC.osm)],
    numbers: { tMaxC: +T.toFixed(1), rhMin: +RH.toFixed(0), windMaxMs: +Wind.toFixed(1), riskMax: +max.toFixed(2) },
    overlay,
  });
}

// ---------- сценарий засухи ----------

export async function runDrought(t: Territory, p: { days?: number; rainPct?: number; demandPct?: number }): Promise<SimResult> {
  const finite = (v: unknown, d: number) => (typeof v === "number" && Number.isFinite(v) ? v : typeof v === "string" && v.trim() !== "" && Number.isFinite(Number(v)) ? Number(v) : d);
  const days = Math.min(365, Math.max(14, finite(p.days, 90)));
  const rainPct = Math.min(150, Math.max(0, finite(p.rainPct, 0)));
  const demandPct = Math.min(100, Math.max(0, finite(p.demandPct, 0)));
  const lat = t.lat;
  const lon = t.lon;
  const end = new Date(Date.now() - 2 * 864e5);
  const start = new Date(end.getTime() - 9 * 365 * 864e5);
  const iso = (d: Date) => d.toISOString().slice(0, 10);
  const url = `https://archive-api.open-meteo.com/v1/archive?latitude=${lat.toFixed(4)}&longitude=${lon.toFixed(4)}&start_date=${iso(start)}&end_date=${iso(end)}&daily=precipitation_sum,et0_fao_evapotranspiration&timezone=UTC`;
  const arch = await getJson<{ daily: { time: string[]; precipitation_sum: (number | null)[]; et0_fao_evapotranspiration: (number | null)[] } }>(url, 30000);
  const byMonth: { p: number[]; e: number[] }[] = Array.from({ length: 12 }, () => ({ p: [], e: [] }));
  arch.daily.time.forEach((d, i) => {
    const m = Number(d.slice(5, 7)) - 1;
    const pv = arch.daily.precipitation_sum[i];
    const ev = arch.daily.et0_fao_evapotranspiration[i];
    if (pv != null) byMonth[m].p.push(pv);
    if (ev != null) byMonth[m].e.push(ev);
  });
  const norm = byMonth.map((b) => ({ p: b.p.reduce((s, v) => s + v, 0) / Math.max(1, b.p.length), e: b.e.reduce((s, v) => s + v, 0) / Math.max(1, b.e.length) }));
  // Окно сценария — ближайшие days суток начиная с текущей даты, нормы берутся по календарю.
  const window: { p: number; e: number }[] = [];
  for (let i = 0; i < days; i++) {
    const d = new Date(Date.now() + i * 864e5);
    const n = norm[d.getUTCMonth()];
    window.push({ p: n.p, e: n.e });
  }
  const normalP = window.reduce((s, w) => s + w.p, 0);
  const scenarioP = normalP * (rainPct / 100);
  const deficit = normalP - scenarioP;
  const et = window.reduce((s, w) => s + w.e, 0);
  // Влагоёмкость корнеобитаемого слоя 100 мм — типовое допущение для сценария.
  const awc = 100;
  let soil = awc * 0.6;
  let stressDays = 0;
  for (const w of window) {
    soil = Math.min(awc, Math.max(0, soil + (scenarioP / days) - w.e));
    if (soil <= 1) stressDays++;
  }
  const soilEnd = (soil / awc) * 100;
  const meanArchP = arch.daily.precipitation_sum.reduce<number>((s, v) => s + (v ?? 0), 0) / Math.max(1, arch.daily.time.length);
  const meanArchE = arch.daily.et0_fao_evapotranspiration.reduce<number>((s, v) => s + (v ?? 0), 0) / Math.max(1, arch.daily.time.length);
  const lines: Tri[] = [
    tri(`Сценарий: ${days} суток с ${rainPct} % обычных осадков и ростом потребления воды на ${demandPct} %.`, `Cenário: ${days} dias com ${rainPct} % da chuva normal e consumo de água ${demandPct} % acima.`, `Scenario: ${days} days at ${rainPct} % of normal rainfall and water demand ${demandPct} % higher.`),
    tri(`Климатическая норма для ${t.name} посчитана по архиву Open-Meteo за 10 лет: в среднем ${meanArchP.toFixed(2)} мм осадков и ${meanArchE.toFixed(1)} мм испаряемости в сутки. За окно сценария норма осадков ${normalP.toFixed(1)} мм, испаряемость ${et.toFixed(1)} мм.`, `A norma climática para ${t.name} foi calculada com o arquivo Open-Meteo de 10 anos: em média ${meanArchP.toFixed(2)} mm de chuva e ${meanArchE.toFixed(1)} mm de evapotranspiração por dia. Na janela do cenário: chuva normal ${normalP.toFixed(1)} mm, evapotranspiração ${et.toFixed(1)} mm.`, `The climate normal for ${t.name} was computed from the 10-year Open-Meteo archive: on average ${meanArchP.toFixed(2)} mm of rain and ${meanArchE.toFixed(1)} mm of evapotranspiration per day. Over the scenario window: normal rainfall ${normalP.toFixed(1)} mm, evapotranspiration ${et.toFixed(1)} mm.`),
    tri(`Дефицит осадков против нормы: ${deficit.toFixed(1)} мм. Запас влаги в слое 100 мм при старте с 60 % падает до ${soilEnd.toFixed(0)} %, суток с почти нулевым запасом — ${stressDays}.`, `Défice de chuva face à norma: ${deficit.toFixed(1)} mm. A reserva de água numa camada de 100 mm, partindo de 60 %, desce a ${soilEnd.toFixed(0)} %; dias com reserva quase nula: ${stressDays}.`, `Rainfall deficit against normal: ${deficit.toFixed(1)} mm. A 100 mm soil store starting at 60 % falls to ${soilEnd.toFixed(0)} %; days at almost zero store: ${stressDays}.`),
    tri(demandPct > 0 ? `Рост потребления на ${demandPct} % при том же запасе снижает удельную доступность воды примерно в ${(1 + demandPct / 100).toFixed(2)} раза. Это арифметика сценария: данных о фактическом потреблении, водозаборах и ёмкости водохранилищ в двойнике нет.` : "Данных о фактическом потреблении, водозаборах и ёмкости водохранилищ в двойнике нет; сценарий показывает только климатический дефицит.", demandPct > 0 ? `Um aumento de ${demandPct} % no consumo, com a mesma reserva, reduz a disponibilidade por pessoa cerca de ${(1 + demandPct / 100).toFixed(2)} vezes. É aritmética de cenário: o gémeo digital não tem dados de consumo real, captações ou capacidade de reservatórios.` : "O gémeo digital não tem dados de consumo real, captações ou capacidade de reservatórios; o cenário mostra apenas o défice climático.", demandPct > 0 ? `A ${demandPct} % demand growth with the same store cuts per-capita availability by about ${(1 + demandPct / 100).toFixed(2)} times. That is scenario arithmetic: the twin holds no real consumption, abstraction or reservoir capacity data.` : "The twin holds no real consumption, abstraction or reservoir capacity data; the scenario shows the climate deficit only."),
  ];
  return save("drought", `Засуха, ${days} суток: ${t.name}`, t, { days, rainPct, demandPct }, {
    lines,
    uncertainty: [tri(`Архив ERA5 — сеточные данные с поправкой на высоту точки ${lat.toFixed(2)}, ${lon.toFixed(2)}; в горах реальные осадки могут отличаться в разы. Средняя испаряемость определена по модели, а не по прибору.`, `O arquivo ERA5 é uma grelha ajustada à altitude do ponto ${lat.toFixed(2)}, ${lon.toFixed(2)}; nas montanhas a chuva real pode diferir muito. A evapotranspiração vem do modelo, não de um instrumento.`, `The ERA5 archive is gridded data adjusted to the point's elevation ${lat.toFixed(2)}, ${lon.toFixed(2)}; in the mountains real rainfall can differ greatly. Evapotranspiration comes from a model, not an instrument.`)],
    limits: [
      tri("Влагоёмкость 100 мм, стартовое заполнение 60 % и отсутствие стока — допущения сценария, а не измеренные величины.", "A capacidade de 100 mm, o enchimento inicial de 60 % e a ausência de escoamento são hipóteses do cenário, não valores medidos.", "The 100 mm capacity, 60 % starting fill and no-runoff assumption are scenario settings, not measurements."),
      tri("Прогнозом засухи это не является: сценарий задаётся пользователем, погода на окно не предсказывается.", "Não é uma previsão de seca: o cenário é definido pelo utilizador e não se prevê o tempo dessa janela.", "This is not a drought forecast: the scenario is set by the user and no weather is predicted for the window."),
    ],
    sources: [src(SRC.archive, iso(end)), src(SRC.terrain)],
    numbers: { days, rainPct, demandPct, normalRainMm: +normalP.toFixed(1), deficitMm: +deficit.toFixed(1), etMm: +et.toFixed(1), soilEndPct: +soilEnd.toFixed(0), stressDays },
  });
}

// ---------- сценарий закрытия дороги ----------

export async function runRoad(t: Territory, p: { closureM?: number; speedKmh?: number }): Promise<SimResult> {
  const closureM = Math.min(2000, Math.max(100, Number(p.closureM) || 300));
  const speed = Math.min(80, Math.max(10, Number(p.speedKmh) || 30));
  const d = 0.022;
  const bbox: [number, number, number, number] = [t.lon - d / Math.cos((t.lat * Math.PI) / 180), t.lat - d, t.lon + d / Math.cos((t.lat * Math.PI) / 180), t.lat + d];
  const roads = await roadsIn(bbox);
  if (!roads.length) throw new Error("Вокруг выбранной точки в геобазе нет дорог.");
  const nodeKey = (lat: number, lon: number) => `${Math.round(lat / 0.00015)}:${Math.round(lon / 0.00015)}`;
  const nodes = new Map<string, [number, number]>();
  type E = { a: string; b: string; len: number; mid: [number, number]; name: string | null };
  const edges: E[] = [];
  for (const r of roads) {
    for (const line of linesOf(r.geometry)) {
      const pts: [number, number][] = [];
      for (let i = 0; i < line.length; i++) {
        const lon = line[i][0];
        const lat = line[i][1];
        if (i > 0) {
          const [plon, plat] = pts[pts.length - 1];
          const dist = haversine(plat, plon, lat, lon);
          const steps = Math.max(1, Math.floor(dist / 45));
          for (let s = 1; s < steps; s++) {
            const u = s / steps;
            pts.push([plon + (lon - plon) * u, plat + (lat - plat) * u]);
          }
        }
        pts.push([lon, lat]);
        nodes.set(nodeKey(lat, lon), [lon, lat]);
      }
      for (let i = 1; i < pts.length; i++) {
        const [x1, y1] = pts[i - 1];
        const [x2, y2] = pts[i];
        const ka = nodeKey(y1, x1);
        const kb = nodeKey(y2, x2);
        if (ka === kb) continue;
        for (const [k, v] of [[ka, [x1, y1]], [kb, [x2, y2]]] as [string, [number, number]][]) if (!nodes.has(k)) nodes.set(k, v);
        edges.push({ a: ka, b: kb, len: haversine(y1, x1, y2, x2), mid: [(x1 + x2) / 2, (y1 + y2) / 2], name: r.name });
      }
    }
  }
  const inZone = (lat: number, lon: number) => haversine(t.lat, t.lon, lat, lon) <= closureM;
  const removed = edges.filter((e) => inZone(e.mid[1], e.mid[0]) || (inZone(nodes.get(e.a)![1], nodes.get(e.a)![0]) && inZone(nodes.get(e.b)![1], nodes.get(e.b)![0])));
  const removedSet = new Set(removed);
  const removedLen = removed.reduce((s, e) => s + e.len, 0);
  const boundary = new Set<string>();
  for (const e of edges) {
    const a = removedSet.has(e);
    const nodeA = inZone(nodes.get(e.a)![1], nodes.get(e.a)![0]) || edges.some((x) => removedSet.has(x) && (x.a === e.a || x.b === e.a));
    const nodeB = inZone(nodes.get(e.b)![1], nodes.get(e.b)![0]) || edges.some((x) => removedSet.has(x) && (x.a === e.b || x.b === e.b));
    if (!a && (nodeA || nodeB)) {
      if (nodeA) boundary.add(e.a);
      if (nodeB) boundary.add(e.b);
    }
  }
  const dijkstra = (from: string, skipRemoved: boolean, to: string) => {
    const adj = new Map<string, { n: string; w: number }[]>();
    for (const e of edges) {
      if (skipRemoved && removedSet.has(e)) continue;
      (adj.get(e.a) ?? adj.set(e.a, []).get(e.a)!).push({ n: e.b, w: e.len });
      (adj.get(e.b) ?? adj.set(e.b, []).get(e.b)!).push({ n: e.a, w: e.len });
    }
    const dist = new Map<string, number>([[from, 0]]);
    const seen = new Set<string>();
    while (true) {
      let cur: string | null = null;
      let best = Infinity;
      for (const [k, v] of dist) if (!seen.has(k) && v < best) {
        best = v;
        cur = k;
      }
      if (!cur) break;
      if (cur === to) return best;
      seen.add(cur);
      for (const nb of adj.get(cur) ?? []) {
        const nd = best + nb.w;
        if (nd < (dist.get(nb.n) ?? Infinity)) dist.set(nb.n, nd);
      }
    }
    return to === from ? 0 : Infinity;
  };
  const bnodes = [...boundary];
  let pair: [string, string] | null = null;
  let maxD = 0;
  for (let i = 0; i < bnodes.length; i++) for (let j = i + 1; j < bnodes.length; j++) {
    const a = nodes.get(bnodes[i])!;
    const b = nodes.get(bnodes[j])!;
    const dd = haversine(a[1], a[0], b[1], b[0]);
    if (dd > maxD) {
      maxD = dd;
      pair = [bnodes[i], bnodes[j]];
    }
  }
  // Ищем пару въездов в зону, между которыми объезд существует, и берём наибольшую прибавку.
  let oldLen = 0;
  let newLen = Infinity;
  void pair;
  let bestExtra = -Infinity;
  for (let i = 0; i < bnodes.length; i++) {
    for (let j = i + 1; j < bnodes.length; j++) {
      const a = nodes.get(bnodes[i])!;
      const b = nodes.get(bnodes[j])!;
      if (haversine(a[1], a[0], b[1], b[0]) > closureM * 5) continue;
      const before = dijkstra(bnodes[i], false, bnodes[j]);
      const after = dijkstra(bnodes[i], true, bnodes[j]);
      if (!Number.isFinite(before) || !Number.isFinite(after)) continue;
      if (after - before > bestExtra) {
        bestExtra = after - before;
        oldLen = before;
        newLen = after;
      }
    }
  }
  const alt = Number.isFinite(newLen);
  const names = [...new Set(removed.map((e) => e.name).filter((v): v is string => !!v))];
  const lines: Tri[] = [
    tri(`Сценарий: закрытие проезда в радиусе ${closureM} м вокруг точки ${t.lat.toFixed(4)}, ${t.lon.toFixed(4)}. В зоне оказалось ${removed.length} участков дорог общей длиной ${(removedLen / 1000).toFixed(2)} км${names.length ? ` (${names.slice(0, 4).join(", ")})` : ""}.`, `Cenário: encerramento num raio de ${closureM} m em torno de ${t.lat.toFixed(4)}, ${t.lon.toFixed(4)}. Na zona ficaram ${removed.length} troços, ${(removedLen / 1000).toFixed(2)} km${names.length ? ` (${names.slice(0, 4).join(", ")})` : ""}.`, `Scenario: closure within ${closureM} m of ${t.lat.toFixed(4)}, ${t.lon.toFixed(4)}. ${removed.length} road segments fall inside, ${(removedLen / 1000).toFixed(2)} km${names.length ? ` (${names.slice(0, 4).join(", ")})` : ""}.`),
    alt && pair ? tri(`Кратчайший путь между крайними точками зоны до закрытия — ${(oldLen / 1000).toFixed(2)} км. После закрытия объезд по оставшимся дорогам — ${(newLen / 1000).toFixed(2)} км, то есть длиннее на ${((newLen - oldLen) / 1000).toFixed(2)} км. При скорости ${speed} км/ч это ${Math.round((newLen / 1000 / speed) * 60)} мин против ${Math.round((oldLen / 1000 / speed) * 60)} мин.`, `O percurso mais curto entre os extremos da zona antes do encerramento era ${(oldLen / 1000).toFixed(2)} km. Depois, o desvio pelas estradas restantes é ${(newLen / 1000).toFixed(2)} km, ou seja ${((newLen - oldLen) / 1000).toFixed(2)} km mais longo. A ${speed} km/h são ${Math.round((newLen / 1000 / speed) * 60)} min contra ${Math.round((oldLen / 1000 / speed) * 60)} min.`, `The shortest route between the extremes of the zone was ${(oldLen / 1000).toFixed(2)} km before closure. After closure the detour on the remaining roads is ${(newLen / 1000).toFixed(2)} km, i.e. ${((newLen - oldLen) / 1000).toFixed(2)} km longer. At ${speed} km/h that is ${Math.round((newLen / 1000 / speed) * 60)} min against ${Math.round((oldLen / 1000 / speed) * 60)} min.`) : tri(`Объезда по оставшимся дорогам в пределах расчётной области найти не удалось. Это означает отсутствие связи в доступных данных, а не обязательно отсутствие объезда на местности.`, `Não foi encontrado desvio pelas estradas restantes dentro da área de cálculo. Isso significa falta de ligação nos dados disponíveis, não necessariamente ausência de desvio no terreno.`, `No detour on remaining roads was found within the calculation area. That means no connection in the available data, not necessarily no detour on the ground.`),
  ];
  return save("road", `Закрытие дороги: ${t.lat.toFixed(4)}, ${t.lon.toFixed(4)}`, t, { closureM, speedKmh: speed }, {
    lines,
    uncertainty: [tri("Граф дорог построен по геометрии OpenStreetMap с округлением узлов до 16 м; ошибка сшивки может менять длину объезда на десятки метров.", "O grafo de estradas usa a geometria do OpenStreetMap com nós arredondados a 16 m; erros de ligação podem alterar o desvio em dezenas de metros.", "The road graph uses OpenStreetMap geometry with nodes snapped to 16 m; snapping errors can change the detour by tens of metres.")],
    limits: [
      tri("Не учтены односторонние движения, повороты, светофоры, пробки, тоннели и мосты; скорость задаётся как средняя.", "Não se consideram sentidos únicos, restrições de viragem, semáforos, trânsito, túneis ou pontes; a velocidade é uma média.", "One-way streets, turn restrictions, signals, congestion, tunnels and bridges are not considered; speed is an average."),
      tri("Учитываются только дороги в пределах квадрата около 5 км вокруг точки: объезд вне его не искался.", "Só se consideram estradas num quadrado de cerca de 5 km em torno do ponto: um desvio fora dele não foi procurado.", "Only roads within about 5 km of the point are included: a detour beyond that was not searched."),
    ],
    sources: [src(SRC.osm), src(SRC.admin)],
    numbers: { closureM, removedSegments: removed.length, removedKm: +(removedLen / 1000).toFixed(2), oldKm: +(oldLen / 1000).toFixed(2), newKm: alt ? +(newLen / 1000).toFixed(2) : null, extraKm: alt ? +((newLen - oldLen) / 1000).toFixed(2) : null, newMin: alt ? Math.round((newLen / 1000 / speed) * 60) : null },
  });
}

export async function runScenario(s: ScenarioId, t: Territory, params: Record<string, unknown> = {}): Promise<SimResult> {
  if (s === "rain") return runRain(t, params);
  if (s === "solar") return runSolar(t, params);
  if (s === "fire") return runFire(t);
  if (s === "drought") return runDrought(t, params);
  return runRoad(t, params);
}
