import { route } from "@/lib/http";
import { searchFeatures } from "@/lib/geo/service";
import { eq } from "drizzle-orm";
import { geoFeatures } from "@/db/schema";

export const dynamic = "force-dynamic";

/** GET /api/geo/features?q=Areeiro&kinds=peak,place&island=madeira&limit=50 */
export const GET = route(async (req) => {
  const q = new URL(req.url).searchParams;
  const island = q.get("island");
  const items = await searchFeatures({
    q: q.get("q")?.slice(0, 80) ?? undefined,
    kinds: q.get("kinds")?.split(",").filter(Boolean),
    scope: island ? eq(geoFeatures.island, island) : undefined,
    limit: Math.max(1, Number(q.get("limit")) || 50),
  });
  return Response.json({ count: items.length, items });
});
