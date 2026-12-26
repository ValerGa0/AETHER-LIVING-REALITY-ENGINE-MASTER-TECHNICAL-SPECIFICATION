import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { reports } from "@/db/schema";
import { ask, REPORT_PROMPT } from "@/lib/ai/orchestrator";
import { ensureReady } from "@/lib/connectors/runtime";
import { BadRequest, clientIp, isUuid, limited, parseTerritory, requireWorkspace, route } from "@/lib/http";

export const dynamic = "force-dynamic";
export const maxDuration = 180;

export const GET = route(async (req) => {
  await ensureReady();
  const ws = requireWorkspace(req);
  return Response.json(await db.select().from(reports).where(eq(reports.workspaceId, ws)).orderBy(desc(reports.createdAt)).limit(50));
});

/** POST {territory}: собирает факты и сохраняет аналитический отчёт. */
export const POST = route(async (req) => {
  await ensureReady();
  const ws = requireWorkspace(req);
  const territory = parseTerritory(((await req.json()) as { territory?: unknown }).territory);
  if (limited(`report:${clientIp(req)}`, 4, 60000)) return Response.json({ error: "Слишком много отчётов подряд. Подождите минуту." }, { status: 429 });
  const { content, meta } = await ask({ question: REPORT_PROMPT, territory, workspace: ws, mode: "report", history: [] });
  const [row] = await db.insert(reports).values({ workspaceId: ws, title: `Отчёт: ${territory.name}`, territory, content, meta }).returning();
  return Response.json(row);
});

export const DELETE = route(async (req) => {
  const ws = requireWorkspace(req);
  const id = new URL(req.url).searchParams.get("id");
  if (!isUuid(id)) throw new BadRequest("Неверный идентификатор");
  await db.delete(reports).where(and(eq(reports.id, id), eq(reports.workspaceId, ws)));
  return Response.json({ ok: true });
});
