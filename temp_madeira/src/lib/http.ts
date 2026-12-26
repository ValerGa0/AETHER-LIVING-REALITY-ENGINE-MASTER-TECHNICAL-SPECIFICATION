import type { Territory, TerritoryKind } from "@/lib/types";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Рабочее пространство: случайный идентификатор браузера, без учётной записи. */
export function workspaceOf(req: Request) {
  const id = req.headers.get("x-workspace");
  return id && UUID.test(id) ? id.toLowerCase() : null;
}
export const isUuid = (s: string | null): s is string => !!s && UUID.test(s);

export class BadRequest extends Error {}

export function requireWorkspace(req: Request) {
  const id = workspaceOf(req);
  if (!id) throw new BadRequest("Нужен заголовок x-workspace с UUID");
  return id;
}

/** Общая обработка ошибок API. */
export function route(fn: (req: Request) => Promise<Response>) {
  return async (req: Request) => {
    try {
      return await fn(req);
    } catch (e) {
      if (e instanceof BadRequest) return Response.json({ error: e.message }, { status: 400 });
      console.error("[api]", new URL(req.url).pathname, e);
      return Response.json({ error: "Сервер не смог выполнить запрос. Попробуйте ещё раз." }, { status: 502 });
    }
  };
}

export function coords(q: URLSearchParams, latKey = "lat", lonKey = "lon") {
  const lat = parseFloat(q.get(latKey) ?? "");
  const lon = parseFloat(q.get(lonKey) ?? "");
  if (!(lat > 29 && lat < 34.5 && lon > -19 && lon < -14)) throw new BadRequest("Координаты вне архипелага Мадейра");
  return { lat, lon };
}

const KINDS: TerritoryKind[] = ["archipelago", "island", "municipality", "parish", "feature", "point"];

export function parseTerritory(v: unknown): Territory {
  const t = v as Territory | null;
  if (!t || !KINDS.includes(t.kind) || typeof t.id !== "string" || typeof t.name !== "string" || !Number.isFinite(t.lat) || !Number.isFinite(t.lon))
    throw new BadRequest("Не указана территория");
  if (!(t.lat > 29 && t.lat < 34.5 && t.lon > -20.5 && t.lon < -14)) throw new BadRequest("Территория вне архипелага Мадейра");
  return { kind: t.kind, id: t.id.slice(0, 120), name: t.name.replace(/\s+/g, " ").slice(0, 120), lat: t.lat, lon: t.lon };
}

const hits = new Map<string, number[]>();
/** Простое ограничение частоты в памяти процесса. */
export function limited(key: string, max: number, windowMs: number) {
  const now = Date.now();
  const list = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (list.length >= max) return true;
  list.push(now);
  hits.set(key, list);
  if (hits.size > 5000) hits.clear();
  return false;
}
export const clientIp = (req: Request) => req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
