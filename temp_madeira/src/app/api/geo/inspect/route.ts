import { coords, route, workspaceOf } from "@/lib/http";
import { disabledFor, liveBundle } from "@/lib/connectors/runtime";
import { inspect } from "@/lib/geo/service";

export const dynamic = "force-dynamic";

/** GET /api/geo/inspect?lat=32.76&lon=-16.94: всё, что двойник знает о точке. */
export const GET = route(async (req) => {
  const { lat, lon } = coords(new URL(req.url).searchParams);
  const ws = workspaceOf(req);
  const [live, off] = await Promise.all([liveBundle(ws, ["ipma-observations"]), disabledFor(ws)]);
  return Response.json(await inspect(lat, lon, live["ipma-observations"].data, off));
});
