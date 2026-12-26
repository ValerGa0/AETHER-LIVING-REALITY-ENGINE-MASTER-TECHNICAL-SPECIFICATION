import { and, asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { conversations, messages } from "@/db/schema";
import { ask, Interrupted, type Answer } from "@/lib/ai/orchestrator";
import { ensureReady } from "@/lib/connectors/runtime";
import { BadRequest, clientIp, isUuid, limited, parseTerritory, requireWorkspace, route } from "@/lib/http";
import { isLang } from "@/lib/voice/lang";
import { recordQuality } from "@/lib/research/worker";

export const dynamic = "force-dynamic";
export const maxDuration = 180;

/**
 * POST {message, territory, conversationId?, voice?, lang?, gender?}. Ответ: поток NDJSON.
 * step: что делает система; focus: место, о котором спросили; part: готовое предложение; answer: итог с источниками.
 */
export const POST = route(async (req) => {
  await ensureReady();
  const ws = requireWorkspace(req);
  const body = (await req.json()) as { message?: string; territory?: unknown; conversationId?: string | null; voice?: boolean; lang?: string; gender?: string };
  const question = body.message?.trim() ?? "";
  if (!question || question.length > 2000) throw new BadRequest("Вопрос должен содержать от 1 до 2000 символов");
  const territory = parseTerritory(body.territory);
  const voice = body.voice === true;
  if (limited(`ai:${clientIp(req)}`, voice ? 24 : 10, 60000)) return Response.json({ error: "Слишком много вопросов подряд. Подождите минуту." }, { status: 429 });

  let id = isUuid(body.conversationId ?? null) ? body.conversationId! : null;
  if (id) {
    const [own] = await db.select({ id: conversations.id }).from(conversations).where(and(eq(conversations.id, id), eq(conversations.workspaceId, ws)));
    if (!own) id = null;
  }
  const history = id ? await db.select().from(messages).where(eq(messages.conversationId, id)).orderBy(asc(messages.id)) : [];

  const store = async (a: Answer) => {
    if (!id) {
      const [c] = await db.insert(conversations).values({ workspaceId: ws, title: question.slice(0, 90), territory: a.territory, channel: voice ? "voice" : "text" }).returning({ id: conversations.id });
      id = c.id;
    } else await db.update(conversations).set({ updatedAt: new Date(), territory: a.territory, ...(voice ? { channel: "voice" } : {}) }).where(eq(conversations.id, id));
    await db.insert(messages).values([
      { conversationId: id, role: "user", content: question, meta: { territory: a.territory, voice, lang: a.meta.lang } },
      { conversationId: id, role: "assistant", content: a.content, meta: a.meta },
    ]);
    return id;
  };

  const enc = new TextEncoder();
  const stream = new ReadableStream({
    async start(ctrl) {
      let open = true;
      const send = (o: unknown) => {
        if (!open) return;
        try {
          ctrl.enqueue(enc.encode(JSON.stringify(o) + "\n"));
        } catch {
          open = false;
        }
      };
      try {
        const a = await ask({
          question,
          territory,
          workspace: ws,
          mode: voice ? "voice" : "chat",
          lang: isLang(body.lang) ? body.lang : undefined,
          gender: body.gender === "f" ? "f" : "m",
          history: history.map((m) => ({ role: m.role as "user" | "assistant", content: m.content })),
          signal: req.signal,
          onStep: (step, label) => send({ type: "step", id: step, label }),
          onFocus: (t) => send({ type: "focus", territory: t }),
          onOverlay: (o) => send({ type: "overlay", overlay: o }),
          onPart: (p) => send({ type: "part", ...p }),
        });
        void recordQuality(a.meta).catch(() => {});
        send({ type: "answer", conversationId: await store(a), content: a.content, meta: a.meta, territory: a.territory });
      } catch (e) {
        // Человек перебил: в истории остаётся то, что успело прозвучать.
        if (e instanceof Interrupted) {
          if (e.answer.content) await store(e.answer).catch((err) => console.error("[ai] не сохранено", err));
        } else {
          console.error("[ai]", e);
          send({ type: "error", error: "Не удалось подготовить ответ. Попробуйте ещё раз." });
        }
      }
      if (open)
        try {
          ctrl.close();
        } catch {}
    },
  });
  return new Response(stream, { headers: { "content-type": "application/x-ndjson; charset=utf-8", "cache-control": "no-store", "x-accel-buffering": "no" } });
});
