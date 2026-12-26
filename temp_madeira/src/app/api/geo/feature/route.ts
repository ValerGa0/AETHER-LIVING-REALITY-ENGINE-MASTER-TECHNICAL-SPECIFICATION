import { route } from "@/lib/http";
import { getFeature } from "@/lib/geo/service";

export const dynamic = "force-dynamic";

/** GET /api/geo/feature?id=osm:node/123: полная запись с геометрией и тегами. */
export const GET = route(async (req) => {
  const row = await getFeature(new URL(req.url).searchParams.get("id") ?? "");
  return row ? Response.json(row) : Response.json({ error: "Объект не найден" }, { status: 404 });
});
