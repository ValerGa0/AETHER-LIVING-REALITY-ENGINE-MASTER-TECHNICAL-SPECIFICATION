import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { VectorTile } from "@mapbox/vector-tile";
import Pbf from "pbf";
import { elevationAt } from "@/lib/geo/dem";

/**
 * Здания из реальных данных: контуры, высоты и цвет стен — из OpenStreetMap через векторные тайлы OpenFreeMap.
 * Крыши текстурируются настоящим снимком местности (Esri World Imagery, один выгрузной запрос на тайл).
 * Это уровень детализации LoD1 по данным: фасады, окна и балконы не восстанавливаются, потому что таких данных нет.
 * Слой зданий в источнике есть только на уровне 14 (около 2 км на тайл): z15–z17 пусты, мельче источник не даёт.
 */
const Z = 14;
const TILEJSON_TTL = 6 * 3600e3;
const ICON = 1536;
const MAX_CACHE = 18;

export type Ring = [number, number][];
export interface Building {
  /** Внешний контур, долгота и широта. */
  r: Ring;
  /** Высота верха над уровнем моря, м (render_height из OpenMapTiles: тег height или building:levels). */
  h: number;
  /** Нижняя отметка (render_min_height): здание может висеть над землёй. */
  m: number;
  /** Цвет из тега colour OpenStreetMap, если он есть. */
  c: string | null;
  /** Отметка земли под зданием по модели рельефа, м. */
  b: number | null;
  /** true, если в источнике высота не тегирована, а взята по умолчанию. */
  e: boolean;
}
export interface TilePayload {
  bbox: [number, number, number, number];
  buildings: Building[];
  stats: { n: number; coloured: number; estimated: number; hMin: number | null; hMax: number | null };
}

let tilejson: { url: string; at: number } | null = null;
const tiles = new Map<string, TilePayload>();
const roofCache = new Map<string, Buffer>();

async function template() {
  if (!tilejson || Date.now() - tilejson.at > TILEJSON_TTL) {
    const res = await fetch("https://tiles.openfreemap.org/planet", { signal: AbortSignal.timeout(10000), cache: "no-store" });
    if (!res.ok) throw new Error(`OpenFreeMap: HTTP ${res.status}`);
    tilejson = { url: ((await res.json()) as { tiles: string[] }).tiles[0], at: Date.now() };
  }
  return tilejson.url;
}

/** Рамка тайла в градусах. */
export function tileBbox(x: number, y: number, z = Z): [number, number, number, number] {
  const n = 2 ** z;
  const lon = (tx: number) => (tx / n) * 360 - 180;
  const lat = (ty: number) => (Math.atan(Math.sinh(Math.PI * (1 - (2 * ty) / n))) * 180) / Math.PI;
  return [lon(x), lat(y + 1), lon(x + 1), lat(y)];
}

const cache = <T,>(map: Map<string, T>, key: string, value: T) => {
  map.set(key, value);
  if (map.size > MAX_CACHE) map.delete(map.keys().next().value!);
  return value;
};

export async function buildingTile(x: number, y: number): Promise<TilePayload> {
  const key = `${x}/${y}`;
  const hit = tiles.get(key);
  if (hit) return hit;
  const res = await fetch((await template()).replace("{z}", String(Z)).replace("{x}", String(x)).replace("{y}", String(y)), { signal: AbortSignal.timeout(15000), cache: "no-store" });
  if (!res.ok && res.status !== 404) throw new Error(`OpenFreeMap: HTTP ${res.status}`);
  const bbox = tileBbox(x, y);
  if (!res.ok) return cache(tiles, key, { bbox, buildings: [], stats: { n: 0, coloured: 0, estimated: 0, hMin: null, hMax: null } });
  const buf = new Uint8Array(await res.arrayBuffer());
  const layer = buf.length ? new VectorTile(new Pbf(buf)).layers.building : undefined;
  const buildings: Building[] = [];
  for (let i = 0; layer && i < layer.length; i++) {
    const f = layer.feature(i);
    if (f.properties.hide_3d) continue;
    const g = f.toGeoJSON(x, y, Z).geometry;
    const polys = g.type === "Polygon" ? [g.coordinates] : g.type === "MultiPolygon" ? g.coordinates : [];
    const ring = polys[0]?.[0];
    if (!ring || ring.length < 4) continue;
    const r = ring.map(([lon, lat]) => [Number(lon.toFixed(6)), Number(lat.toFixed(6))] as [number, number]);
    // Центроид кольца: по нему берём отметку земли и подпись.
    let clon = 0;
    let clat = 0;
    for (let k = 0; k < r.length - 1; k++) {
      clon += r[k][0];
      clat += r[k][1];
    }
    clon /= Math.max(1, r.length - 1);
    clat /= Math.max(1, r.length - 1);
    const rh = Number(f.properties.render_height);
    const rm = Number(f.properties.render_min_height);
    const h = Number.isFinite(rh) && rh > 0 ? rh : 5;
    // В OpenMapTiles render_height равен 5 для зданий без тегов высоты; считаем такие оценки приблизительными.
    const estimated = !Number.isFinite(rh) || rh === 5;
    const c = typeof f.properties.colour === "string" ? f.properties.colour.slice(0, 24) : null;
    let b: number | null = null;
    try {
      const e = await elevationAt(clat, clon, 14);
      b = Number.isFinite(e) ? Math.round(e * 10) / 10 : null;
    } catch {
      b = null;
    }
    buildings.push({ r, h, m: Number.isFinite(rm) && rm > 0 ? Math.min(rm, h) : 0, c, b, e: estimated });
  }
  const hs = buildings.map((v) => v.h).sort((a, b) => a - b);
  const payload: TilePayload = {
    bbox,
    buildings,
    stats: { n: buildings.length, coloured: buildings.filter((v) => v.c).length, estimated: buildings.filter((v) => v.e).length, hMin: hs[0] ?? null, hMax: hs.at(-1) ?? null },
  };
  return cache(tiles, key, payload);
}

/**
 * Настоящий снимок местности на весь тайл, одним выгрузным запросом Esri.
 * Он же служит подложкой сцены, поэтому источник и лицензия уже указаны на карте.
 */
export async function roofImage(x: number, y: number): Promise<{ buf: Buffer; type: string } | null> {
  const key = `${x}/${y}`;
  const hit = roofCache.get(key);
  if (hit) return { buf: hit, type: "image/jpeg" };
  const [w, s, e, n] = tileBbox(x, y);
  const q = new URLSearchParams({ bbox: `${w},${s},${e},${n}`, bboxSR: "4326", imageSR: "4326", size: `${ICON},${ICON}`, format: "jpg", f: "image", dpi: "96", interpolation: "RSP_BilinearInterpolation" });
  const res = await fetch(`https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?${q}`, { signal: AbortSignal.timeout(25000), cache: "no-store" });
  if (!res.ok) return null;
  const type = res.headers.get("content-type") ?? "";
  if (!type.startsWith("image/")) return null;
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length < 8000) return null;
  cache(roofCache, key, buf);
  return { buf, type };
}

export interface Coverage {
  measuredAt: string;
  tileZoom: number;
  towns: { name: string; x: number; y: number; buildings: number; coloured: number; heights: string; hMax: number | null }[];
  totals: { buildings: number; coloured: number };
  sources: { id: string; name: string; url: string; status: "ok" | "unavailable" | "paid"; note: string }[];
}

/** Замер покрытия, снятый скриптом scripts/building-coverage.mjs. */
export async function coverage(): Promise<Coverage | null> {
  const file = path.join(process.cwd(), "data", "building-coverage.json");
  if (!existsSync(file)) return null;
  return JSON.parse(await readFile(file, "utf8")) as Coverage;
}
