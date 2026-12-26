import { PNG } from "pngjs";
import type { Geometry, Position } from "geojson";
import { bboxOf, compass, inGeometry, ringArea } from "./util";

/**
 * Рельеф: открытые тайлы Terrain Tiles (AWS Open Data).
 * Для Мадейры суша взята из EU-DEM (около 25 м), дно океана из ETOPO1.
 */
const TILE_URL = "https://s3.amazonaws.com/elevation-tiles-prod/terrarium";
const cache = new Map<string, Promise<Float32Array>>();

async function load(z: number, x: number, y: number) {
  const res = await fetch(`${TILE_URL}/${z}/${x}/${y}.png`, { signal: AbortSignal.timeout(12000), cache: "no-store" });
  if (!res.ok) throw new Error(`Рельеф: HTTP ${res.status}`);
  const { data } = PNG.sync.read(Buffer.from(await res.arrayBuffer()));
  const out = new Float32Array(256 * 256);
  for (let i = 0; i < out.length; i++) out[i] = data[i * 4] * 256 + data[i * 4 + 1] + data[i * 4 + 2] / 256 - 32768;
  return out;
}

function tile(z: number, x: number, y: number) {
  const key = `${z}/${x}/${y}`;
  let hit = cache.get(key);
  if (!hit) {
    hit = load(z, x, y);
    hit.catch(() => cache.delete(key));
    cache.set(key, hit);
    if (cache.size > 160) cache.delete(cache.keys().next().value!);
  }
  return hit;
}

function toPixel(lat: number, lon: number, z: number) {
  const n = 256 * 2 ** z;
  const s = Math.sin((lat * Math.PI) / 180);
  return { px: ((lon + 180) / 360) * n, py: (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * n };
}

/** Высота или глубина. Глубины есть только до уровня 10, глубже источник заполняет океан нулями. */
export async function elevationAt(lat: number, lon: number, z = 13): Promise<number> {
  const h = await sample(lat, lon, z);
  if (z <= 10 || h !== 0) return h;
  const deep = await sample(lat, lon, 10);
  return deep < 0 ? deep : h;
}

async function sample(lat: number, lon: number, z: number) {
  const { px, py } = toPixel(lat, lon, z);
  const x = px - 0.5;
  const y = py - 0.5;
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const get = async (gx: number, gy: number) => (await tile(z, gx >> 8, gy >> 8))[(gy & 255) * 256 + (gx & 255)];
  const [a, b, c, d] = await Promise.all([get(x0, y0), get(x0 + 1, y0), get(x0, y0 + 1), get(x0 + 1, y0 + 1)]);
  const fx = x - x0;
  const fy = y - y0;
  return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy;
}

export async function slopeAt(lat: number, lon: number, stepM = 30) {
  const dLat = stepM / 111320;
  const dLon = dLat / Math.cos((lat * Math.PI) / 180);
  const [n, s, e, w] = await Promise.all([
    elevationAt(lat + dLat, lon),
    elevationAt(lat - dLat, lon),
    elevationAt(lat, lon + dLon),
    elevationAt(lat, lon - dLon),
  ]);
  const gx = (e - w) / (2 * stepM);
  const gy = (n - s) / (2 * stepM);
  const slope = (Math.atan(Math.hypot(gx, gy)) * 180) / Math.PI;
  const downhill = (Math.atan2(-gx, -gy) * 180) / Math.PI;
  return { slopeDeg: slope, aspect: slope < 1 ? null : compass(downhill) };
}

/** Статистика рельефа внутри полигонов: сетка около 2500 точек, шаг зависит от площади суши. */
export async function reliefStats(polys: Position[][][]) {
  const area = polys.reduce((s, p) => s + ringArea(p[0]), 0);
  const stepM = Math.max(40, Math.sqrt(area / 2500));
  const z = stepM > 300 ? 11 : 12;
  const step = stepM / 111320;
  const values: number[] = [];
  let slopeSum = 0;
  for (const coordinates of polys) {
    const g: Geometry = { type: "Polygon", coordinates };
    const b = bboxOf(g);
    const stepLon = step / Math.cos((b.minLat * Math.PI) / 180);
    for (let lat = b.minLat + step / 2; lat < b.maxLat; lat += step) {
      for (let lon = b.minLon + stepLon / 2; lon < b.maxLon; lon += stepLon) {
        if (!inGeometry(lon, lat, g)) continue;
        const h = await sample(lat, lon, z);
        if (h < 0) continue;
        values.push(h);
        const d = 60 / 111320;
        const e = await sample(lat, lon + d / Math.cos((lat * Math.PI) / 180), z);
        const n = await sample(lat + d, lon, z);
        slopeSum += (Math.atan(Math.hypot((e - h) / 60, (n - h) / 60)) * 180) / Math.PI;
      }
    }
  }
  if (!values.length) return null;
  const edges = [0, 200, 400, 700, 1000, 1400, 1900];
  const bands = edges.slice(0, -1).map((from, i) => ({
    from,
    to: edges[i + 1],
    share: values.filter((v) => v >= from && v < edges[i + 1]).length / values.length,
  }));
  return {
    min: Math.min(...values),
    max: Math.max(...values),
    mean: values.reduce((a, b) => a + b, 0) / values.length,
    meanSlope: slopeSum / values.length,
    bands: bands.filter((b) => b.share > 0),
  };
}

export async function profile(a: [number, number], b: [number, number], n = 120) {
  return Promise.all(
    Array.from({ length: n + 1 }, async (_, i) => {
      const t = i / n;
      const lon = a[0] + (b[0] - a[0]) * t;
      const lat = a[1] + (b[1] - a[1]) * t;
      return { t, lon, lat, h: await elevationAt(lat, lon) };
    }),
  );
}
