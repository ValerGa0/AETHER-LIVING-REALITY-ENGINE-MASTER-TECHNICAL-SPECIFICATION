import path from "node:path";
import { count, eq } from "drizzle-orm";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { db } from "@/db";
import { dataSources, geoFeatures, workspacePrefs } from "@/db/schema";
import { probeModel } from "@/lib/ai/providers";
import { applyRows, fetchAdmin, fetchOsm, loadSeed } from "@/lib/geo/ingest";
import { checkVoice, prepareVoice } from "@/lib/voice/server";
import type { LiveBundle, LiveId, LivePayloads, SourceView } from "@/lib/types";
import { LIVE } from "./live";
import { sourceDef, SOURCES } from "./registry";

type Row = typeof dataSources.$inferSelect;
type State = {
  ready?: Promise<void>;
  inflight: Map<string, Promise<void>>;
  timer?: NodeJS.Timeout;
  geoVersion: number;
};
const g = globalThis as typeof globalThis & { __madeira?: State };
const state: State = (g.__madeira ??= { inflight: new Map(), geoVersion: 1 });

export const geoVersion = () => state.geoVersion;

const describe = (e: unknown) => {
  if (!(e instanceof Error)) return String(e);
  if (e.name === "TimeoutError") return "Источник не ответил вовремя";
  const cause = (e as { cause?: { code?: string; message?: string } }).cause;
  if (e.message === "fetch failed") return `Соединение не установлено${cause ? ` (${cause.code ?? cause.message})` : ""}`;
  return e.message.slice(0, 300);
};

async function save(id: string, patch: Partial<Row>) {
  await db.insert(dataSources).values({ id, ...patch }).onConflictDoUpdate({ target: dataSources.id, set: patch });
}

/** Единая обёртка обновления: фиксирует успех или ошибку, прежние данные при сбое сохраняются. */
export async function reportStatus(
  id: string,
  job: () => Promise<{ data?: unknown; dataTime?: Date | null; records?: number | null }>,
) {
  const started = Date.now();
  try {
    const r = await job();
    const patch: Partial<Row> = {
      status: "ok",
      lastAttemptAt: new Date(started),
      lastSuccessAt: new Date(),
      latencyMs: Date.now() - started,
      lastError: null,
    };
    if (r.data !== undefined) patch.payload = r.data;
    if (r.dataTime !== undefined) patch.dataTime = r.dataTime;
    if (r.records !== undefined) patch.records = r.records;
    await save(id, patch);
  } catch (e) {
    console.error(`[source:${id}]`, describe(e));
    await save(id, { status: "error", lastAttemptAt: new Date(started), latencyMs: Date.now() - started, lastError: describe(e) });
    throw e;
  }
}

async function run(id: string) {
  if (id in LIVE) return reportStatus(id, LIVE[id as LiveId]);
  if (id === "osm-geodata")
    return reportStatus(id, async () => {
      const { rows, dataTime } = await fetchOsm();
      const r = await applyRows(id, rows, dataTime);
      state.geoVersion++;
      return { dataTime, records: r.total };
    });
  if (id === "irig-admin")
    return reportStatus(id, async () => {
      const rows = await fetchAdmin();
      await applyRows(id, rows, new Date());
      state.geoVersion++;
      return { dataTime: new Date("2020-12-31T00:00:00Z"), records: rows.length };
    });
  if (id === "voice") return reportStatus(id, async () => ({ data: checkVoice() }));
  if (id === "llm") return reportStatus(id, async () => ({ data: await probeModel() }));
  const probe = sourceDef(id)?.probe;
  if (!probe) throw new Error("Неизвестный источник");
  return reportStatus(id, async () => {
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    const res = await fetch(probe.replace("{yesterday}", yesterday), { headers: { "user-agent": "MadeiraAI-DigitalTwin/1.0" }, signal: AbortSignal.timeout(12000), cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    await res.arrayBuffer();
    return id === "viirs" ? { dataTime: new Date(`${yesterday}T13:00:00Z`) } : {};
  });
}

export function refresh(id: string) {
  let job = state.inflight.get(id);
  if (!job) {
    job = run(id).finally(() => state.inflight.delete(id));
    state.inflight.set(id, job);
  }
  return job;
}

const isDue = (row: Row | undefined, ttl: number) => {
  if (!row?.lastAttemptAt) return true;
  const wait = row.status === "error" ? Math.min(ttl, 120) : ttl;
  return Date.now() - +row.lastAttemptAt > wait * 1000;
};

/** Подготовка базы: схема, первая загрузка географии, запуск планировщика. */
export function ensureReady() {
  state.ready ??= boot().catch((e) => {
    state.ready = undefined;
    throw e;
  });
  return state.ready;
}

async function boot() {
  await migrate(db, { migrationsFolder: path.join(process.cwd(), "drizzle") });
  const [{ n }] = await db.select({ n: count() }).from(geoFeatures);
  if (n === 0) {
    const seed = await loadSeed();
    if (seed) {
      await save("osm-geodata", { status: "ok", lastSuccessAt: seed.osmTime, lastAttemptAt: seed.osmTime, dataTime: seed.osmTime, records: seed.count });
      await save("irig-admin", { status: "ok", lastSuccessAt: seed.adminTime, lastAttemptAt: seed.adminTime, dataTime: new Date("2020-12-31T00:00:00Z"), records: 65 });
    } else {
      await refresh("irig-admin").catch(() => {});
      await refresh("osm-geodata").catch(() => {});
    }
  }
  if (!state.timer) {
    const tick = () => void refreshDue().catch((e) => console.error("[scheduler]", describe(e)));
    state.timer = setInterval(tick, 5 * 60 * 1000);
    state.timer.unref?.();
    setTimeout(tick, 500).unref?.();
    // Модели речи скачиваются один раз и в фоне; пока их нет, сайт работает как обычно.
    prepareVoice()
      .then(() => refresh("voice"))
      .catch(() => {});
    // Цикл исследований стартует вместе с сервером, если включён.
    const { startAutonomy } = await import("@/lib/research/worker");
    await startAutonomy().catch((e: unknown) => console.error("[research]", e));
  }
}

async function refreshDue() {
  const rows = new Map((await db.select().from(dataSources)).map((r) => [r.id, r]));
  await Promise.allSettled(
    SOURCES.filter((s) => s.id !== "adsb-flights" && isDue(rows.get(s.id), s.ttl)).map((s) => refresh(s.id)),
  );
}

export async function disabledFor(workspace: string | null): Promise<Set<string>> {
  if (!workspace) return new Set();
  const [row] = await db.select().from(workspacePrefs).where(eq(workspacePrefs.workspaceId, workspace));
  return new Set(row?.disabledSources ?? []);
}

export async function setDisabled(workspace: string, id: string, off: boolean) {
  const cur = await disabledFor(workspace);
  if (off) cur.add(id);
  else cur.delete(id);
  const disabledSources = [...cur];
  await db.insert(workspacePrefs).values({ workspaceId: workspace, disabledSources }).onConflictDoUpdate({ target: workspacePrefs.workspaceId, set: { disabledSources } });
}

function statusOf(row: Row | undefined, ttl: number, off: boolean): SourceView["status"] {
  if (off) return "disabled";
  if (!row || row.status === "pending") return "pending";
  if (row.status === "error") return row.lastSuccessAt && (row.payload || row.records) ? "stale" : "error";
  return "ok";
}

const iso = (d: Date | null | undefined) => d?.toISOString() ?? null;

export async function listSources(workspace: string | null): Promise<SourceView[]> {
  await ensureReady();
  const [rows, off] = await Promise.all([db.select().from(dataSources), disabledFor(workspace)]);
  const map = new Map(rows.map((r) => [r.id, r]));
  return SOURCES.map(({ ttl, probe: _probe, ...s }) => {
    const r = map.get(s.id);
    return {
      ...s,
      status: statusOf(r, ttl, off.has(s.id)),
      lastAttemptAt: iso(r?.lastAttemptAt),
      lastSuccessAt: iso(r?.lastSuccessAt),
      dataTime: iso(r?.dataTime),
      latencyMs: r?.latencyMs ?? null,
      records: r?.records ?? null,
      lastError: r?.lastError ?? null,
    };
  });
}

/** Живые данные: устаревшие обновляются на лету, при сбое отдаётся последняя удачная копия с пометкой. */
export async function liveBundle(workspace: string | null, only?: LiveId[], maxWait = 25000): Promise<LiveBundle> {
  await ensureReady();
  const ids = only ?? (Object.keys(LIVE) as LiveId[]);
  const off = await disabledFor(workspace);
  const load = async () => new Map((await db.select().from(dataSources)).map((r) => [r.id, r]));
  let rows = await load();
  const due = ids.filter((id) => !off.has(id) && isDue(rows.get(id), sourceDef(id)!.ttl));
  if (due.length) {
    await Promise.race([Promise.allSettled(due.map(refresh)), new Promise((r) => setTimeout(r, maxWait))]);
    rows = await load();
  }
  return Object.fromEntries(
    ids.map((id) => {
      const r = rows.get(id);
      const isOff = off.has(id);
      return [
        id,
        {
          data: isOff ? null : ((r?.payload ?? null) as LivePayloads[LiveId] | null),
          status: statusOf(r, sourceDef(id)!.ttl, isOff),
          dataTime: iso(r?.dataTime),
          fetchedAt: iso(r?.lastSuccessAt),
          error: isOff ? "Источник отключён в вашем рабочем пространстве" : (r?.lastError ?? null),
        },
      ];
    }),
  ) as LiveBundle;
}
