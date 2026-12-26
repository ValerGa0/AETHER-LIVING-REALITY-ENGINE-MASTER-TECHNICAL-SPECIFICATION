import { and, desc, eq, notInArray } from "drizzle-orm";
import { db } from "@/db";
import { changeEvents } from "@/db/schema";
import { disabledFor, ensureReady } from "@/lib/connectors/runtime";
import { route, workspaceOf } from "@/lib/http";

export const dynamic = "force-dynamic";

/** GET /api/history?kind=earthquake: журнал изменений территории и среды. */
export const GET = route(async (req) => {
  await ensureReady();
  const kind = new URL(req.url).searchParams.get("kind");
  const off = [...(await disabledFor(workspaceOf(req)))];
  return Response.json(
    await db
      .select()
      .from(changeEvents)
      .where(and(kind ? eq(changeEvents.kind, kind) : undefined, off.length ? notInArray(changeEvents.sourceId, off) : undefined))
      .orderBy(desc(changeEvents.occurredAt))
      .limit(150),
  );
});
