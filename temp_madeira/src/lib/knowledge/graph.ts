import { createHash } from "node:crypto";
import { and, count, desc, eq, gte, ilike, inArray, or, sql } from "drizzle-orm";
import { db } from "@/db";
import { changeEvents, knowledgeEdges, knowledgeFacts, knowledgeNodes, workspacePrefs } from "@/db/schema";
import type { Lang } from "@/lib/voice/lang";

/**
 * Граф знаний двойника. Узлы: острова, муниципалитеты, приходы, вершины, населённые места, статьи, места из Wikidata.
 * Связи и утверждения всегда несут источник (sourceId, sourceUrl) и дату, с которой источник это утверждает (observedAt).
 * Дата обнаружения (discoveredAt) отдельно: по ней отличаем то, что узнано недавно, от того, что уже было.
 */
export const hashOf = (...parts: string[]) => createHash("sha256").update(parts.join("\u241f")).digest("hex").slice(0, 40);
const chunks = <T,>(list: T[], n: number) => Array.from({ length: Math.ceil(list.length / n) }, (_, i) => list.slice(i * n, i * n + n));

export interface NodeIn {
  id: string;
  kind: string;
  label: string;
  props?: Record<string, string | number | null>;
}
export interface FactIn {
  subjectId: string;
  text: string;
  lang: Lang;
  sourceId: string;
  sourceName: string;
  sourceUrl: string;
  observedAt: Date;
  runId?: number | null;
}
export interface EdgeIn {
  fromId: string;
  toId: string;
  relation: string;
  sourceId: string;
  sourceUrl: string;
  observedAt: Date;
}

export async function upsertNodes(list: NodeIn[]) {
  const unique = [...new Map(list.map((n) => [n.id, n])).values()];
  for (const part of chunks(unique, 300))
    await db
      .insert(knowledgeNodes)
      .values(part.map((n) => ({ id: n.id, kind: n.kind, label: n.label.slice(0, 200), props: n.props ?? {}, updatedAt: new Date() })))
      .onConflictDoUpdate({ target: knowledgeNodes.id, set: { label: sql`excluded.label`, props: sql`excluded.props`, updatedAt: sql`excluded.updated_at` } });
}

/**
 * Добавляет утверждения. Одинаковый текст о том же предмете не дублируется.
 * baseline: первое знание о предмете. changed: о предмете уже знали, и появилась новая формулировка или новое значение.
 */
export async function addFacts(list: FactIn[]) {
  const subjects = [...new Set(list.map((f) => f.subjectId))];
  const known = new Set<string>();
  for (const part of chunks(subjects, 300))
    (await db.selectDistinct({ s: knowledgeFacts.subjectId }).from(knowledgeFacts).where(inArray(knowledgeFacts.subjectId, part))).forEach((r) => known.add(r.s));
  const rows = list.map((f) => ({ ...f, hash: hashOf(f.subjectId, f.lang, f.text), status: known.has(f.subjectId) ? "changed" : "baseline" }));
  let added = 0;
  const fresh: (FactIn & { hash: string; status: string })[] = [];
  for (const part of chunks(rows, 200)) {
    const ins = await db
      .insert(knowledgeFacts)
      .values(part.map((r) => ({ hash: r.hash, subjectId: r.subjectId, text: r.text.slice(0, 1000), lang: r.lang, sourceId: r.sourceId, sourceName: r.sourceName, sourceUrl: r.sourceUrl, observedAt: r.observedAt, runId: r.runId ?? null, status: r.status })))
      .onConflictDoNothing({ target: knowledgeFacts.hash })
      .returning({ hash: knowledgeFacts.hash });
    const got = new Set(ins.map((i) => i.hash));
    added += ins.length;
    fresh.push(...part.filter((r) => got.has(r.hash)));
  }
  return { added, fresh };
}

export async function addEdges(list: EdgeIn[]) {
  for (const part of chunks(list, 300)) await db.insert(knowledgeEdges).values(part.map((e) => ({ ...e, discoveredAt: new Date() }))).onConflictDoNothing();
}

/** Что узнано с момента since: сначала изменившееся, затем первое знакомство. */
export async function discoveriesSince(since: Date, limit = 8) {
  const where = gte(knowledgeFacts.discoveredAt, since);
  const rows = await db
    .select()
    .from(knowledgeFacts)
    .where(where)
    .orderBy(sql`case when ${knowledgeFacts.status} = 'baseline' then 1 else 0 end`, desc(knowledgeFacts.discoveredAt), desc(knowledgeFacts.id))
    .limit(limit);
  const [{ n }] = await db.select({ n: count() }).from(knowledgeFacts).where(where);
  return { rows, total: Number(n) };
}

/** Зафиксированные изменения среды за период, без правок карты: их слишком много, чтобы говорить о них. */
export async function changesSince(since: Date, limit = 2) {
  return db
    .select()
    .from(changeEvents)
    .where(and(gte(changeEvents.detectedAt, since), inArray(changeEvents.kind, ["earthquake", "warning", "weather-shift", "geo-added", "geo-modified", "geo-removed"])))
    .orderBy(desc(changeEvents.detectedAt))
    .limit(limit);
}

export async function lastBriefed(workspace: string): Promise<Date | null> {
  const [row] = await db.select({ t: workspacePrefs.lastBriefedAt }).from(workspacePrefs).where(eq(workspacePrefs.workspaceId, workspace));
  return row?.t ?? null;
}

/** Отмечает, что этому пользователю уже рассказали о новом. Следующий вопрос начнёт с этого момента. */
export async function markBriefed(workspace: string) {
  const now = new Date();
  await db
    .insert(workspacePrefs)
    .values({ workspaceId: workspace, disabledSources: [], lastBriefedAt: now })
    .onConflictDoUpdate({ target: workspacePrefs.workspaceId, set: { lastBriefedAt: now } });
}

export async function searchFacts(q: string, limit = 40) {
  const term = q.trim().replace(/[%_\\]/g, "").slice(0, 80);
  return db
    .select()
    .from(knowledgeFacts)
    .where(term ? ilike(knowledgeFacts.text, `%${term}%`) : undefined)
    .orderBy(desc(knowledgeFacts.discoveredAt), desc(knowledgeFacts.id))
    .limit(limit);
}

export async function neighborhood(nodeId: string) {
  const edges = await db
    .select()
    .from(knowledgeEdges)
    .where(or(eq(knowledgeEdges.fromId, nodeId), eq(knowledgeEdges.toId, nodeId)))
    .limit(200);
  const ids = [...new Set([nodeId, ...edges.flatMap((e) => [e.fromId, e.toId])])];
  const nodes = await db.select().from(knowledgeNodes).where(inArray(knowledgeNodes.id, ids));
  const facts = await db.select().from(knowledgeFacts).where(eq(knowledgeFacts.subjectId, nodeId)).orderBy(desc(knowledgeFacts.discoveredAt)).limit(40);
  return { nodes, edges, facts };
}

export async function graphStats() {
  const [n] = await db.select({ n: count() }).from(knowledgeNodes);
  const [e] = await db.select({ n: count() }).from(knowledgeEdges);
  const [f] = await db.select({ n: count() }).from(knowledgeFacts);
  const byStatus = await db.select({ status: knowledgeFacts.status, n: count() }).from(knowledgeFacts).groupBy(knowledgeFacts.status);
  return { nodes: Number(n.n), edges: Number(e.n), facts: Number(f.n), byStatus: Object.fromEntries(byStatus.map((r) => [r.status, Number(r.n)])) };
}
