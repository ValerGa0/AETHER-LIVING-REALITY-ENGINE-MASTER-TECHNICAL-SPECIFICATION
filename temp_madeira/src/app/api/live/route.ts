import { route, workspaceOf } from "@/lib/http";
import { LIVE } from "@/lib/connectors/live";
import { liveBundle } from "@/lib/connectors/runtime";
import type { LiveId } from "@/lib/types";

export const dynamic = "force-dynamic";

/** GET /api/live или /api/live?only=adsb-flights */
export const GET = route(async (req) => {
  const only = new URL(req.url).searchParams.get("only")?.split(",").filter((id): id is LiveId => Object.hasOwn(LIVE, id));
  return Response.json(await liveBundle(workspaceOf(req), only?.length ? only : undefined));
});
