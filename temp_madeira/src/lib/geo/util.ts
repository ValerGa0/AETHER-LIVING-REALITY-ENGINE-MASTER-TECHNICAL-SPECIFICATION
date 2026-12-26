import type { Geometry, Position } from "geojson";
import type { IslandId, Territory } from "@/lib/types";

const R = 6371008.8;
const rad = Math.PI / 180;

export const ISLANDS: Record<IslandId, { name: string; lat: number; lon: number }> = {
  madeira: { name: "Мадейра", lat: 32.751, lon: -16.982 },
  "porto-santo": { name: "Порту-Санту", lat: 33.068, lon: -16.341 },
  desertas: { name: "Дезерташ", lat: 32.511, lon: -16.506 },
  selvagens: { name: "Селваженш", lat: 30.143, lon: -15.866 },
};

export const ARCHIPELAGO: Territory = {
  kind: "archipelago",
  id: "archipelago",
  name: "Архипелаг Мадейра",
  lat: 32.75,
  lon: -16.85,
};

export function haversine(lat1: number, lon1: number, lat2: number, lon2: number) {
  const a =
    Math.sin(((lat2 - lat1) * rad) / 2) ** 2 +
    Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(((lon2 - lon1) * rad) / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

export function islandOf(lat: number, lon: number): IslandId {
  if (lat < 31) return "selvagens";
  if (lat > 32.95 && lon > -16.6) return "porto-santo";
  if (lat < 32.62 && lon > -16.62) return "desertas";
  return "madeira";
}

/** Дистанция от точки до отрезка в метрах и ближайшая точка (локальная плоская проекция). */
function toSegment(lat: number, lon: number, a: Position, b: Position) {
  const kx = Math.cos(lat * rad) * R * rad;
  const ky = R * rad;
  const ax = (a[0] - lon) * kx;
  const ay = (a[1] - lat) * ky;
  const dx = (b[0] - a[0]) * kx;
  const dy = (b[1] - a[1]) * ky;
  const len = dx * dx + dy * dy;
  const t = len ? Math.max(0, Math.min(1, -(ax * dx + ay * dy) / len)) : 0;
  const x = ax + t * dx;
  const y = ay + t * dy;
  return { d: Math.hypot(x, y), lon: lon + x / kx, lat: lat + y / ky };
}

export function linesOf(g: Geometry): Position[][] {
  switch (g.type) {
    case "LineString":
      return [g.coordinates];
    case "MultiLineString":
    case "Polygon":
      return g.coordinates;
    case "MultiPolygon":
      return g.coordinates.flat();
    case "Point":
      return [[g.coordinates]];
    default:
      return [];
  }
}

export function nearestOnGeometry(lat: number, lon: number, g: Geometry) {
  let best = { d: Infinity, lat, lon };
  for (const line of linesOf(g)) {
    if (line.length === 1) {
      const d = haversine(lat, lon, line[0][1], line[0][0]);
      if (d < best.d) best = { d, lon: line[0][0], lat: line[0][1] };
    }
    for (let i = 1; i < line.length; i++) {
      const s = toSegment(lat, lon, line[i - 1], line[i]);
      if (s.d < best.d) best = s;
    }
  }
  return best;
}

function inRing(lon: number, lat: number, ring: Position[]) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

export function inGeometry(lon: number, lat: number, g: Geometry) {
  const polys = g.type === "Polygon" ? [g.coordinates] : g.type === "MultiPolygon" ? g.coordinates : [];
  return polys.some((p) => inRing(lon, lat, p[0]) && !p.slice(1).some((h) => inRing(lon, lat, h)));
}

export function lineLength(line: Position[]) {
  let s = 0;
  for (let i = 1; i < line.length; i++) s += haversine(line[i - 1][1], line[i - 1][0], line[i][1], line[i][0]);
  return s;
}

export function ringArea(ring: Position[]) {
  let s = 0;
  const k = Math.cos((ring[0]?.[1] ?? 0) * rad);
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    s += ring[j][0] * k * ring[i][1] - ring[i][0] * k * ring[j][1];
  }
  return Math.abs(s / 2) * (R * rad) ** 2;
}

/** Дуглас–Пекер в градусах. Допуск 0.00003 ≈ 3 м. */
export function simplify(line: Position[], tol = 0.00003): Position[] {
  if (line.length < 3) return line;
  const keep = new Uint8Array(line.length);
  keep[0] = keep[line.length - 1] = 1;
  const stack: [number, number][] = [[0, line.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop()!;
    let max = 0;
    let at = -1;
    const [ax, ay] = line[a];
    const dx = line[b][0] - ax;
    const dy = line[b][1] - ay;
    const len = Math.hypot(dx, dy);
    for (let i = a + 1; i < b; i++) {
      const px = line[i][0] - ax;
      const py = line[i][1] - ay;
      const d = len ? Math.abs(px * dy - py * dx) / len : Math.hypot(px, py);
      if (d > max) {
        max = d;
        at = i;
      }
    }
    if (max > tol && at > 0) {
      keep[at] = 1;
      stack.push([a, at], [at, b]);
    }
  }
  return line.filter((_, i) => keep[i]).map(([x, y]) => [+x.toFixed(6), +y.toFixed(6)]);
}

export function bboxOf(g: Geometry) {
  let [a, b, c, d] = [Infinity, Infinity, -Infinity, -Infinity];
  for (const l of linesOf(g))
    for (const [x, y] of l) {
      a = Math.min(a, x);
      b = Math.min(b, y);
      c = Math.max(c, x);
      d = Math.max(d, y);
    }
  return { minLon: a, minLat: b, maxLon: c, maxLat: d };
}

const COMPASS = ["С", "СВ", "В", "ЮВ", "Ю", "ЮЗ", "З", "СЗ"];
export const compass = (deg: number) => COMPASS[Math.round((((deg % 360) + 360) % 360) / 45) % 8];

/** Полные названия сторон света: языковая модель путает однобуквенные обозначения. */
export const DIR_FULL: Record<string, string> = {
  С: "север", СВ: "северо-восток", В: "восток", ЮВ: "юго-восток", Ю: "юг", ЮЗ: "юго-запад", З: "запад", СЗ: "северо-запад",
};
export const WIND_FROM: Record<string, string> = {
  С: "северный", СВ: "северо-восточный", В: "восточный", ЮВ: "юго-восточный", Ю: "южный", ЮЗ: "юго-западный", З: "западный", СЗ: "северо-западный",
};

export const KIND_LABEL: Record<string, string> = {
  place: "Населённые места",
  peak: "Вершины",
  road: "Дороги",
  stream: "Ручьи и реки",
  levada: "Левады",
  channel: "Прочие каналы",
  water: "Водоёмы",
  beach: "Пляжи",
  viewpoint: "Смотровые точки",
  protected: "Охраняемые территории",
  airport: "Аэропорты и вертодромы",
  port: "Порты и марины",
  lighthouse: "Маяки",
  hospital: "Больницы",
  power: "Электростанции",
  aerialway: "Канатные дороги",
  coastline: "Береговая линия",
  station: "Метеостанции IPMA",
  parish: "Приходы",
  municipality: "Муниципалитеты",
};

export const SUBKIND_LABEL: Record<string, string> = {
  city: "город",
  town: "городок",
  village: "посёлок",
  hamlet: "деревня",
  suburb: "район",
  neighbourhood: "квартал",
  locality: "урочище",
  island: "остров",
  islet: "островок",
  trunk: "скоростная дорога",
  primary: "дорога первой категории",
  secondary: "дорога второй категории",
  tertiary: "местная дорога",
  aerodrome: "аэропорт",
  helipad: "вертодром",
  ferry_terminal: "паромный терминал",
  marina: "марина",
  harbour: "гавань",
};
