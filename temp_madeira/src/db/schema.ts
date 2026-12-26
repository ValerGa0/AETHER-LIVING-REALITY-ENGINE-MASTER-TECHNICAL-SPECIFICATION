import {
  bigserial,
  boolean,
  doublePrecision,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import type { Geometry } from "geojson";

const ts = (name: string) => timestamp(name, { withTimezone: true });

/** Географическая база двойника: каждый объект имеет источник и хэш для сравнения версий. */
export const geoFeatures = pgTable(
  "geo_features",
  {
    id: text("id").primaryKey(),
    source: text("source").notNull(),
    kind: text("kind").notNull(),
    subkind: text("subkind"),
    name: text("name"),
    island: text("island").notNull(),
    municipality: text("municipality"),
    parish: text("parish"),
    lon: doublePrecision("lon").notNull(),
    lat: doublePrecision("lat").notNull(),
    minLon: doublePrecision("min_lon").notNull(),
    minLat: doublePrecision("min_lat").notNull(),
    maxLon: doublePrecision("max_lon").notNull(),
    maxLat: doublePrecision("max_lat").notNull(),
    elevation: doublePrecision("elevation"),
    lengthM: doublePrecision("length_m"),
    areaM2: doublePrecision("area_m2"),
    geometry: jsonb("geometry").$type<Geometry>().notNull(),
    tags: jsonb("tags").$type<Record<string, string>>().notNull(),
    hash: text("hash").notNull(),
    updatedAt: ts("updated_at").notNull().defaultNow(),
  },
  (t) => [
    index("geo_kind_idx").on(t.kind, t.subkind),
    index("geo_lonlat_idx").on(t.lon, t.lat),
    index("geo_parish_idx").on(t.parish),
    index("geo_municipality_idx").on(t.municipality),
    index("geo_source_idx").on(t.source),
  ],
);

/** Состояние каждого подключённого источника. */
export const dataSources = pgTable("data_sources", {
  id: text("id").primaryKey(),
  status: text("status").notNull().default("pending"),
  lastAttemptAt: ts("last_attempt_at"),
  lastSuccessAt: ts("last_success_at"),
  dataTime: ts("data_time"),
  latencyMs: integer("latency_ms"),
  records: integer("records"),
  lastError: text("last_error"),
  payload: jsonb("payload"),
});

/** Последовательные метеонаблюдения: основа для поиска изменений. */
export const observations = pgTable(
  "observations",
  {
    stationId: text("station_id").notNull(),
    observedAt: ts("observed_at").notNull(),
    temperature: doublePrecision("temperature"),
    humidity: doublePrecision("humidity"),
    pressure: doublePrecision("pressure"),
    windSpeed: doublePrecision("wind_speed"),
    windDir: text("wind_dir"),
    rain: doublePrecision("rain"),
    radiation: doublePrecision("radiation"),
  },
  (t) => [primaryKey({ columns: [t.stationId, t.observedAt] }), index("obs_time_idx").on(t.observedAt)],
);

export const changeEvents = pgTable(
  "change_events",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    dedupeKey: text("dedupe_key").notNull(),
    sourceId: text("source_id").notNull(),
    kind: text("kind").notNull(),
    title: text("title").notNull(),
    detail: text("detail"),
    entityId: text("entity_id"),
    lon: doublePrecision("lon"),
    lat: doublePrecision("lat"),
    url: text("url"),
    occurredAt: ts("occurred_at").notNull(),
    detectedAt: ts("detected_at").notNull().defaultNow(),
  },
  (t) => [uniqueIndex("change_dedupe_idx").on(t.dedupeKey), index("change_time_idx").on(t.occurredAt)],
);

export const conversations = pgTable(
  "conversations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    workspaceId: uuid("workspace_id").notNull(),
    title: text("title").notNull(),
    /** text или voice: был ли в разговоре голос. */
    channel: text("channel").notNull().default("text"),
    territory: jsonb("territory"),
    createdAt: ts("created_at").notNull().defaultNow(),
    updatedAt: ts("updated_at").notNull().defaultNow(),
  },
  (t) => [index("conversation_ws_idx").on(t.workspaceId, t.updatedAt)],
);

export const messages = pgTable(
  "messages",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    conversationId: uuid("conversation_id").notNull(),
    role: text("role").notNull(),
    content: text("content").notNull(),
    meta: jsonb("meta"),
    createdAt: ts("created_at").notNull().defaultNow(),
  },
  (t) => [index("message_conv_idx").on(t.conversationId, t.id)],
);

export const reports = pgTable(
  "reports",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    workspaceId: uuid("workspace_id").notNull(),
    title: text("title").notNull(),
    territory: jsonb("territory"),
    content: text("content").notNull(),
    meta: jsonb("meta"),
    createdAt: ts("created_at").notNull().defaultNow(),
  },
  (t) => [index("report_ws_idx").on(t.workspaceId, t.createdAt)],
);

/** Личные настройки рабочего пространства: какие источники исследователь отключил у себя. */
export const workspacePrefs = pgTable("workspace_prefs", {
  workspaceId: uuid("workspace_id").primaryKey(),
  disabledSources: jsonb("disabled_sources").$type<string[]>().notNull().default([]),
  /** Когда этому пользователю в последний раз рассказали о новом. */
  lastBriefedAt: ts("last_briefed_at"),
});

/** Граф знаний: узлы (острова, приходы, вершины, статьи, места из Wikidata). */
export const knowledgeNodes = pgTable(
  "knowledge_nodes",
  {
    id: text("id").primaryKey(),
    kind: text("kind").notNull(),
    label: text("label").notNull(),
    props: jsonb("props").$type<Record<string, string | number | null>>().notNull().default({}),
    updatedAt: ts("updated_at").notNull().defaultNow(),
  },
  (t) => [index("node_kind_idx").on(t.kind)],
);

/** Связи графа. Каждая несёт источник и дату, с которой источник её утверждает. */
export const knowledgeEdges = pgTable(
  "knowledge_edges",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    fromId: text("from_id").notNull(),
    toId: text("to_id").notNull(),
    relation: text("relation").notNull(),
    sourceId: text("source_id").notNull(),
    sourceUrl: text("source_url").notNull(),
    observedAt: ts("observed_at").notNull(),
    discoveredAt: ts("discovered_at").notNull().defaultNow(),
  },
  (t) => [uniqueIndex("edge_uniq_idx").on(t.fromId, t.toId, t.relation), index("edge_from_idx").on(t.fromId), index("edge_to_idx").on(t.toId)],
);

/** Утверждения. status: baseline — первое знание о предмете, changed — формулировка или значение изменились. */
export const knowledgeFacts = pgTable(
  "knowledge_facts",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    hash: text("hash").notNull(),
    subjectId: text("subject_id").notNull(),
    text: text("text").notNull(),
    lang: text("lang").notNull(),
    sourceId: text("source_id").notNull(),
    sourceName: text("source_name").notNull(),
    sourceUrl: text("source_url").notNull(),
    observedAt: ts("observed_at").notNull(),
    discoveredAt: ts("discovered_at").notNull().defaultNow(),
    runId: integer("run_id"),
    status: text("status").notNull(),
  },
  (t) => [uniqueIndex("fact_hash_idx").on(t.hash), index("fact_found_idx").on(t.discoveredAt), index("fact_subject_idx").on(t.subjectId)],
);

/** Состояние статей Википедии: по ревизии понимаем, изменилась ли статья. */
export const knowledgeDocs = pgTable("knowledge_docs", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  lang: text("lang").notNull(),
  revid: integer("revid").notNull(),
  revisedAt: ts("revised_at").notNull(),
  url: text("url").notNull(),
  checkedAt: ts("checked_at").notNull().defaultNow(),
  sentences: integer("sentences").notNull().default(0),
});

/** Очередь фоновых задач: переживает перезапуск, повторяет неудачные с нарастающей паузой. */
export const researchJobs = pgTable(
  "research_jobs",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    kind: text("kind").notNull(),
    status: text("status").notNull().default("queued"),
    attempts: integer("attempts").notNull().default(0),
    runAfter: ts("run_after").notNull().defaultNow(),
    startedAt: ts("started_at"),
    finishedAt: ts("finished_at"),
    lastError: text("last_error"),
    result: jsonb("result"),
    /** Параметры задачи: например, территория для исследования. */
    params: jsonb("params"),
    createdAt: ts("created_at").notNull().defaultNow(),
  },
  (t) => [index("job_queue_idx").on(t.status, t.runAfter)],
);

/** Журнал событий цикла, ответов и самопроверки. */
export const researchLog = pgTable(
  "research_log",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    at: ts("at").notNull().defaultNow(),
    level: text("level").notNull(),
    area: text("area").notNull(),
    message: text("message").notNull(),
    data: jsonb("data"),
  },
  (t) => [index("log_at_idx").on(t.at)],
);

/** Настройки цикла: включён ли, как часто обходить, когда был последний обход. */
export const researchState = pgTable("research_state", {
  id: integer("id").primaryKey(),
  enabled: boolean("enabled").notNull().default(true),
  intervalMin: integer("interval_min").notNull().default(60),
  nextSweepAt: ts("next_sweep_at"),
  lastSweepAt: ts("last_sweep_at"),
  startedAt: ts("started_at"),
  stoppedAt: ts("stopped_at"),
});

type L3 = Record<"ru" | "pt" | "en", string>;
export interface EvidenceItem {
  text: L3;
  sourceId: string;
  sourceName: string;
  url: string;
  observedAt: string | null;
}

/** Открытия движка исследований. id постоянный, поэтому повторный обход обновляет запись, а не плодит дубли. */
export const discoveries = pgTable(
  "discoveries",
  {
    id: text("id").primaryKey(),
    category: text("category").notNull(),
    kind: text("kind").notNull(),
    confidence: text("confidence").notNull(),
    title: jsonb("title").$type<L3>().notNull(),
    summary: jsonb("summary").$type<L3>().notNull(),
    value: jsonb("value").$type<L3>(),
    evidence: jsonb("evidence").$type<EvidenceItem[]>().notNull(),
    sourceIds: jsonb("source_ids").$type<string[]>().notNull(),
    lat: doublePrecision("lat").notNull(),
    lon: doublePrecision("lon").notNull(),
    island: text("island").notNull(),
    municipality: text("municipality"),
    parish: text("parish"),
    elevation: doublePrecision("elevation"),
    slope: doublePrecision("slope"),
    aspect: text("aspect"),
    lengthM: doublePrecision("length_m"),
    areaM2: doublePrecision("area_m2"),
    score: integer("score").notNull().default(0),
    firstRunId: integer("first_run_id"),
    lastRunId: integer("last_run_id"),
    firstFoundAt: ts("first_found_at").notNull().defaultNow(),
    checkedAt: ts("checked_at").notNull().defaultNow(),
  },
  (t) => [index("disc_category_idx").on(t.category), index("disc_confidence_idx").on(t.confidence), index("disc_lonlat_idx").on(t.lon, t.lat)],
);

/** Один запуск исследования территории: что нашли, какие источники ответили, где пробелы в данных. */
export const discoveryRuns = pgTable("discovery_runs", {
  id: bigserial("id", { mode: "number" }).primaryKey(),
  territory: jsonb("territory").$type<Record<string, unknown>>().notNull(),
  label: text("label").notNull(),
  trigger: text("trigger").notNull(),
  status: text("status").notNull().default("running"),
  counts: jsonb("counts").$type<Record<string, unknown>>(),
  gaps: jsonb("gaps").$type<{ area: string; text: L3 }[]>(),
  sources: jsonb("sources").$type<{ id: string; name: string; url: string; status: string }[]>(),
  startedAt: ts("started_at").notNull().defaultNow(),
  finishedAt: ts("finished_at"),
});

/** Сохранённые сценарии моделирования: параметры, результаты, источники и дата. Это сценарий, а не прогноз. */
export const simulations = pgTable(
  "simulations",
  {
    id: text("id").primaryKey(),
    scenario: text("scenario").notNull(),
    title: text("title").notNull(),
    territory: jsonb("territory").$type<Record<string, unknown>>().notNull(),
    params: jsonb("params").$type<Record<string, unknown>>().notNull(),
    result: jsonb("result").$type<Record<string, unknown>>().notNull(),
    createdAt: ts("created_at").notNull().defaultNow(),
  },
  (t) => [index("sim_scenario_idx").on(t.scenario, t.createdAt)],
);
