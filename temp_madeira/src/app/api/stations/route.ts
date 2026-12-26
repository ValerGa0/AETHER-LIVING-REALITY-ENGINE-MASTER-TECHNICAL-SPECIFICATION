import { and, asc, eq, gte } from "drizzle-orm";
import { db } from "@/db";
import { observations } from "@/db/schema";
import { ensureReady } from "@/lib/connectors/runtime";
import { route } from "@/lib/http";

export const dynamic = "force-dynamic";

/** GET /api/stations?id=1200522&hours=48: накопленный ряд наблюдений станции. */
export const GET = route(async (req) => {
  await ensureReady();
  const q = new URL(req.url).searchParams;
  const hours = Math.min(Math.max(Number(q.get("hours")) || 48, 1), 24 * 60);
  return Response.json(
    await db
      .select()
      .from(observations)
      .where(and(eq(observations.stationId, q.get("id") ?? ""), gte(observations.observedAt, new Date(Date.now() - hours * 3600e3))))
      .orderBy(asc(observations.observedAt)),
  );
});
