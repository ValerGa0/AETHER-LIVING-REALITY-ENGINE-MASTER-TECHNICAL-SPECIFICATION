import { findings } from "@/lib/ai/insights";
import { liveBundle } from "@/lib/connectors/runtime";
import { route, workspaceOf } from "@/lib/http";
import type { FindingView } from "@/lib/types";

export const dynamic = "force-dynamic";

/** GET /api/insights: находки двойника, посчитанные по текущим измерениям. */
export const GET = route(async (req) => {
  const list = await findings(await liveBundle(workspaceOf(req), undefined, 4000));
  return Response.json(list.slice(0, 5).map(({ id, title, ask, lat, lon }): FindingView => ({ id, title, ask, lat, lon })));
});
