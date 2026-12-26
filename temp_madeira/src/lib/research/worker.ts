import { and, asc, count, desc, eq, gte, inArray, lt, ne, or, sql } from "drizzle-orm";
import { db } from "@/db";
import { knowledgeFacts, researchJobs, researchLog, researchState } from "@/db/schema";
import { graphStats } from "@/lib/knowledge/graph";
import { refresh } from "@/lib/connectors/runtime";
import { buildGeoGraph, sweepWikidata, sweepWikipedia } from "./sources";
import { log } from "./log";
import { researchTerritory } from "@/lib/discovery/engine";
import { ISLANDS } from "@/lib/geo/util";

/**
 * Фоновый цикл исследований. Работает в процессе сервера, пока он включён.
 * Очередь в базе: задачи переживают перезапуск, ошибки повторяются с нарастающей паузой, журнал виден в интерфейсе.
 * Остановка отменяет очередь и прерывает текущую задачу.
 */

const SWEEP = ["sweep:wiki", "sweep:wikidata", "graph:geo", "refresh:ipma-observations", "refresh:ipma-warnings", "refresh:ipma-seismic", "refresh:osm-changesets", "refresh:openmeteo-marine", "selfcheck"];
const LABEL: Record<string, string> = {
  discover: "исследование территории", "sweep:wiki": "Википедия", "sweep:wikidata": "Wikidata", "graph:geo": "граф территории", selfcheck: "самопроверка" };
const label = (k: string) => LABEL[k] ?? `обновление ${k.replace("refresh:", "")}`;
const area = (k: string) => (k.startsWith("refresh:") ? k.slice(8) : (k.split(":")[1] ?? k));

type Running = { id: number; kind: string; ctl: AbortController };
type G = { timer?: ReturnType<typeof setInterval>; running: Running[] };
/** Плановый обход и заказанное человеком исследование территории не ждут друг друга. */
const family = (kind: string) => (kind === "discover" ? "discover" : "sweep");
const g = globalThis as typeof globalThis & { __madeiraResearch?: G };
const S: G = (g.__madeiraResearch ??= { running: [] });

async function state() {
  await db.insert(researchState).values({ id: 1, enabled: true, intervalMin: 60, nextSweepAt: new Date(), startedAt: new Date() }).onConflictDoNothing();
  const [row] = await db.select().from(researchState).where(eq(researchState.id, 1));
  return row;
}

async function queued() {
  const [{ n }] = await db.select({ n: count() }).from(researchJobs).where(inArray(researchJobs.status, ["queued", "running"]));
  return Number(n);
}

async function enqueueSweep(intervalMin: number) {
  // В каждый обход добавляем исследование одного острова: они сменяются по кругу.
  const ids = Object.keys(ISLANDS) as (keyof typeof ISLANDS)[];
  const island = ids[Math.floor(Date.now() / 3600000) % ids.length];
  await db.insert(researchJobs).values([...SWEEP.map((kind) => ({ kind })), { kind: "discover", params: { territory: { kind: "island", id: island, ...ISLANDS[island] }, trigger: "schedule" } }]);
  await db.update(researchState).set({ nextSweepAt: new Date(Date.now() + intervalMin * 60000), lastSweepAt: new Date() }).where(eq(researchState.id, 1));
  await log("info", "loop", `Новый обход: ${SWEEP.length} задач в очереди`);
}

function ensureTimer() {
  if (S.timer) return;
  S.timer = setInterval(() => void tick(), 15000);
  S.timer.unref?.();
  setTimeout(() => void tick(), 1500).unref?.();
}

/** Вызывается при старте сервера. Цикл запускается, только если он включён в базе. */
export async function startAutonomy() {
  // Задачи, которые шли при остановке сервера, возвращаем в очередь.
  await db.update(researchJobs).set({ status: "queued", lastError: "прервано перезапуском сервера" }).where(eq(researchJobs.status, "running"));
  const s = await state();
  if (s.enabled) {
    ensureTimer();
    await log("info", "loop", "Цикл исследований запущен вместе с сервером");
  }
  return s;
}

async function tick() {
  try {
    const s = await state();
    if (!s.enabled) return;
    const busy = new Set(S.running.map((r) => family(r.kind)));
    if (busy.has("sweep") && busy.has("discover")) return;
    if (!(await queued()) && (!s.nextSweepAt || s.nextSweepAt.getTime() <= Date.now())) await enqueueSweep(s.intervalMin);
    const jobs = await db
      .select()
      .from(researchJobs)
      .where(and(eq(researchJobs.status, "queued"), lt(researchJobs.runAfter, new Date())))
      // Исследование территории, заказанное человеком, идёт раньше планового обхода.
      .orderBy(sql`case when ${researchJobs.kind} = 'discover' then 0 else 1 end`, asc(researchJobs.id))
      .limit(6);
    // Занимаем свободный поток; второй tick может выбрать ту же задачу, но заявить её сможет только один.
    const job = jobs.find((j) => !busy.has(family(j.kind)));
    if (job) await runJob(job);
  } catch (e) {
    console.error("[research]", e);
  }
}

async function execute(kind: string, signal: AbortSignal, jobId: number, params: unknown): Promise<Record<string, unknown>> {
  if (kind === "discover") {
    const p = (params ?? {}) as { territory?: { kind: string; id: string; name: string; lat: number; lon: number } };
    if (!p.territory) throw new Error("В задаче исследования нет территории");
    const r = await researchTerritory({ territory: { ...p.territory, kind: p.territory.kind as "island" | "municipality" | "parish" | "archipelago" | "feature" | "point" }, trigger: "schedule", jobId, signal });
    return { total: r.counts.total, confirmed: r.counts.confirmed, hypothesis: r.counts.hypothesis, gaps: r.gaps.length };
  }
  if (kind === "sweep:wiki") return { ...(await sweepWikipedia(jobId, signal, log)) };
  if (kind === "sweep:wikidata") return sweepWikidata(jobId, signal);
  if (kind === "graph:geo") return buildGeoGraph(jobId);
  if (kind === "selfcheck") return selfCheck();
  if (kind.startsWith("refresh:")) {
    const id = kind.slice(8);
    await refresh(id);
    return { refreshed: id };
  }
  throw new Error(`Неизвестная задача ${kind}`);
}

async function runJob(job: typeof researchJobs.$inferSelect) {
  const claimed = await db
    .update(researchJobs)
    .set({ status: "running", startedAt: new Date(), attempts: job.attempts + 1 })
    .where(and(eq(researchJobs.id, job.id), eq(researchJobs.status, "queued")))
    .returning({ id: researchJobs.id });
  if (!claimed.length) return;
  const ctl = new AbortController();
  const item: Running = { id: job.id, kind: job.kind, ctl };
  S.running.push(item);
  const started = Date.now();
  try {
    const result = await execute(job.kind, ctl.signal, job.id, job.params);
    await db.update(researchJobs).set({ status: "done", finishedAt: new Date(), result, lastError: null }).where(eq(researchJobs.id, job.id));
    const summary = Object.entries(result)
      .filter(([, v]) => typeof v === "number")
      .map(([k, v]) => `${k} ${v}`)
      .join(", ");
    await log("ok", area(job.kind), `${label(job.kind)}: ${summary || "готово"} (${Math.round((Date.now() - started) / 1000)} с)`, { job: job.id });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    if (ctl.signal.aborted) {
      await db.update(researchJobs).set({ status: "cancelled", finishedAt: new Date(), lastError: "остановлено" }).where(eq(researchJobs.id, job.id));
      await log("warn", area(job.kind), `Остановлено: ${label(job.kind)}`);
    } else {
      const attempts = job.attempts + 1;
      const retry = attempts < 4;
      const pause = attempts * attempts;
      await db
        .update(researchJobs)
        .set({ status: retry ? "queued" : "failed", runAfter: new Date(Date.now() + pause * 60000), lastError: msg.slice(0, 300), finishedAt: new Date() })
        .where(eq(researchJobs.id, job.id));
      await log(retry ? "warn" : "error", area(job.kind), `${label(job.kind)}: ${msg}${retry ? `, повтор через ${pause} мин` : ", попытки кончились"}`, { job: job.id, attempts });
    }
  } finally {
    S.running = S.running.filter((r) => r !== item);
  }
}

/** Проверка качества собственных данных и ответов. Найденные нарушения попадают в журнал. */
async function selfCheck() {
  const [{ facts }] = await db.select({ facts: count() }).from(knowledgeFacts);
  const [{ bad }] = await db
    .select({ bad: count() })
    .from(knowledgeFacts)
    .where(sqlEmpty());
  const since = new Date(Date.now() - 86400e3);
  const quality = await db.select({ data: researchLog.data }).from(researchLog).where(and(eq(researchLog.level, "quality"), gte(researchLog.at, since)));
  const answers = quality.length;
  const unverified = quality.filter((r) => Number((r.data as Record<string, unknown> | null)?.unverified ?? 0) > 0).length;
  const [{ failed }] = await db.select({ failed: count() }).from(researchJobs).where(and(eq(researchJobs.status, "failed"), gte(researchJobs.finishedAt, since)));
  await db.delete(researchLog).where(and(lt(researchLog.at, new Date(Date.now() - 14 * 864e5)), ne(researchLog.level, "error")));
  const warnings: string[] = [];
  if (Number(bad)) warnings.push(`${bad} утверждений без текста или источника`);
  if (answers && unverified / answers > 0.2) warnings.push(`${unverified} из ${answers} ответов за сутки содержали число, которого нет в фактах`);
  if (Number(failed)) warnings.push(`${failed} задач провалились окончательно`);
  await log(warnings.length ? "warn" : "ok", "selfcheck", warnings.length ? warnings.join("; ") : `Проверка пройдена: ${facts} утверждений, у всех есть источник и дата; ответов за сутки ${answers}`, { facts: Number(facts), bad: Number(bad), answers, unverified, failed: Number(failed) });
  return { facts: Number(facts), bad: Number(bad), answers, unverified, failed: Number(failed) };
}

function sqlEmpty() {
  return or(eq(knowledgeFacts.sourceUrl, ""), eq(knowledgeFacts.text, ""), eq(knowledgeFacts.sourceName, ""));
}

/** Запись о каждом ответе: нужна самопроверке. */
export async function recordQuality(meta: { engine: string; check: { total: number; unverified: string[] } | null; voice?: boolean; note?: string | null; composed?: number }) {
  await log("quality", "answer", `Ответ: ${meta.engine}`, { engine: meta.engine, total: meta.check?.total ?? 0, unverified: meta.check?.unverified.length ?? 0, voice: !!meta.voice, composed: meta.composed ?? 0, note: meta.note ?? null });
}

export async function startAutonomyNow() {
  await db.update(researchState).set({ enabled: true, startedAt: new Date(), stoppedAt: null, nextSweepAt: new Date() }).where(eq(researchState.id, 1));
  ensureTimer();
  await log("info", "loop", "Цикл исследований запущен");
}

export async function stopAutonomy() {
  await db.update(researchState).set({ enabled: false, stoppedAt: new Date() }).where(eq(researchState.id, 1));
  for (const r of S.running) r.ctl.abort();
  await db.update(researchJobs).set({ status: "cancelled", finishedAt: new Date(), lastError: "остановлено пользователем" }).where(eq(researchJobs.status, "queued"));
  if (S.timer) clearInterval(S.timer);
  S.timer = undefined;
  await log("warn", "loop", "Цикл исследований остановлен пользователем");
}

/** Внеочередной обход. Возвращает false, если обход уже стоит в очереди. */
export async function sweepNow() {
  if (await queued()) return false;
  await enqueueSweep((await state()).intervalMin);
  return true;
}

export async function autonomyStatus() {
  const s = await state();
  const [jobs, logs, queue, knowledge, last] = await Promise.all([
    db.select({ status: researchJobs.status, n: count() }).from(researchJobs).groupBy(researchJobs.status),
    db.select().from(researchLog).where(ne(researchLog.level, "quality")).orderBy(desc(researchLog.id)).limit(60),
    db.select().from(researchJobs).where(inArray(researchJobs.status, ["queued", "running"])).orderBy(asc(researchJobs.id)).limit(20),
    graphStats(),
    db.select().from(researchLog).where(eq(researchLog.area, "selfcheck")).orderBy(desc(researchLog.id)).limit(1),
  ]);
  return {
    enabled: s.enabled,
    alive: !!S.timer,
    running: !!S.timer && s.enabled,
    currentJob: S.running.map((r) => label(r.kind)).join(", ") || null,
    intervalMin: s.intervalMin,
    startedAt: s.startedAt,
    stoppedAt: s.stoppedAt,
    lastSweepAt: s.lastSweepAt,
    nextSweepAt: s.nextSweepAt,
    jobs: Object.fromEntries(jobs.map((j) => [j.status, Number(j.n)])),
    queue,
    log: logs,
    knowledge,
    selfcheck: last[0] ?? null,
  };
}

/** Разбудить очередь немедленно, не дожидаясь планового тика. */
export const kick = () => void tick();
