import { route } from "@/lib/http";
import { layer, LAYERS } from "@/lib/geo/service";

export const dynamic = "force-dynamic";

/** GET /api/geo/layer?name=roads: компактная геометрия слоя для сцены. */
export const GET = route(async (req) => {
  const name = new URL(req.url).searchParams.get("name") ?? "";
  if (!Object.hasOwn(LAYERS, name)) return Response.json({ error: "Нет такого слоя", layers: Object.keys(LAYERS) }, { status: 404 });
  return new Response(await layer(name), { headers: { "content-type": "application/json", "cache-control": "public, max-age=300" } });
});
