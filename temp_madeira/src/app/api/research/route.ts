import { and, asc, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { conversations, messages } from "@/db/schema";
import { ensureReady } from "@/lib/connectors/runtime";
import { BadRequest, isUuid, requireWorkspace, route } from "@/lib/http";

export const dynamic = "force-dynamic";

/** GET: список исследований. GET ?id=: одно исследование с сообщениями. */
export const GET = route(async (req) => {
  await ensureReady();
  const ws = requireWorkspace(req);
  const id = new URL(req.url).searchParams.get("id");
  if (!id) return Response.json(await db.select().from(conversations).where(eq(conversations.workspaceId, ws)).orderBy(desc(conversations.updatedAt)).limit(100));
  if (!isUuid(id)) throw new BadRequest("Неверный идентификатор");
  const [c] = await db.select().from(conversations).where(and(eq(conversations.id, id), eq(conversations.workspaceId, ws)));
  if (!c) return Response.json({ error: "Исследование не найдено" }, { status: 404 });
  return Response.json({ ...c, messages: await db.select().from(messages).where(eq(messages.conversationId, id)).orderBy(asc(messages.id)) });
});

export const DELETE = route(async (req) => {
  const ws = requireWorkspace(req);
  const id = new URL(req.url).searchParams.get("id");
  if (!isUuid(id)) throw new BadRequest("Неверный идентификатор");
  await db.transaction(async (tx) => {
    const gone = await tx.delete(conversations).where(and(eq(conversations.id, id), eq(conversations.workspaceId, ws))).returning({ id: conversations.id });
    if (gone.length) await tx.delete(messages).where(eq(messages.conversationId, id));
  });
  return Response.json({ ok: true });
});
