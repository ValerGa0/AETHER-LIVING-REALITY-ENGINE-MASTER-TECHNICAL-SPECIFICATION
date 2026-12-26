import { parseTerritory, route, workspaceOf } from "@/lib/http";
import { disabledFor } from "@/lib/connectors/runtime";
import { areaStats } from "@/lib/geo/service";

export const dynamic = "force-dynamic";

/** GET /api/geo/stats?kind=municipality&id=...&name=Funchal&lat=..&lon=.. */
export const GET = route(async (req) => {
  const q = new URL(req.url).searchParams;
  const t = parseTerritory({ kind: q.get("kind"), id: q.get("id"), name: q.get("name"), lat: parseFloat(q.get("lat") ?? ""), lon: parseFloat(q.get("lon") ?? "") });
  return Response.json(await areaStats(t, await disabledFor(workspaceOf(req))));
});
