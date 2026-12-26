import { route } from "@/lib/http";
import { buildingTile, coverage } from "@/lib/buildings";

export const dynamic = "force-dynamic";

/**
 * GET /api/geo/buildings?x=7421&y=6618 — контуры, высоты и цвет зданий тайла z14 из OpenStreetMap (OpenFreeMap).
 * GET ?coverage=1 — замер покрытия и список проверенных источников 3D-геометрии.
 */
export const GET = route(async (req) => {
  const q = new URL(req.url).searchParams;
  if (q.get("coverage")) {
    const c = await coverage();
    return c ? Response.json(c) : Response.json({ error: "Замер покрытия не найден" }, { status: 404 });
  }
  const x = Number(q.get("x"));
  const y = Number(q.get("y"));
  // Рамка архипелага, чтобы маршрут не служил общим прокси тайлов.
  if (!Number.isInteger(x) || !Number.isInteger(y) || x < 7410 || x > 7432 || y < 6580 || y > 6630) return Response.json({ error: "Тайл вне архипелага" }, { status: 400 });
  const t = await buildingTile(x, y);
  return Response.json(t, { headers: { "cache-control": "public, max-age=86400" } });
});
