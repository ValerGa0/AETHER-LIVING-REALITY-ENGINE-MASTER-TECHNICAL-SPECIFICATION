module.exports = [
"[externals]/assert [external] (assert, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("assert", () => require("assert"));

module.exports = mod;
}),
"[externals]/buffer [external] (buffer, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("buffer", () => require("buffer"));

module.exports = mod;
}),
"[externals]/node:child_process [external] (node:child_process, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("node:child_process", () => require("node:child_process"));

module.exports = mod;
}),
"[externals]/node:crypto [external] (node:crypto, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("node:crypto", () => require("node:crypto"));

module.exports = mod;
}),
"[externals]/node:events [external] (node:events, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("node:events", () => require("node:events"));

module.exports = mod;
}),
"[externals]/node:fs [external] (node:fs, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("node:fs", () => require("node:fs"));

module.exports = mod;
}),
"[externals]/node:fs/promises [external] (node:fs/promises, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("node:fs/promises", () => require("node:fs/promises"));

module.exports = mod;
}),
"[externals]/node:os [external] (node:os, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("node:os", () => require("node:os"));

module.exports = mod;
}),
"[externals]/node:path [external] (node:path, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("node:path", () => require("node:path"));

module.exports = mod;
}),
"[externals]/node:util [external] (node:util, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("node:util", () => require("node:util"));

module.exports = mod;
}),
"[externals]/node:zlib [external] (node:zlib, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("node:zlib", () => require("node:zlib"));

module.exports = mod;
}),
"[externals]/stream [external] (stream, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("stream", () => require("stream"));

module.exports = mod;
}),
"[externals]/util [external] (util, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("util", () => require("util"));

module.exports = mod;
}),
"[externals]/zlib [external] (zlib, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("zlib", () => require("zlib"));

module.exports = mod;
}),
"[project]/temp_madeira/src/db/index.ts [instrumentation] (ecmascript)", ((__turbopack_context__) => {
"use strict";

return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {
__turbopack_context__.s([
    "db",
    ()=>db,
    "pool",
    ()=>pool
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$node$2d$postgres$2f$driver$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/temp_madeira/node_modules/drizzle-orm/node-postgres/driver.js [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$externals$5d2f$pg__$5b$external$5d$__$28$pg$2c$__esm_import$2c$__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$pg$29$__ = __turbopack_context__.i("[externals]/pg [external] (pg, esm_import, [project]/temp_madeira/node_modules/pg)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$node$2d$postgres$2f$driver$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__,
    __TURBOPACK__imported__module__$5b$externals$5d2f$pg__$5b$external$5d$__$28$pg$2c$__esm_import$2c$__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$pg$29$__
]);
[__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$node$2d$postgres$2f$driver$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__, __TURBOPACK__imported__module__$5b$externals$5d2f$pg__$5b$external$5d$__$28$pg$2c$__esm_import$2c$__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$pg$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
;
;
const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
    throw new Error("DATABASE_URL is required");
}
const globalForDb = globalThis;
const pool = globalForDb.__arenaNextJsPostgresqlPool ?? new __TURBOPACK__imported__module__$5b$externals$5d2f$pg__$5b$external$5d$__$28$pg$2c$__esm_import$2c$__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$pg$29$__["Pool"]({
    connectionString: databaseUrl
});
if ("TURBOPACK compile-time truthy", 1) {
    globalForDb.__arenaNextJsPostgresqlPool = pool;
}
const db = (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$node$2d$postgres$2f$driver$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["drizzle"])(pool);
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);}),
"[project]/temp_madeira/src/db/schema.ts [instrumentation] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "changeEvents",
    ()=>changeEvents,
    "conversations",
    ()=>conversations,
    "dataSources",
    ()=>dataSources,
    "discoveries",
    ()=>discoveries,
    "discoveryRuns",
    ()=>discoveryRuns,
    "geoFeatures",
    ()=>geoFeatures,
    "knowledgeDocs",
    ()=>knowledgeDocs,
    "knowledgeEdges",
    ()=>knowledgeEdges,
    "knowledgeFacts",
    ()=>knowledgeFacts,
    "knowledgeNodes",
    ()=>knowledgeNodes,
    "messages",
    ()=>messages,
    "observations",
    ()=>observations,
    "reports",
    ()=>reports,
    "researchJobs",
    ()=>researchJobs,
    "researchLog",
    ()=>researchLog,
    "researchState",
    ()=>researchState,
    "simulations",
    ()=>simulations,
    "workspacePrefs",
    ()=>workspacePrefs
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$bigserial$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/temp_madeira/node_modules/drizzle-orm/pg-core/columns/bigserial.js [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$boolean$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/temp_madeira/node_modules/drizzle-orm/pg-core/columns/boolean.js [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$double$2d$precision$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/temp_madeira/node_modules/drizzle-orm/pg-core/columns/double-precision.js [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$indexes$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/temp_madeira/node_modules/drizzle-orm/pg-core/indexes.js [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$integer$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/temp_madeira/node_modules/drizzle-orm/pg-core/columns/integer.js [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$jsonb$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/temp_madeira/node_modules/drizzle-orm/pg-core/columns/jsonb.js [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$table$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/temp_madeira/node_modules/drizzle-orm/pg-core/table.js [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$primary$2d$keys$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/temp_madeira/node_modules/drizzle-orm/pg-core/primary-keys.js [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/temp_madeira/node_modules/drizzle-orm/pg-core/columns/text.js [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$timestamp$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/temp_madeira/node_modules/drizzle-orm/pg-core/columns/timestamp.js [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$uuid$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/temp_madeira/node_modules/drizzle-orm/pg-core/columns/uuid.js [instrumentation] (ecmascript)");
;
const ts = (name)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$timestamp$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["timestamp"])(name, {
        withTimezone: true
    });
const geoFeatures = (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$table$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["pgTable"])("geo_features", {
    id: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("id").primaryKey(),
    source: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("source").notNull(),
    kind: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("kind").notNull(),
    subkind: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("subkind"),
    name: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("name"),
    island: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("island").notNull(),
    municipality: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("municipality"),
    parish: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("parish"),
    lon: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$double$2d$precision$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["doublePrecision"])("lon").notNull(),
    lat: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$double$2d$precision$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["doublePrecision"])("lat").notNull(),
    minLon: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$double$2d$precision$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["doublePrecision"])("min_lon").notNull(),
    minLat: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$double$2d$precision$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["doublePrecision"])("min_lat").notNull(),
    maxLon: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$double$2d$precision$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["doublePrecision"])("max_lon").notNull(),
    maxLat: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$double$2d$precision$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["doublePrecision"])("max_lat").notNull(),
    elevation: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$double$2d$precision$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["doublePrecision"])("elevation"),
    lengthM: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$double$2d$precision$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["doublePrecision"])("length_m"),
    areaM2: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$double$2d$precision$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["doublePrecision"])("area_m2"),
    geometry: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$jsonb$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["jsonb"])("geometry").$type().notNull(),
    tags: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$jsonb$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["jsonb"])("tags").$type().notNull(),
    hash: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("hash").notNull(),
    updatedAt: ts("updated_at").notNull().defaultNow()
}, (t)=>[
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$indexes$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["index"])("geo_kind_idx").on(t.kind, t.subkind),
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$indexes$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["index"])("geo_lonlat_idx").on(t.lon, t.lat),
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$indexes$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["index"])("geo_parish_idx").on(t.parish),
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$indexes$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["index"])("geo_municipality_idx").on(t.municipality),
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$indexes$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["index"])("geo_source_idx").on(t.source)
    ]);
const dataSources = (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$table$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["pgTable"])("data_sources", {
    id: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("id").primaryKey(),
    status: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("status").notNull().default("pending"),
    lastAttemptAt: ts("last_attempt_at"),
    lastSuccessAt: ts("last_success_at"),
    dataTime: ts("data_time"),
    latencyMs: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$integer$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["integer"])("latency_ms"),
    records: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$integer$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["integer"])("records"),
    lastError: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("last_error"),
    payload: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$jsonb$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["jsonb"])("payload")
});
const observations = (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$table$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["pgTable"])("observations", {
    stationId: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("station_id").notNull(),
    observedAt: ts("observed_at").notNull(),
    temperature: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$double$2d$precision$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["doublePrecision"])("temperature"),
    humidity: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$double$2d$precision$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["doublePrecision"])("humidity"),
    pressure: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$double$2d$precision$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["doublePrecision"])("pressure"),
    windSpeed: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$double$2d$precision$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["doublePrecision"])("wind_speed"),
    windDir: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("wind_dir"),
    rain: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$double$2d$precision$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["doublePrecision"])("rain"),
    radiation: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$double$2d$precision$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["doublePrecision"])("radiation")
}, (t)=>[
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$primary$2d$keys$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["primaryKey"])({
            columns: [
                t.stationId,
                t.observedAt
            ]
        }),
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$indexes$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["index"])("obs_time_idx").on(t.observedAt)
    ]);
const changeEvents = (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$table$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["pgTable"])("change_events", {
    id: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$bigserial$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["bigserial"])("id", {
        mode: "number"
    }).primaryKey(),
    dedupeKey: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("dedupe_key").notNull(),
    sourceId: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("source_id").notNull(),
    kind: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("kind").notNull(),
    title: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("title").notNull(),
    detail: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("detail"),
    entityId: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("entity_id"),
    lon: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$double$2d$precision$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["doublePrecision"])("lon"),
    lat: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$double$2d$precision$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["doublePrecision"])("lat"),
    url: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("url"),
    occurredAt: ts("occurred_at").notNull(),
    detectedAt: ts("detected_at").notNull().defaultNow()
}, (t)=>[
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$indexes$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["uniqueIndex"])("change_dedupe_idx").on(t.dedupeKey),
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$indexes$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["index"])("change_time_idx").on(t.occurredAt)
    ]);
const conversations = (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$table$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["pgTable"])("conversations", {
    id: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$uuid$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["uuid"])("id").primaryKey().defaultRandom(),
    workspaceId: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$uuid$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["uuid"])("workspace_id").notNull(),
    title: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("title").notNull(),
    /** text или voice: был ли в разговоре голос. */ channel: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("channel").notNull().default("text"),
    territory: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$jsonb$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["jsonb"])("territory"),
    createdAt: ts("created_at").notNull().defaultNow(),
    updatedAt: ts("updated_at").notNull().defaultNow()
}, (t)=>[
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$indexes$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["index"])("conversation_ws_idx").on(t.workspaceId, t.updatedAt)
    ]);
const messages = (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$table$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["pgTable"])("messages", {
    id: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$bigserial$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["bigserial"])("id", {
        mode: "number"
    }).primaryKey(),
    conversationId: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$uuid$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["uuid"])("conversation_id").notNull(),
    role: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("role").notNull(),
    content: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("content").notNull(),
    meta: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$jsonb$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["jsonb"])("meta"),
    createdAt: ts("created_at").notNull().defaultNow()
}, (t)=>[
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$indexes$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["index"])("message_conv_idx").on(t.conversationId, t.id)
    ]);
const reports = (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$table$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["pgTable"])("reports", {
    id: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$uuid$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["uuid"])("id").primaryKey().defaultRandom(),
    workspaceId: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$uuid$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["uuid"])("workspace_id").notNull(),
    title: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("title").notNull(),
    territory: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$jsonb$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["jsonb"])("territory"),
    content: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("content").notNull(),
    meta: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$jsonb$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["jsonb"])("meta"),
    createdAt: ts("created_at").notNull().defaultNow()
}, (t)=>[
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$indexes$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["index"])("report_ws_idx").on(t.workspaceId, t.createdAt)
    ]);
const workspacePrefs = (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$table$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["pgTable"])("workspace_prefs", {
    workspaceId: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$uuid$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["uuid"])("workspace_id").primaryKey(),
    disabledSources: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$jsonb$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["jsonb"])("disabled_sources").$type().notNull().default([]),
    /** Когда этому пользователю в последний раз рассказали о новом. */ lastBriefedAt: ts("last_briefed_at")
});
const knowledgeNodes = (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$table$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["pgTable"])("knowledge_nodes", {
    id: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("id").primaryKey(),
    kind: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("kind").notNull(),
    label: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("label").notNull(),
    props: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$jsonb$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["jsonb"])("props").$type().notNull().default({}),
    updatedAt: ts("updated_at").notNull().defaultNow()
}, (t)=>[
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$indexes$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["index"])("node_kind_idx").on(t.kind)
    ]);
const knowledgeEdges = (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$table$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["pgTable"])("knowledge_edges", {
    id: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$bigserial$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["bigserial"])("id", {
        mode: "number"
    }).primaryKey(),
    fromId: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("from_id").notNull(),
    toId: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("to_id").notNull(),
    relation: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("relation").notNull(),
    sourceId: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("source_id").notNull(),
    sourceUrl: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("source_url").notNull(),
    observedAt: ts("observed_at").notNull(),
    discoveredAt: ts("discovered_at").notNull().defaultNow()
}, (t)=>[
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$indexes$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["uniqueIndex"])("edge_uniq_idx").on(t.fromId, t.toId, t.relation),
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$indexes$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["index"])("edge_from_idx").on(t.fromId),
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$indexes$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["index"])("edge_to_idx").on(t.toId)
    ]);
const knowledgeFacts = (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$table$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["pgTable"])("knowledge_facts", {
    id: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$bigserial$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["bigserial"])("id", {
        mode: "number"
    }).primaryKey(),
    hash: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("hash").notNull(),
    subjectId: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("subject_id").notNull(),
    text: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("text").notNull(),
    lang: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("lang").notNull(),
    sourceId: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("source_id").notNull(),
    sourceName: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("source_name").notNull(),
    sourceUrl: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("source_url").notNull(),
    observedAt: ts("observed_at").notNull(),
    discoveredAt: ts("discovered_at").notNull().defaultNow(),
    runId: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$integer$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["integer"])("run_id"),
    status: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("status").notNull()
}, (t)=>[
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$indexes$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["uniqueIndex"])("fact_hash_idx").on(t.hash),
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$indexes$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["index"])("fact_found_idx").on(t.discoveredAt),
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$indexes$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["index"])("fact_subject_idx").on(t.subjectId)
    ]);
const knowledgeDocs = (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$table$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["pgTable"])("knowledge_docs", {
    id: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("id").primaryKey(),
    title: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("title").notNull(),
    lang: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("lang").notNull(),
    revid: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$integer$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["integer"])("revid").notNull(),
    revisedAt: ts("revised_at").notNull(),
    url: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("url").notNull(),
    checkedAt: ts("checked_at").notNull().defaultNow(),
    sentences: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$integer$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["integer"])("sentences").notNull().default(0)
});
const researchJobs = (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$table$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["pgTable"])("research_jobs", {
    id: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$bigserial$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["bigserial"])("id", {
        mode: "number"
    }).primaryKey(),
    kind: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("kind").notNull(),
    status: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("status").notNull().default("queued"),
    attempts: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$integer$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["integer"])("attempts").notNull().default(0),
    runAfter: ts("run_after").notNull().defaultNow(),
    startedAt: ts("started_at"),
    finishedAt: ts("finished_at"),
    lastError: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("last_error"),
    result: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$jsonb$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["jsonb"])("result"),
    /** Параметры задачи: например, территория для исследования. */ params: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$jsonb$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["jsonb"])("params"),
    createdAt: ts("created_at").notNull().defaultNow()
}, (t)=>[
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$indexes$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["index"])("job_queue_idx").on(t.status, t.runAfter)
    ]);
const researchLog = (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$table$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["pgTable"])("research_log", {
    id: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$bigserial$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["bigserial"])("id", {
        mode: "number"
    }).primaryKey(),
    at: ts("at").notNull().defaultNow(),
    level: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("level").notNull(),
    area: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("area").notNull(),
    message: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("message").notNull(),
    data: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$jsonb$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["jsonb"])("data")
}, (t)=>[
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$indexes$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["index"])("log_at_idx").on(t.at)
    ]);
const researchState = (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$table$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["pgTable"])("research_state", {
    id: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$integer$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["integer"])("id").primaryKey(),
    enabled: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$boolean$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["boolean"])("enabled").notNull().default(true),
    intervalMin: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$integer$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["integer"])("interval_min").notNull().default(60),
    nextSweepAt: ts("next_sweep_at"),
    lastSweepAt: ts("last_sweep_at"),
    startedAt: ts("started_at"),
    stoppedAt: ts("stopped_at")
});
const discoveries = (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$table$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["pgTable"])("discoveries", {
    id: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("id").primaryKey(),
    category: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("category").notNull(),
    kind: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("kind").notNull(),
    confidence: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("confidence").notNull(),
    title: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$jsonb$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["jsonb"])("title").$type().notNull(),
    summary: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$jsonb$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["jsonb"])("summary").$type().notNull(),
    value: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$jsonb$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["jsonb"])("value").$type(),
    evidence: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$jsonb$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["jsonb"])("evidence").$type().notNull(),
    sourceIds: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$jsonb$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["jsonb"])("source_ids").$type().notNull(),
    lat: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$double$2d$precision$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["doublePrecision"])("lat").notNull(),
    lon: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$double$2d$precision$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["doublePrecision"])("lon").notNull(),
    island: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("island").notNull(),
    municipality: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("municipality"),
    parish: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("parish"),
    elevation: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$double$2d$precision$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["doublePrecision"])("elevation"),
    slope: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$double$2d$precision$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["doublePrecision"])("slope"),
    aspect: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("aspect"),
    lengthM: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$double$2d$precision$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["doublePrecision"])("length_m"),
    areaM2: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$double$2d$precision$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["doublePrecision"])("area_m2"),
    score: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$integer$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["integer"])("score").notNull().default(0),
    firstRunId: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$integer$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["integer"])("first_run_id"),
    lastRunId: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$integer$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["integer"])("last_run_id"),
    firstFoundAt: ts("first_found_at").notNull().defaultNow(),
    checkedAt: ts("checked_at").notNull().defaultNow()
}, (t)=>[
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$indexes$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["index"])("disc_category_idx").on(t.category),
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$indexes$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["index"])("disc_confidence_idx").on(t.confidence),
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$indexes$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["index"])("disc_lonlat_idx").on(t.lon, t.lat)
    ]);
const discoveryRuns = (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$table$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["pgTable"])("discovery_runs", {
    id: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$bigserial$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["bigserial"])("id", {
        mode: "number"
    }).primaryKey(),
    territory: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$jsonb$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["jsonb"])("territory").$type().notNull(),
    label: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("label").notNull(),
    trigger: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("trigger").notNull(),
    status: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("status").notNull().default("running"),
    counts: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$jsonb$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["jsonb"])("counts").$type(),
    gaps: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$jsonb$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["jsonb"])("gaps").$type(),
    sources: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$jsonb$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["jsonb"])("sources").$type(),
    startedAt: ts("started_at").notNull().defaultNow(),
    finishedAt: ts("finished_at")
});
const simulations = (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$table$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["pgTable"])("simulations", {
    id: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("id").primaryKey(),
    scenario: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("scenario").notNull(),
    title: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$text$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["text"])("title").notNull(),
    territory: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$jsonb$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["jsonb"])("territory").$type().notNull(),
    params: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$jsonb$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["jsonb"])("params").$type().notNull(),
    result: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$columns$2f$jsonb$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["jsonb"])("result").$type().notNull(),
    createdAt: ts("created_at").notNull().defaultNow()
}, (t)=>[
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$pg$2d$core$2f$indexes$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["index"])("sim_scenario_idx").on(t.scenario, t.createdAt)
    ]);
}),
"[project]/temp_madeira/src/lib/ai/phrases.ts [instrumentation] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "AREA",
    ()=>AREA,
    "FROM",
    ()=>FROM,
    "ISLAND",
    ()=>ISLAND,
    "LEVEL",
    ()=>LEVEL,
    "MADEIRA_TZ",
    ()=>MADEIRA_TZ,
    "WIND",
    ()=>WIND,
    "clock",
    ()=>clock,
    "dateLong",
    ()=>dateLong,
    "day",
    ()=>day,
    "fmt",
    ()=>fmt,
    "km",
    ()=>km,
    "many",
    ()=>many,
    "placeName",
    ()=>placeName,
    "stationName",
    ()=>stationName,
    "tri",
    ()=>tri,
    "warningWord",
    ()=>warningWord,
    "weatherWord",
    ()=>weatherWord
]);
const tri = (ru, pt, en)=>({
        ru,
        pt,
        en
    });
const LOCALE = tri("ru-RU", "pt-PT", "en-GB");
const MADEIRA_TZ = "Atlantic/Madeira";
const fmt = (v, d, lang)=>new Intl.NumberFormat(LOCALE[lang], {
        maximumFractionDigits: d,
        useGrouping: false
    }).format(v).replace("-", "−");
const clock = (d)=>new Intl.DateTimeFormat("ru-RU", {
        hour: "2-digit",
        minute: "2-digit",
        timeZone: MADEIRA_TZ
    }).format(d);
const day = (iso, lang)=>new Intl.DateTimeFormat(LOCALE[lang], {
        day: "numeric",
        month: "long",
        timeZone: MADEIRA_TZ
    }).format(new Date(iso));
const many = (n, one, few, lots)=>{
    const a = n % 100;
    const b = a % 10;
    return a > 10 && a < 20 ? lots : b === 1 ? one : b >= 2 && b <= 4 ? few : lots;
};
const km = (m, lang)=>m < 950 ? `${fmt(Math.round(m / 10) * 10, 0, lang)} ${lang === "ru" ? "м" : "m"}` : `${fmt(m / 1000, m < 9500 ? 1 : 0, lang)} ${lang === "ru" ? "км" : "km"}`;
const WIND = {
    С: tri("северный", "de norte", "northerly"),
    СВ: tri("северо-восточный", "de nordeste", "north-easterly"),
    В: tri("восточный", "de leste", "easterly"),
    ЮВ: tri("юго-восточный", "de sueste", "south-easterly"),
    Ю: tri("южный", "de sul", "southerly"),
    ЮЗ: tri("юго-западный", "de sudoeste", "south-westerly"),
    З: tri("западный", "de oeste", "westerly"),
    СЗ: tri("северо-западный", "de noroeste", "north-westerly")
};
const FROM = {
    С: tri("с севера", "de norte", "from the north"),
    СВ: tri("с северо-востока", "de nordeste", "from the north-east"),
    СЗ: tri("с северо-запада", "de noroeste", "from the north-west")
};
const W = (ru, pt, en)=>[
        ru,
        tri(ru, pt, en)
    ];
const WEATHER = Object.fromEntries([
    W("ясно", "céu limpo", "clear sky"),
    W("малооблачно", "céu pouco nublado", "mostly clear"),
    W("переменная облачность", "nuvens dispersas", "partly cloudy"),
    W("облачно", "céu muito nublado", "cloudy"),
    W("облачно, высокие облака", "nuvens altas", "high cloud"),
    W("ливни", "aguaceiros", "showers"),
    W("слабые ливни", "aguaceiros fracos", "light showers"),
    W("сильные ливни", "aguaceiros fortes", "heavy showers"),
    W("дождь", "chuva", "rain"),
    W("слабый дождь", "chuva fraca", "light rain"),
    W("сильный дождь", "chuva forte", "heavy rain"),
    W("временами дождь", "períodos de chuva", "rain at times"),
    W("временами слабый дождь", "períodos de chuva fraca", "light rain at times"),
    W("временами сильный дождь", "períodos de chuva forte", "heavy rain at times"),
    W("морось", "chuvisco", "drizzle"),
    W("дымка", "neblina", "mist"),
    W("туман", "nevoeiro", "fog"),
    W("снег", "neve", "snow"),
    W("гроза", "trovoada", "thunderstorms"),
    W("ливни и гроза", "aguaceiros e trovoada", "showers and thunder"),
    W("град", "granizo", "hail"),
    W("заморозки", "geada", "frost"),
    W("дождь и гроза", "chuva e trovoada", "rain and thunder"),
    W("конвективная облачность", "nebulosidade convectiva", "convective cloud"),
    W("периоды облачности", "períodos nublados", "cloudy spells"),
    W("снегопад", "queda de neve", "snowfall"),
    W("дождь со снегом", "chuva e neve", "sleet")
]);
const weatherWord = (ru, lang)=>WEATHER[ru]?.[lang] ?? ru;
const WARNING = Object.fromEntries([
    W("Волнение на море", "agitação marítima", "rough sea"),
    W("Туман", "nevoeiro", "fog"),
    W("Жара", "tempo quente", "heat"),
    W("Холод", "tempo frio", "cold"),
    W("Осадки", "precipitação", "heavy rain"),
    W("Снег", "neve", "snow"),
    W("Гроза", "trovoada", "thunderstorms"),
    W("Ветер", "vento forte", "strong wind")
]);
const warningWord = (ru, lang)=>lang === "ru" ? ru.toLowerCase() : WARNING[ru]?.[lang] ?? ru;
const AREA = {
    MCN: tri("северное побережье", "costa norte", "north coast"),
    MCS: tri("южное побережье", "costa sul", "south coast"),
    MRM: tri("горы", "regiões montanhosas", "mountains"),
    MPS: tri("Порту-Санту", "Porto Santo", "Porto Santo")
};
const LEVEL = {
    yellow: tri("жёлтый", "amarelo", "yellow"),
    orange: tri("оранжевый", "laranja", "orange"),
    red: tri("красный", "vermelho", "red")
};
const ISLAND = {
    madeira: tri("Мадейра", "Madeira", "Madeira"),
    "porto-santo": tri("Порту-Санту", "Porto Santo", "Porto Santo"),
    desertas: tri("Дезерташ", "Desertas", "Desertas"),
    selvagens: tri("Селваженш", "Selvagens", "Selvagens")
};
function placeName(t, lang) {
    if (t.kind === "archipelago") return tri("Архипелаг Мадейра", "Arquipélago da Madeira", "The Madeira archipelago")[lang];
    if (t.kind === "island") return ISLAND[t.id]?.[lang] ?? t.name;
    if (t.kind === "point") return tri("Это место", "Este lugar", "This place")[lang];
    return t.name;
}
const stationName = (raw, lang)=>raw.replace(/^Ilhas selvagens$/i, ISLAND.selvagens[lang]).replace(/\s*\(Aeródromo\)/i, {
        ru: ", аэропорт",
        pt: ", aeroporto",
        en: ", airport"
    }[lang]).replace(/\s*\/\s*/g, ", ").replace(/\s*\(([^)]*)\)/g, ", $1").replace(/\bS\.\s/g, "São ");
const dateLong = (d, lang)=>new Intl.DateTimeFormat(LOCALE[lang], {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: MADEIRA_TZ
    }).format(d);
}),
"[project]/temp_madeira/src/lib/ai/providers.ts [instrumentation] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Подключение языковой модели.
 * 1. Свой OpenAI-совместимый сервер: AI_BASE_URL, AI_MODEL и при необходимости AI_API_KEY (подходит и локальная Ollama).
 * 2. Без настроек: бесплатный открытый доступ Pollinations, ключ не нужен.
 *    Его рамки: один ответ в 45 секунд на сеть, 100 ответов в сутки, запрос до 16 000 знаков.
 */ __turbopack_context__.s([
    "ModelLimit",
    ()=>ModelLimit,
    "complete",
    ()=>complete,
    "modelWait",
    ()=>modelWait,
    "probeModel",
    ()=>probeModel,
    "providers",
    ()=>providers
]);
function providers() {
    const list = [];
    const { AI_BASE_URL, AI_MODEL, AI_API_KEY } = process.env;
    if (AI_BASE_URL && AI_MODEL) list.push({
        free: false,
        maxChars: 60000,
        name: new URL(AI_BASE_URL).host,
        url: `${AI_BASE_URL.replace(/\/$/, "")}/chat/completions`,
        model: AI_MODEL,
        key: AI_API_KEY
    });
    list.push({
        free: true,
        maxChars: 15000,
        name: "Pollinations",
        url: "https://text.pollinations.ai/openai",
        model: "openai"
    });
    return list;
}
class ModelLimit extends Error {
}
const FREE_GAP = 45000;
const slot = globalThis.__madeiraSlot ??= {
    freeAt: 0
};
const modelWait = ()=>providers()[0].free ? Math.max(0, Math.ceil((slot.freeAt - Date.now()) / 1000)) : 0;
/** Сокращает последнее сообщение, если запрос не помещается в рамки поставщика. */ function fit(messages, max) {
    const out = messages.map((m)=>({
            ...m
        }));
    const size = ()=>out.reduce((s, m)=>s + m.content.length, 0);
    while(out.length > 2 && size() > max && out[1].role !== "tool" && !out[1].tool_calls)out.splice(1, 1);
    const extra = size() - max;
    const last = out[out.length - 1];
    const cut = last.content.lastIndexOf("\n\nВОПРОС\n");
    if (extra > 0 && cut > extra) last.content = last.content.slice(0, cut - extra - 40) + "\n(часть фактов опущена)" + last.content.slice(cut);
    return out;
}
const pause = (ms, signal)=>new Promise((resolve, reject)=>{
        const t = setTimeout(resolve, ms);
        signal?.addEventListener("abort", ()=>(clearTimeout(t), reject(new DOMException("Отменено", "AbortError"))), {
            once: true
        });
    });
/** Читает поток SSE и отдаёт текст кусками, скрытые рассуждения отбрасывает. */ async function readStream(res, onDelta) {
    const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
    let buf = "";
    let content = "";
    let model;
    let hidden = false;
    for(;;){
        const { done, value } = await reader.read();
        if (done) break;
        buf += value;
        const lines = buf.split("\n");
        buf = lines.pop();
        for (const line of lines){
            const data = line.startsWith("data:") ? line.slice(5).trim() : "";
            if (!data || data === "[DONE]") continue;
            let json;
            try {
                json = JSON.parse(data);
            } catch  {
                continue;
            }
            if (json.error) throw new Error(json.error.message ?? "Ошибка в потоке ответа");
            model ??= json.model;
            let piece = json.choices?.[0]?.delta?.content ?? "";
            if (piece.includes("<think>")) hidden = true;
            if (hidden) {
                const end = piece.indexOf("</think>");
                if (end < 0) continue;
                piece = piece.slice(end + 8);
                hidden = false;
            }
            if (!piece) continue;
            content += piece;
            onDelta(piece);
        }
    }
    return {
        content: content.trim(),
        model
    };
}
async function complete(messages, opts = {}) {
    let last = new Error("Модель не настроена");
    for (const p of providers()){
        for(let attempt = 0; attempt < 3; attempt++){
            try {
                if (p.free) {
                    const wait = modelWait();
                    if (wait > (opts.maxWait ?? 60)) throw new ModelLimit(`${p.name}: бесплатный доступ освободится через ${wait} с`);
                    if (wait > 0) {
                        opts.onWait?.(wait);
                        await pause(wait * 1000, opts.signal);
                    }
                    slot.freeAt = Date.now() + FREE_GAP;
                }
                const res = await fetch(p.url, {
                    method: "POST",
                    headers: {
                        "content-type": "application/json",
                        ...p.key ? {
                            authorization: `Bearer ${p.key}`
                        } : {}
                    },
                    body: JSON.stringify({
                        model: p.model,
                        messages: fit(messages, p.maxChars),
                        temperature: 0.3,
                        max_tokens: Math.min(opts.maxTokens ?? 1400, p.free ? 1500 : 4000),
                        ...opts.onDelta ? {
                            stream: true
                        } : {},
                        ...opts.tools?.length && !p.free ? {
                            tools: opts.tools,
                            tool_choice: "auto"
                        } : {}
                    }),
                    signal: AbortSignal.any([
                        AbortSignal.timeout(75000),
                        ...opts.signal ? [
                            opts.signal
                        ] : []
                    ]),
                    cache: "no-store"
                });
                if (!res.ok) {
                    const body = await res.text();
                    const retry = Number(res.headers.get("retry-after")) || Number(/Retry after (\d+)s/.exec(body)?.[1]) || 0;
                    if (res.status === 402 || res.status === 429) {
                        // Место занято раньше, чем мы думали: запоминаем настоящее время и пробуем ещё раз, если ждать недолго.
                        if (p.free) slot.freeAt = Date.now() + Math.max(retry, 5) * 1000;
                        if (retry > 0 && retry <= (opts.maxWait ?? 60) && attempt < 2) {
                            if (!p.free) await pause(retry * 1000, opts.signal);
                            continue;
                        }
                        throw new ModelLimit(`${p.name}: исчерпан лимит бесплатных ответов`);
                    }
                    throw new Error(`${p.name}: HTTP ${res.status}`);
                }
                if (opts.onDelta && res.headers.get("content-type")?.includes("event-stream")) {
                    const r = await readStream(res, opts.onDelta);
                    if (!r.content) throw new Error(`${p.name}: пустой ответ`);
                    return {
                        content: r.content,
                        toolCalls: [],
                        provider: p.name,
                        model: r.model?.split("/").pop() ?? p.model
                    };
                }
                const json = await res.json();
                const m = json.choices?.[0]?.message;
                const content = (m?.content ?? "").replace(/<think>[\s\S]*?<\/think>/g, "").trim();
                if (!content && !m?.tool_calls?.length) throw new Error(`${p.name}: пустой ответ`);
                if (content) opts.onDelta?.(content);
                return {
                    content,
                    toolCalls: m?.tool_calls ?? [],
                    provider: p.name,
                    model: json.model?.split("/").pop() ?? p.model
                };
            } catch (e) {
                if (opts.signal?.aborted) throw e;
                last = e;
                break;
            }
        }
    }
    throw last;
}
async function probeModel() {
    const p = providers()[0];
    const url = p.free ? "https://text.pollinations.ai/models" : p.url.replace(/\/chat\/completions$/, "/models");
    const res = await fetch(url, {
        headers: p.key ? {
            authorization: `Bearer ${p.key}`
        } : {},
        signal: AbortSignal.timeout(12000),
        cache: "no-store"
    });
    if (!res.ok) throw new Error(`${p.name}: HTTP ${res.status}`);
    return {
        provider: p.name,
        free: p.free
    };
}
}),
"[project]/temp_madeira/src/lib/connectors/live.ts [instrumentation] (ecmascript)", ((__turbopack_context__) => {
"use strict";

return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {
__turbopack_context__.s([
    "LIVE",
    ()=>LIVE,
    "WARNING_AREAS",
    ()=>WARNING_AREAS,
    "getJson",
    ()=>getJson
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/temp_madeira/node_modules/drizzle-orm/sql/sql.js [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/temp_madeira/src/db/index.ts [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/temp_madeira/src/db/schema.ts [instrumentation] (ecmascript)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__
]);
[__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
;
;
;
const IPMA = "https://api.ipma.pt/open-data";
const UA = {
    "user-agent": "MadeiraAI-DigitalTwin/1.0"
};
async function getJson(url, timeout = 20000) {
    const res = await fetch(url, {
        headers: UA,
        signal: AbortSignal.timeout(timeout),
        cache: "no-store"
    });
    if (!res.ok) throw new Error(`HTTP ${res.status} от ${new URL(url).host}`);
    return await res.json();
}
const utc = (s)=>new Date(/Z|[+-]\d\d:?\d\d$/.test(s) ? s : s + "Z");
const val = (v)=>v == null || v <= -98 ? null : v;
const max = (dates)=>dates.length ? new Date(Math.max(...dates.map(Number))) : null;
const DIRS = [
    null,
    "С",
    "СВ",
    "В",
    "ЮВ",
    "Ю",
    "ЮЗ",
    "З",
    "СЗ",
    "С"
];
const LATIN = {
    N: "С",
    NE: "СВ",
    E: "В",
    SE: "ЮВ",
    S: "Ю",
    SW: "ЮЗ",
    W: "З",
    NW: "СЗ"
};
const record = async (events)=>{
    if (events.length) await __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].insert(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["changeEvents"]).values(events).onConflictDoNothing();
};
const ipmaObservations = async ()=>{
    const [obs, stations] = await Promise.all([
        getJson(`${IPMA}/observation/meteorology/stations/observations.json`, 30000),
        getJson(`${IPMA}/observation/meteorology/stations/stations.json`)
    ]);
    const mine = stations.filter(({ geometry: { coordinates: c } })=>c[1] < 33.4 && c[1] > 29.9 && c[0] < -15.5 && c[0] > -17.6);
    const latest = new Map();
    const rows = [];
    for (const time of Object.keys(obs).sort()){
        for (const st of mine){
            const id = String(st.properties.idEstacao);
            const o = obs[time][id];
            if (!o) continue;
            const r = {
                temperature: val(o.temperatura),
                humidity: val(o.humidade),
                pressure: val(o.pressao),
                windSpeed: val(o.intensidadeVento),
                windDir: val(o.intensidadeVento) == null ? null : DIRS[o.idDireccVento] ?? null,
                rain: val(o.precAcumulada),
                radiation: val(o.radiacao)
            };
            if (Object.values(r).every((v)=>v == null)) continue;
            const at = utc(time);
            rows.push({
                stationId: id,
                observedAt: at,
                ...r
            });
            latest.set(id, {
                id,
                name: st.properties.localEstacao.replace(/^Madeira, /, ""),
                lat: st.geometry.coordinates[1],
                lon: st.geometry.coordinates[0],
                observedAt: at.toISOString(),
                ...r
            });
        }
    }
    if (!rows.length) throw new Error("IPMA не вернул наблюдений по станциям архипелага");
    await __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].insert(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["observations"]).values(rows).onConflictDoUpdate({
        target: [
            __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["observations"].stationId,
            __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["observations"].observedAt
        ],
        set: Object.fromEntries([
            "temperature",
            "humidity",
            "pressure",
            "rain",
            "radiation"
        ].map((k)=>[
                k,
                __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["sql"].raw(`excluded."${k}"`)
            ]).concat([
            [
                "windSpeed",
                __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["sql"].raw(`excluded."wind_speed"`)
            ],
            [
                "windDir",
                __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["sql"].raw(`excluded."wind_dir"`)
            ]
        ]))
    });
    // Резкие изменения между соседними часами одной станции.
    const events = [];
    for (const st of latest.values()){
        const series = rows.filter((r)=>r.stationId === st.id);
        for(let i = 1; i < series.length; i++){
            const a = series[i - 1];
            const b = series[i];
            if (+b.observedAt - +a.observedAt !== 3600000) continue;
            const add = (key, title, detail)=>events.push({
                    dedupeKey: `obs:${key}:${st.id}:${b.observedAt.toISOString()}`,
                    sourceId: "ipma-observations",
                    kind: "weather-shift",
                    title: `${title}: ${st.name}`,
                    detail,
                    entityId: `ipma:station/${st.id}`,
                    lat: st.lat,
                    lon: st.lon,
                    occurredAt: b.observedAt
                });
            if (a.temperature != null && b.temperature != null && Math.abs(b.temperature - a.temperature) >= 4) add("t", "Резкая смена температуры", `С ${a.temperature} до ${b.temperature} °C за час.`);
            if (a.windSpeed != null && b.windSpeed != null && b.windSpeed - a.windSpeed >= 5) add("w", "Усиление ветра", `С ${a.windSpeed} до ${b.windSpeed} м/с за час.`);
            if (b.rain != null && b.rain >= 5) add("r", "Сильный дождь", `${b.rain} мм за час.`);
        }
    }
    await record(events);
    const data = [
        ...latest.values()
    ].sort((a, b)=>a.name.localeCompare(b.name));
    return {
        data,
        dataTime: max(data.map((d)=>new Date(d.observedAt))),
        records: rows.length
    };
};
const WARNING_AREAS = {
    MCN: "Северное побережье Мадейры",
    MCS: "Южное побережье Мадейры",
    MRM: "Горные районы Мадейры",
    MPS: "Порту-Санту"
};
const WARNING_TYPES = {
    "Agitação Marítima": "Волнение на море",
    Nevoeiro: "Туман",
    "Tempo Quente": "Жара",
    "Tempo Frio": "Холод",
    Precipitação: "Осадки",
    Neve: "Снег",
    Trovoada: "Гроза",
    Vento: "Ветер"
};
const LEVEL_RU = {
    yellow: "жёлтый",
    orange: "оранжевый",
    red: "красный"
};
const ipmaWarnings = async ()=>{
    const raw = await getJson(`${IPMA}/forecast/warnings/warnings_www.json`);
    const mine = raw.filter((w)=>w.idAreaAviso in WARNING_AREAS);
    if (!mine.length) throw new Error("В ответе IPMA нет зон архипелага");
    const data = mine.filter((w)=>w.awarenessLevelID !== "green").map((w)=>({
            area: WARNING_AREAS[w.idAreaAviso],
            areaId: w.idAreaAviso,
            type: WARNING_TYPES[w.awarenessTypeName] ?? w.awarenessTypeName,
            level: w.awarenessLevelID,
            start: utc(w.startTime).toISOString(),
            end: utc(w.endTime).toISOString(),
            text: w.text
        }));
    await record(data.map((w)=>({
            dedupeKey: `warn:${w.areaId}:${w.type}:${w.level}:${w.start}`,
            sourceId: "ipma-warnings",
            kind: "warning",
            title: `Предупреждение (${LEVEL_RU[w.level] ?? w.level}): ${w.type}, ${w.area}`,
            detail: w.text || null,
            occurredAt: new Date(w.start)
        })));
    return {
        data,
        dataTime: null,
        records: mine.length
    };
};
const WEATHER = {
    1: "ясно",
    2: "малооблачно",
    3: "переменная облачность",
    4: "облачно",
    5: "облачно, высокие облака",
    6: "ливни",
    7: "слабые ливни",
    8: "сильные ливни",
    9: "дождь",
    10: "слабый дождь",
    11: "сильный дождь",
    12: "временами дождь",
    13: "временами слабый дождь",
    14: "временами сильный дождь",
    15: "морось",
    16: "дымка",
    17: "туман",
    18: "снег",
    19: "гроза",
    20: "ливни и гроза",
    21: "град",
    22: "заморозки",
    23: "дождь и гроза",
    24: "конвективная облачность",
    25: "периоды облачности",
    26: "туман",
    27: "облачно",
    28: "снегопад",
    29: "дождь со снегом",
    30: "дождь со снегом"
};
const ipmaForecast = async ()=>{
    const places = [
        [
            "Фуншал",
            2310300
        ],
        [
            "Порту-Санту",
            2320100
        ]
    ];
    const res = await Promise.all(places.map(([, id])=>getJson(`${IPMA}/forecast/meteorology/cities/daily/${id}.json`)));
    const data = res.flatMap((r, i)=>r.data.map((d)=>({
                place: places[i][0],
                date: d.forecastDate,
                tMin: +d.tMin,
                tMax: +d.tMax,
                rainProb: +d.precipitaProb,
                windDir: LATIN[d.predWindDir] ?? d.predWindDir,
                windClass: d.classWindSpeed,
                weather: WEATHER[d.idWeatherType] ?? `код ${d.idWeatherType}`
            })));
    return {
        data,
        dataTime: max(res.map((r)=>utc(r.dataUpdate))),
        records: data.length
    };
};
const ipmaSea = async ()=>{
    const res = await Promise.all([
        0,
        1,
        2
    ].map((d)=>getJson(`${IPMA}/forecast/oceanography/daily/hp-daily-sea-forecast-day${d}.json`)));
    const names = {
        2310326: "Мадейра",
        2320126: "Порту-Санту"
    };
    const data = res.flatMap((r)=>r.data.filter((d)=>+d.latitude < 34).map((d)=>({
                place: names[d.globalIdLocal] ?? String(d.globalIdLocal),
                lat: +d.latitude,
                lon: +d.longitude,
                date: r.forecastDate,
                waveMin: +d.waveHighMin,
                waveMax: +d.waveHighMax,
                periodMax: +d.wavePeriodMax,
                dir: LATIN[d.predWaveDir] ?? d.predWaveDir,
                sst: +d.sstMax
            })));
    return {
        data,
        dataTime: max(res.map((r)=>utc(r.dataUpdate))),
        records: data.length
    };
};
const ipmaSeismic = async ()=>{
    const raw = await getJson(`${IPMA}/observation/seismic/7.json`);
    const data = raw.data.filter((q)=>+q.lat > 29 && +q.lat < 34.5 && +q.lon > -20.5 && +q.lon < -14).map((q)=>({
            time: utc(q.time).toISOString(),
            lat: +q.lat,
            lon: +q.lon,
            depthKm: q.depth,
            magnitude: val(+q.magnitud),
            magType: q.magType,
            region: q.obsRegion.trim(),
            felt: !!q.sensed
        })).sort((a, b)=>b.time.localeCompare(a.time));
    await record(data.map((q)=>({
            dedupeKey: `quake:${q.time}:${q.lat}:${q.lon}`,
            sourceId: "ipma-seismic",
            kind: "earthquake",
            title: `Землетрясение ${q.magnitude == null ? "без оценки магнитуды" : `M${q.magnitude}`}: ${q.region}`,
            detail: `Глубина ${q.depthKm} км.${q.felt ? " Ощущалось людьми." : ""}`,
            lat: q.lat,
            lon: q.lon,
            occurredAt: new Date(q.time)
        })));
    return {
        data,
        dataTime: utc(raw.updateDate),
        records: data.length
    };
};
const POINTS = [
    [
        "Южный берег, Фуншал",
        32.6,
        -16.9
    ],
    [
        "Северный берег, Сан-Висенте",
        32.87,
        -17.05
    ],
    [
        "Запад, Понта-ду-Паргу",
        32.8,
        -17.32
    ],
    [
        "Порту-Санту",
        33.03,
        -16.33
    ],
    [
        "Дезерташ",
        32.5,
        -16.45
    ],
    [
        "Селваженш",
        30.12,
        -15.85
    ]
];
const marine = async ()=>{
    const raw = await getJson(`https://marine-api.open-meteo.com/v1/marine?latitude=${POINTS.map((p)=>p[1])}&longitude=${POINTS.map((p)=>p[2])}&current=wave_height,wave_direction,wave_period,sea_surface_temperature,ocean_current_velocity,ocean_current_direction`);
    const data = raw.map((r, i)=>({
            place: POINTS[i][0],
            lat: POINTS[i][1],
            lon: POINTS[i][2],
            time: utc(r.current.time).toISOString(),
            waveHeight: r.current.wave_height,
            waveDir: r.current.wave_direction,
            wavePeriod: r.current.wave_period,
            sst: r.current.sea_surface_temperature,
            currentKmh: r.current.ocean_current_velocity,
            currentDir: r.current.ocean_current_direction
        }));
    return {
        data,
        dataTime: utc(raw[0].current.time),
        records: data.length
    };
};
const air = async ()=>{
    const pts = [
        [
            "Фуншал",
            32.65,
            -16.91
        ],
        [
            "Сан-Висенте",
            32.8,
            -17.04
        ],
        [
            "Порту-Санту",
            33.06,
            -16.34
        ]
    ];
    const raw = await getJson(`https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${pts.map((p)=>p[1])}&longitude=${pts.map((p)=>p[2])}&current=european_aqi,pm10,pm2_5,dust,ozone`);
    const data = raw.map((r, i)=>({
            place: pts[i][0],
            lat: pts[i][1],
            lon: pts[i][2],
            time: utc(r.current.time).toISOString(),
            aqi: r.current.european_aqi,
            pm10: r.current.pm10,
            pm25: r.current.pm2_5,
            dust: r.current.dust,
            ozone: r.current.ozone
        }));
    return {
        data,
        dataTime: utc(raw[0].current.time),
        records: data.length
    };
};
const flights = async ()=>{
    const raw = await getJson("https://api.adsb.lol/v2/lat/32.7/lon/-16.9/dist/160", 12000);
    const data = raw.ac.filter((a)=>a.lat != null && a.lon != null).map((a)=>({
            hex: a.hex,
            callsign: a.flight?.trim() || a.hex,
            type: a.t ?? "тип неизвестен",
            lat: a.lat,
            lon: a.lon,
            altM: typeof a.alt_baro === "number" ? Math.round(a.alt_baro * 0.3048) : null,
            speedKmh: a.gs == null ? null : Math.round(a.gs * 1.852),
            track: a.track ?? null,
            onGround: a.alt_baro === "ground"
        }));
    return {
        data,
        dataTime: raw.now ? new Date(raw.now) : new Date(),
        records: data.length
    };
};
const changesets = async ()=>{
    const raw = await getJson("https://api.openstreetmap.org/api/0.6/changesets.json?bbox=-17.35,32.35,-16.2,33.2&limit=100");
    const data = raw.changesets// Глобальные правки, лишь задевающие рамку Мадейры, к территории не относятся.
    .filter((c)=>c.min_lat != null && c.max_lat - c.min_lat < 0.9 && c.max_lon - c.min_lon < 1.3).map((c)=>({
            id: c.id,
            at: c.closed_at ?? c.created_at,
            user: c.user ?? "аноним",
            comment: c.tags?.comment ?? "",
            changes: c.changes_count,
            lat: (c.min_lat + c.max_lat) / 2,
            lon: (c.min_lon + c.max_lon) / 2
        }));
    await record(data.filter((c)=>c.changes > 0).map((c)=>({
            dedupeKey: `osm-cs:${c.id}`,
            sourceId: "osm-changesets",
            kind: "map-edit",
            title: `Правка карты: ${c.comment || "без описания"}`,
            detail: `Участник ${c.user}, изменено объектов: ${c.changes}.`,
            lat: c.lat,
            lon: c.lon,
            url: `https://www.openstreetmap.org/changeset/${c.id}`,
            occurredAt: new Date(c.at)
        })));
    return {
        data,
        dataTime: max(data.map((c)=>new Date(c.at))),
        records: data.length
    };
};
const LIVE = {
    "ipma-observations": ipmaObservations,
    "ipma-warnings": ipmaWarnings,
    "ipma-forecast": ipmaForecast,
    "ipma-sea": ipmaSea,
    "ipma-seismic": ipmaSeismic,
    "openmeteo-marine": marine,
    "openmeteo-air": air,
    "adsb-flights": flights,
    "osm-changesets": changesets
};
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);}),
"[project]/temp_madeira/src/lib/connectors/registry.ts [instrumentation] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "SOURCES",
    ()=>SOURCES,
    "sourceDef",
    ()=>sourceDef
]);
const day = 86400;
const IPMA_LICENSE = "Открытые данные IPMA, с указанием источника";
const SOURCES = [
    {
        id: "ipma-observations",
        name: "Метеостанции IPMA",
        provider: "IPMA",
        group: "live",
        what: "Температура, ветер, осадки, влажность и давление на станциях архипелага",
        url: "https://api.ipma.pt/",
        license: IPMA_LICENSE,
        cadence: "раз в час",
        ttl: 600
    },
    {
        id: "ipma-warnings",
        name: "Предупреждения IPMA",
        provider: "IPMA",
        group: "live",
        what: "Официальные погодные предупреждения для четырёх зон",
        url: "https://www.ipma.pt/pt/otempo/prev-sam/",
        license: IPMA_LICENSE,
        cadence: "по мере выпуска",
        ttl: 600
    },
    {
        id: "ipma-seismic",
        name: "Сейсмика IPMA",
        provider: "IPMA",
        group: "live",
        what: "Землетрясения вокруг архипелага за последние 30 дней",
        url: "https://www.ipma.pt/pt/geofisica/sismicidade/",
        license: IPMA_LICENSE,
        cadence: "по мере регистрации",
        ttl: 600
    },
    {
        id: "adsb-flights",
        name: "Воздушное движение ADS-B",
        provider: "adsb.lol",
        group: "live",
        what: "Положение самолётов в радиусе 300 км",
        url: "https://www.adsb.lol/",
        license: "ODbL 1.0",
        cadence: "секунды",
        ttl: 20
    },
    {
        id: "osm-changesets",
        name: "Правки OpenStreetMap",
        provider: "OpenStreetMap",
        group: "live",
        what: "Свежие изменения карты островов",
        url: "https://www.openstreetmap.org/history#map=10/32.75/-16.9",
        license: "ODbL 1.0",
        cadence: "минуты",
        ttl: 600
    },
    {
        id: "ipma-forecast",
        name: "Прогноз погоды IPMA",
        provider: "IPMA",
        group: "model",
        what: "Прогноз на пять дней для Фуншала и Порту-Санту",
        url: "https://www.ipma.pt/pt/otempo/prev.localidade.hora/#Funchal",
        license: IPMA_LICENSE,
        cadence: "дважды в день",
        ttl: 3600
    },
    {
        id: "ipma-sea",
        name: "Прогноз моря IPMA",
        provider: "IPMA",
        group: "model",
        what: "Высота волны и температура воды на три дня",
        url: "https://www.ipma.pt/pt/maritima/",
        license: IPMA_LICENSE,
        cadence: "дважды в день",
        ttl: 3600
    },
    {
        id: "openmeteo-marine",
        name: "Океанская модель",
        provider: "Open-Meteo",
        group: "model",
        what: "Расчётные волны, течения и температура воды в шести точках",
        url: "https://open-meteo.com/en/docs/marine-weather-api",
        license: "CC BY 4.0, некоммерческое использование",
        cadence: "раз в час",
        ttl: 1800
    },
    {
        id: "openmeteo-archive",
        name: "Архив погоды Open-Meteo",
        provider: "Open-Meteo (ERA5)",
        group: "model",
        what: "Суточные осадки и испаряемость за 10 лет: климатические нормы для сценариев засухи",
        url: "https://open-meteo.com/en/docs/historical-weather-api",
        license: "CC BY 4.0, некоммерческое использование",
        cadence: "архив по запросу",
        ttl: 86400,
        probe: "https://archive-api.open-meteo.com/v1/archive?latitude=32.65&longitude=-16.91&start_date=2020-01-01&end_date=2020-01-02&daily=precipitation_sum&timezone=UTC"
    },
    {
        id: "openmeteo-air",
        name: "Качество воздуха CAMS",
        provider: "Copernicus через Open-Meteo",
        group: "model",
        what: "Расчётные частицы, пыль Сахары и озон",
        url: "https://open-meteo.com/en/docs/air-quality-api",
        license: "CC BY 4.0, некоммерческое использование",
        cadence: "раз в час",
        ttl: 1800
    },
    {
        id: "osm-geodata",
        name: "Геобаза OpenStreetMap",
        provider: "OpenStreetMap, Overpass API",
        group: "geo",
        what: "Дороги, населённые места, вершины, левады, ручьи и инфраструктура",
        url: "https://www.openstreetmap.org/#map=10/32.75/-16.9",
        license: "ODbL 1.0",
        cadence: "сверка раз в сутки",
        ttl: day
    },
    {
        id: "irig-admin",
        name: "Границы BARAM 2020",
        provider: "iRIG Madeira",
        group: "geo",
        what: "Официальные границы муниципалитетов и приходов",
        url: "https://irig.madeira.gov.pt/",
        license: "Открытый доступ iRIG",
        cadence: "издание 2020 года",
        ttl: 30 * day
    },
    {
        id: "irig-landcover",
        name: "Землепользование COSRAM 2018",
        provider: "iRIG Madeira",
        group: "geo",
        what: "Официальная карта землепользования, запрос по точке",
        url: "https://irig.madeira.gov.pt/",
        license: "Открытый доступ iRIG",
        cadence: "издание 2018 года",
        ttl: 3600,
        probe: "https://geoservices.madeira.gov.pt/geoserver/LC_COSRAM_2018/ows?service=WMS&request=GetCapabilities"
    },
    {
        id: "terrain",
        name: "Рельеф и батиметрия",
        provider: "Terrain Tiles, AWS Open Data",
        group: "geo",
        what: "Высоты EU-DEM около 25 м и глубины ETOPO1",
        url: "https://registry.opendata.aws/terrain-tiles/",
        license: "Открытые данные, указание источников",
        cadence: "архив 2017 года",
        ttl: 3600,
        probe: "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/10/463/413.png"
    },
    {
        id: "buildings",
        name: "Здания",
        provider: "OpenFreeMap, данные OSM",
        group: "geo",
        what: "Контуры и высоты зданий при приближении",
        url: "https://openfreemap.org/",
        license: "ODbL 1.0",
        cadence: "раз в неделю",
        ttl: 3600,
        probe: "https://tiles.openfreemap.org/planet"
    },
    {
        id: "sentinel",
        name: "Sentinel-2 cloudless 2024",
        provider: "EOX",
        group: "imagery",
        what: "Безоблачная мозаика 10 м",
        url: "https://s2maps.eu/",
        license: "CC BY-NC-SA 4.0",
        cadence: "издание 2024 года",
        ttl: 3600,
        probe: "https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless-2024_3857/default/g/8/103/115.jpg"
    },
    {
        id: "esri",
        name: "World Imagery",
        provider: "Esri, Maxar",
        group: "imagery",
        what: "Детальная аэро- и спутниковая съёмка разных лет",
        url: "https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9",
        license: "Условия Esri, с указанием источника",
        cadence: "нерегулярно",
        ttl: 3600,
        probe: "https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/8/103/115"
    },
    {
        id: "viirs",
        name: "Суточный снимок VIIRS",
        provider: "NASA GIBS",
        group: "imagery",
        what: "Вид из космоса за вчерашний день, вместе с облаками",
        url: "https://worldview.earthdata.nasa.gov/",
        license: "Открытые данные NASA",
        cadence: "раз в сутки",
        ttl: 3600,
        probe: "https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/VIIRS_NOAA20_CorrectedReflectance_TrueColor/default/{yesterday}/GoogleMapsCompatible_Level9/8/103/115.jpg"
    },
    {
        id: "irig-ortho",
        name: "Ортофотоплан 10 см, 2018–2019",
        provider: "iRIG Madeira",
        group: "imagery",
        what: "Официальная аэросъёмка всех островов",
        url: "https://catalogo-irig.madeira.gov.pt/geonetwork/srv/api/records/bca7e2e5-3ffd-4f80-a7ca-65c358d597c4",
        license: "CC BY 4.0",
        cadence: "издание 2018–2019 годов",
        ttl: 1800,
        probe: "https://irig-geoportal.madeira.gov.pt/IRIGWMS_OI_Ortofotomapas2018/Service.svc/get?request=GetCapabilities&service=WMS"
    },
    {
        id: "wikipedia",
        name: "Википедия",
        provider: "Wikimedia",
        group: "geo",
        what: "Статьи о местах, природе и истории островов на трёх языках",
        url: "https://www.wikipedia.org/",
        license: "CC BY-SA 4.0",
        cadence: "по запросу",
        ttl: 3600,
        probe: "https://pt.wikipedia.org/w/api.php?action=query&titles=Madeira&format=json"
    },
    {
        id: "voice",
        name: "Голос и слух",
        provider: "Parakeet v3, Supertonic 3, Piper",
        group: "ai",
        what: "Распознаёт и произносит речь на нашем сервере, без внешних API",
        url: "https://github.com/k2-fsa/sherpa-onnx",
        license: "CC BY 4.0, OpenRAIL-M, CC0; движок Apache 2.0 с компонентом espeak-ng под GPL",
        cadence: "по запросу",
        ttl: 1800
    },
    {
        id: "wikidata",
        name: "Wikidata",
        provider: "Wikimedia",
        group: "geo",
        what: "Связи между местами архипелага и официальные цифры населения с датами правки",
        url: "https://www.wikidata.org/wiki/Q26253",
        license: "CC0 1.0",
        cadence: "раз в час, в обходе",
        ttl: 3600,
        probe: "https://query.wikidata.org/sparql?format=json&query=ASK%20%7B%20wd%3AQ26253%20%3Fp%20%3Fo%20%7D"
    },
    {
        id: "llm",
        name: "Языковая модель",
        provider: "OpenAI-совместимый API или Pollinations",
        group: "ai",
        what: "Формулирует ответы по собранным фактам",
        url: "https://pollinations.ai/",
        license: "Бесплатно: один ответ в 45 секунд, 100 в сутки",
        cadence: "по запросу",
        ttl: 1800
    }
];
const sourceDef = (id)=>SOURCES.find((s)=>s.id === id);
}),
"[project]/temp_madeira/src/lib/connectors/runtime.ts [instrumentation] (ecmascript)", ((__turbopack_context__) => {
"use strict";

return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {
__turbopack_context__.s([
    "disabledFor",
    ()=>disabledFor,
    "ensureReady",
    ()=>ensureReady,
    "geoVersion",
    ()=>geoVersion,
    "listSources",
    ()=>listSources,
    "liveBundle",
    ()=>liveBundle,
    "refresh",
    ()=>refresh,
    "reportStatus",
    ()=>reportStatus,
    "setDisabled",
    ()=>setDisabled
]);
var __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$path__$5b$external$5d$__$28$node$3a$path$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/node:path [external] (node:path, cjs)");
var __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$functions$2f$aggregate$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/temp_madeira/node_modules/drizzle-orm/sql/functions/aggregate.js [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/temp_madeira/node_modules/drizzle-orm/sql/expressions/conditions.js [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$node$2d$postgres$2f$migrator$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/temp_madeira/node_modules/drizzle-orm/node-postgres/migrator.js [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/temp_madeira/src/db/index.ts [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/temp_madeira/src/db/schema.ts [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$providers$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/temp_madeira/src/lib/ai/providers.ts [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$geo$2f$ingest$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/temp_madeira/src/lib/geo/ingest.ts [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$voice$2f$server$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/temp_madeira/src/lib/voice/server.ts [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$connectors$2f$live$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/temp_madeira/src/lib/connectors/live.ts [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$connectors$2f$registry$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/temp_madeira/src/lib/connectors/registry.ts [instrumentation] (ecmascript)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$geo$2f$ingest$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$connectors$2f$live$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__
]);
[__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$geo$2f$ingest$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$connectors$2f$live$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
;
;
;
;
;
;
;
;
;
;
const g = globalThis;
const state = g.__madeira ??= {
    inflight: new Map(),
    geoVersion: 1
};
const geoVersion = ()=>state.geoVersion;
const describe = (e)=>{
    if (!(e instanceof Error)) return String(e);
    if (e.name === "TimeoutError") return "Источник не ответил вовремя";
    const cause = e.cause;
    if (e.message === "fetch failed") return `Соединение не установлено${cause ? ` (${cause.code ?? cause.message})` : ""}`;
    return e.message.slice(0, 300);
};
async function save(id, patch) {
    await __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].insert(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["dataSources"]).values({
        id,
        ...patch
    }).onConflictDoUpdate({
        target: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["dataSources"].id,
        set: patch
    });
}
async function reportStatus(id, job) {
    const started = Date.now();
    try {
        const r = await job();
        const patch = {
            status: "ok",
            lastAttemptAt: new Date(started),
            lastSuccessAt: new Date(),
            latencyMs: Date.now() - started,
            lastError: null
        };
        if (r.data !== undefined) patch.payload = r.data;
        if (r.dataTime !== undefined) patch.dataTime = r.dataTime;
        if (r.records !== undefined) patch.records = r.records;
        await save(id, patch);
    } catch (e) {
        console.error(`[source:${id}]`, describe(e));
        await save(id, {
            status: "error",
            lastAttemptAt: new Date(started),
            latencyMs: Date.now() - started,
            lastError: describe(e)
        });
        throw e;
    }
}
async function run(id) {
    if (id in __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$connectors$2f$live$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["LIVE"]) return reportStatus(id, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$connectors$2f$live$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["LIVE"][id]);
    if (id === "osm-geodata") return reportStatus(id, async ()=>{
        const { rows, dataTime } = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$geo$2f$ingest$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["fetchOsm"])();
        const r = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$geo$2f$ingest$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["applyRows"])(id, rows, dataTime);
        state.geoVersion++;
        return {
            dataTime,
            records: r.total
        };
    });
    if (id === "irig-admin") return reportStatus(id, async ()=>{
        const rows = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$geo$2f$ingest$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["fetchAdmin"])();
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$geo$2f$ingest$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["applyRows"])(id, rows, new Date());
        state.geoVersion++;
        return {
            dataTime: new Date("2020-12-31T00:00:00Z"),
            records: rows.length
        };
    });
    if (id === "voice") return reportStatus(id, async ()=>({
            data: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$voice$2f$server$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["checkVoice"])()
        }));
    if (id === "llm") return reportStatus(id, async ()=>({
            data: await (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$providers$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["probeModel"])()
        }));
    const probe = (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$connectors$2f$registry$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["sourceDef"])(id)?.probe;
    if (!probe) throw new Error("Неизвестный источник");
    return reportStatus(id, async ()=>{
        const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
        const res = await fetch(probe.replace("{yesterday}", yesterday), {
            headers: {
                "user-agent": "MadeiraAI-DigitalTwin/1.0"
            },
            signal: AbortSignal.timeout(12000),
            cache: "no-store"
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        await res.arrayBuffer();
        return id === "viirs" ? {
            dataTime: new Date(`${yesterday}T13:00:00Z`)
        } : {};
    });
}
function refresh(id) {
    let job = state.inflight.get(id);
    if (!job) {
        job = run(id).finally(()=>state.inflight.delete(id));
        state.inflight.set(id, job);
    }
    return job;
}
const isDue = (row, ttl)=>{
    if (!row?.lastAttemptAt) return true;
    const wait = row.status === "error" ? Math.min(ttl, 120) : ttl;
    return Date.now() - +row.lastAttemptAt > wait * 1000;
};
function ensureReady() {
    state.ready ??= boot().catch((e)=>{
        state.ready = undefined;
        throw e;
    });
    return state.ready;
}
async function boot() {
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$node$2d$postgres$2f$migrator$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["migrate"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"], {
        migrationsFolder: __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$path__$5b$external$5d$__$28$node$3a$path$2c$__cjs$29$__["default"].join(process.cwd(), "drizzle")
    });
    const [{ n }] = await __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].select({
        n: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$functions$2f$aggregate$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["count"])()
    }).from(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"]);
    if (n === 0) {
        const seed = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$geo$2f$ingest$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["loadSeed"])();
        if (seed) {
            await save("osm-geodata", {
                status: "ok",
                lastSuccessAt: seed.osmTime,
                lastAttemptAt: seed.osmTime,
                dataTime: seed.osmTime,
                records: seed.count
            });
            await save("irig-admin", {
                status: "ok",
                lastSuccessAt: seed.adminTime,
                lastAttemptAt: seed.adminTime,
                dataTime: new Date("2020-12-31T00:00:00Z"),
                records: 65
            });
        } else {
            await refresh("irig-admin").catch(()=>{});
            await refresh("osm-geodata").catch(()=>{});
        }
    }
    if (!state.timer) {
        const tick = ()=>void refreshDue().catch((e)=>console.error("[scheduler]", describe(e)));
        state.timer = setInterval(tick, 5 * 60 * 1000);
        state.timer.unref?.();
        setTimeout(tick, 500).unref?.();
        // Модели речи скачиваются один раз и в фоне; пока их нет, сайт работает как обычно.
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$voice$2f$server$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["prepareVoice"])().then(()=>refresh("voice")).catch(()=>{});
        // Цикл исследований стартует вместе с сервером, если включён.
        const { startAutonomy } = await __turbopack_context__.A("[project]/temp_madeira/src/lib/research/worker.ts [instrumentation] (ecmascript, async loader)");
        await startAutonomy().catch((e)=>console.error("[research]", e));
    }
}
async function refreshDue() {
    const rows = new Map((await __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].select().from(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["dataSources"])).map((r)=>[
            r.id,
            r
        ]));
    await Promise.allSettled(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$connectors$2f$registry$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["SOURCES"].filter((s)=>s.id !== "adsb-flights" && isDue(rows.get(s.id), s.ttl)).map((s)=>refresh(s.id)));
}
async function disabledFor(workspace) {
    if (!workspace) return new Set();
    const [row] = await __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].select().from(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["workspacePrefs"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["workspacePrefs"].workspaceId, workspace));
    return new Set(row?.disabledSources ?? []);
}
async function setDisabled(workspace, id, off) {
    const cur = await disabledFor(workspace);
    if (off) cur.add(id);
    else cur.delete(id);
    const disabledSources = [
        ...cur
    ];
    await __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].insert(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["workspacePrefs"]).values({
        workspaceId: workspace,
        disabledSources
    }).onConflictDoUpdate({
        target: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["workspacePrefs"].workspaceId,
        set: {
            disabledSources
        }
    });
}
function statusOf(row, ttl, off) {
    if (off) return "disabled";
    if (!row || row.status === "pending") return "pending";
    if (row.status === "error") return row.lastSuccessAt && (row.payload || row.records) ? "stale" : "error";
    return "ok";
}
const iso = (d)=>d?.toISOString() ?? null;
async function listSources(workspace) {
    await ensureReady();
    const [rows, off] = await Promise.all([
        __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].select().from(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["dataSources"]),
        disabledFor(workspace)
    ]);
    const map = new Map(rows.map((r)=>[
            r.id,
            r
        ]));
    return __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$connectors$2f$registry$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["SOURCES"].map(({ ttl, probe: _probe, ...s })=>{
        const r = map.get(s.id);
        return {
            ...s,
            status: statusOf(r, ttl, off.has(s.id)),
            lastAttemptAt: iso(r?.lastAttemptAt),
            lastSuccessAt: iso(r?.lastSuccessAt),
            dataTime: iso(r?.dataTime),
            latencyMs: r?.latencyMs ?? null,
            records: r?.records ?? null,
            lastError: r?.lastError ?? null
        };
    });
}
async function liveBundle(workspace, only, maxWait = 25000) {
    await ensureReady();
    const ids = only ?? Object.keys(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$connectors$2f$live$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["LIVE"]);
    const off = await disabledFor(workspace);
    const load = async ()=>new Map((await __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].select().from(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["dataSources"])).map((r)=>[
                r.id,
                r
            ]));
    let rows = await load();
    const due = ids.filter((id)=>!off.has(id) && isDue(rows.get(id), (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$connectors$2f$registry$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["sourceDef"])(id).ttl));
    if (due.length) {
        await Promise.race([
            Promise.allSettled(due.map(refresh)),
            new Promise((r)=>setTimeout(r, maxWait))
        ]);
        rows = await load();
    }
    return Object.fromEntries(ids.map((id)=>{
        const r = rows.get(id);
        const isOff = off.has(id);
        return [
            id,
            {
                data: isOff ? null : r?.payload ?? null,
                status: statusOf(r, (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$connectors$2f$registry$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["sourceDef"])(id).ttl, isOff),
                dataTime: iso(r?.dataTime),
                fetchedAt: iso(r?.lastSuccessAt),
                error: isOff ? "Источник отключён в вашем рабочем пространстве" : r?.lastError ?? null
            }
        ];
    }));
}
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);}),
"[project]/temp_madeira/src/lib/discovery/engine.ts [instrumentation] (ecmascript) <locals>", ((__turbopack_context__) => {
"use strict";

return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {
__turbopack_context__.s([
    "enqueueDiscovery",
    ()=>enqueueDiscovery,
    "getDiscovery",
    ()=>getDiscovery,
    "latestDiscoveryRun",
    ()=>latestDiscoveryRun,
    "listDiscoveries",
    ()=>listDiscoveries,
    "recentDiscoveries",
    ()=>recentDiscoveries,
    "researchTerritory",
    ()=>researchTerritory,
    "runsFor",
    ()=>runsFor,
    "sinceDate",
    ()=>sinceDate
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/temp_madeira/node_modules/drizzle-orm/sql/expressions/conditions.js [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$select$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/temp_madeira/node_modules/drizzle-orm/sql/expressions/select.js [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/temp_madeira/node_modules/drizzle-orm/sql/sql.js [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/temp_madeira/src/db/index.ts [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/temp_madeira/src/db/schema.ts [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/temp_madeira/src/lib/ai/phrases.ts [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$geo$2f$dem$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/temp_madeira/src/lib/geo/dem.ts [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$geo$2f$service$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/temp_madeira/src/lib/geo/service.ts [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$geo$2f$util$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/temp_madeira/src/lib/geo/util.ts [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$knowledge$2f$graph$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/temp_madeira/src/lib/knowledge/graph.ts [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$research$2f$log$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/temp_madeira/src/lib/research/log.ts [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$discovery$2f$labels$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/temp_madeira/src/lib/discovery/labels.ts [instrumentation] (ecmascript)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$geo$2f$service$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$knowledge$2f$graph$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$research$2f$log$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__
]);
[__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$geo$2f$service$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$knowledge$2f$graph$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$research$2f$log$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
;
;
;
;
;
;
;
;
;
;
const UA = {
    "user-agent": "MadeiraAI-DigitalTwin/1.0 (discovery)"
};
const OSM_URL = "https://www.openstreetmap.org/#map=11/32.75/-16.95";
const IRIG = "https://irig.madeira.gov.pt/";
const SOURCE = {
    osm: {
        id: "osm-geodata",
        name: "OpenStreetMap (геобаза двойника)",
        url: OSM_URL
    },
    overpass: {
        id: "osm-geodata",
        name: "OpenStreetMap (Overpass API)",
        url: "https://overpass-api.de/"
    },
    terrain: {
        id: "terrain",
        name: "Terrain Tiles, EU-DEM (модель рельефа)",
        url: "https://registry.opendata.aws/terrain-tiles/"
    },
    admin: {
        id: "irig-admin",
        name: "iRIG Madeira, границы BARAM 2020",
        url: IRIG
    },
    landcover: {
        id: "irig-landcover",
        name: "iRIG Madeira, землепользование COSRAM 2018",
        url: IRIG
    },
    wiki: {
        id: "wikipedia",
        name: "Википедия (поиск статей рядом с точкой)",
        url: "https://www.wikipedia.org/"
    }
};
const km = (l, v)=>l === "ru" ? `${(0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["fmt"])(v, 2, l)} км` : `${(0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["fmt"])(v, 2, l)} km`;
const m = (l, v, d = 0)=>l === "ru" ? `${(0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["fmt"])(v, d, l)} м` : `${(0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["fmt"])(v, d, l)} m`;
const seg = (l, v)=>l === "ru" ? `${(0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["fmt"])(v, 3, l)} км²` : `${(0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["fmt"])(v, 3, l)} km²`;
const oid = (id)=>`https://www.openstreetmap.org/${id.replace(/^osm:/, "")}`;
const ev = (text, s, observedAt)=>({
        text,
        sourceId: s.id,
        sourceName: s.name,
        url: s.url,
        observedAt
    });
const abort = (signal)=>{
    if (signal?.aborted) throw new DOMException("Остановлено", "AbortError");
};
/** Габарит территории для запроса к Overpass. */ function overpassBox(t, adminGeoms) {
    const fixed = {
        madeira: [
            32.6,
            -17.3,
            32.9,
            -16.65
        ],
        "porto-santo": [
            32.98,
            -16.55,
            33.15,
            -16.25
        ],
        desertas: [
            32.4,
            -16.6,
            32.6,
            -16.4
        ],
        selvagens: [
            30.0,
            -16.0,
            30.23,
            -15.75
        ],
        archipelago: [
            29.9,
            -17.4,
            33.25,
            -15.7
        ]
    };
    if (t.kind === "archipelago") return fixed.archipelago.join(",");
    if (t.kind === "island" && fixed[t.id]) return fixed[t.id].join(",");
    let b = {
        minLon: t.lon - 0.045,
        minLat: t.lat - 0.045,
        maxLon: t.lon + 0.045,
        maxLat: t.lat + 0.045
    };
    if (t.kind === "municipality" || t.kind === "parish") {
        const boxes = adminGeoms.map(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$geo$2f$util$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["bboxOf"]);
        if (boxes.length) b = {
            minLon: Math.min(...boxes.map((x)=>x.minLon)) - 0.008,
            minLat: Math.min(...boxes.map((x)=>x.minLat)) - 0.008,
            maxLon: Math.max(...boxes.map((x)=>x.maxLon)) + 0.008,
            maxLat: Math.max(...boxes.map((x)=>x.maxLat)) + 0.008
        };
    }
    return [
        b.minLat,
        b.minLon,
        b.maxLat,
        b.maxLon
    ].map((v)=>v.toFixed(4)).join(",");
}
async function overpass(box, signal) {
    const query = `[out:json][timeout:40][bbox:${box}];(nwr[natural~"^(arch|cave_entrance|cliff|bare_rock|scree|ridge|geological|hot_spring|spring)$"];nwr[geological];nwr[landuse=quarry];nwr[abandoned];nwr[disused];nwr[ruins];nwr[man_made~"^(adit|mineshaft|tailings|spoil_heap)$"];nwr[historic~"^(ruins|archaeological_site|mine)$"];);out center 120;`;
    let last = "нет ответа";
    for (const host of [
        "https://overpass-api.de/api/interpreter",
        "https://overpass.private.coffee/api/interpreter",
        "https://overpass.kumi.systems/api/interpreter"
    ]){
        try {
            const res = await fetch(host, {
                method: "POST",
                headers: {
                    ...UA,
                    "content-type": "application/x-www-form-urlencoded"
                },
                body: "data=" + encodeURIComponent(query),
                signal: AbortSignal.any([
                    ...signal ? [
                        signal
                    ] : [],
                    AbortSignal.timeout(20000)
                ]),
                cache: "no-store"
            });
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const json = await res.json();
            if (json.remark || !Array.isArray(json.elements)) throw new Error(json.remark ?? "пустой ответ");
            return {
                ok: true,
                elements: json.elements
            };
        } catch (e) {
            if (signal?.aborted) throw e;
            last = e instanceof Error ? e.message : String(e);
        }
    }
    return {
        ok: false,
        error: last
    };
}
/** Классы землепользования iRIG в точке. Возвращает null, если сервис не ответил. */ async function landCoverAt(lat, lon, signal) {
    const d = 0.0005;
    const q = new URLSearchParams({
        SERVICE: "WMS",
        VERSION: "1.1.1",
        REQUEST: "GetFeatureInfo",
        STYLES: "",
        SRS: "EPSG:4326",
        BBOX: `${lon - d},${lat - d},${lon + d},${lat + d}`,
        WIDTH: "101",
        HEIGHT: "101",
        X: "50",
        Y: "50",
        LAYERS: "LC.LandCoverSurfaces",
        QUERY_LAYERS: "LC.LandCoverSurfaces",
        INFO_FORMAT: "application/json",
        FEATURE_COUNT: "1"
    });
    try {
        const res = await fetch(`https://geoservices.madeira.gov.pt/geoserver/LC_COSRAM_2018/wms?${q}`, {
            headers: UA,
            signal: AbortSignal.any([
                ...signal ? [
                    signal
                ] : [],
                AbortSignal.timeout(7000)
            ]),
            cache: "no-store"
        });
        if (!res.ok) return null;
        const json = await res.json();
        const p = json.features?.[0]?.properties;
        return p?.nivel4descricao ? {
            label: p.nivel4descricao,
            code: p.n4 ?? ""
        } : null;
    } catch  {
        return null;
    }
}
/** Есть ли статьи Википедии в радиусе 1 км. ok=false, если сервис не ответил: это пробел данных, а не отсутствие статей. */ async function articlesNear(lat, lon, signal) {
    let ok = false;
    const titles = new Set();
    for (const lang of [
        "pt",
        "en"
    ]){
        try {
            const q = new URLSearchParams({
                action: "query",
                format: "json",
                formatversion: "2",
                list: "geosearch",
                gscoord: `${lat}|${lon}`,
                gsradius: "1000",
                gslimit: "6"
            });
            let res = null;
            for(let attempt = 0; attempt < 2; attempt++){
                res = await fetch(`https://${lang}.wikipedia.org/w/api.php?${q}`, {
                    headers: UA,
                    signal: AbortSignal.any([
                        ...signal ? [
                            signal
                        ] : [],
                        AbortSignal.timeout(7000)
                    ]),
                    cache: "no-store"
                });
                if (res.status !== 429 && res.status < 500) break;
                await new Promise((r)=>setTimeout(r, 1200 * (attempt + 1)));
            }
            if (!res?.ok) continue;
            ok = true;
            const json = await res.json();
            for (const g of json.query?.geosearch ?? [])titles.add(g.title);
        } catch (e) {
            if (signal?.aborted) throw e;
        }
    }
    return {
        ok,
        titles: [
            ...titles
        ]
    };
}
/** Ближайший объект заданных видов по геобазе. Расстояние считается по геометрии. */ async function nearestOf(lat, lon, kinds, radii) {
    const k = Math.cos(lat * Math.PI / 180);
    for (const r of radii){
        const rows = await __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].select({
            geometry: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].geometry
        }).from(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["and"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["inArray"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].kind, kinds), (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["lte"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].maxLon, lon + r / k), (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["gte"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].minLon, lon - r / k), (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["lte"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].maxLat, lat + r), (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["gte"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].minLat, lat - r)));
        let best = null;
        for (const row of rows){
            const n = (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$geo$2f$util$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["nearestOnGeometry"])(lat, lon, row.geometry);
            if (best == null || n.d < best) best = n.d;
        }
        if (best != null && best <= r * 111320) return best;
    }
    return null;
}
/** Сколько названных объектов заданного вида лежит в радиусе вокруг точки. */ async function countNearby(lat, lon, kinds, metres) {
    const r = metres / 111320;
    const k = Math.cos(lat * Math.PI / 180);
    const rows = await __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].select({
        id: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].id,
        geometry: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].geometry
    }).from(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["and"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["inArray"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].kind, kinds), (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["isNotNull"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].name), (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["lte"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].maxLat, lat + r * 1.3), (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["gte"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].minLat, lat - r * 1.3), (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["lte"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].maxLon, lon + r * 1.3 / k), (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["gte"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].minLon, lon - r * 1.3 / k)));
    const ids = new Set();
    for (const row of rows)if ((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$geo$2f$util$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["nearestOnGeometry"])(lat, lon, row.geometry).d <= metres) ids.add(row.id);
    return ids.size;
}
/** Промеры высот вдоль линии: до 14 точек, равномерно по длине. */ function pathSamples(line, max = 14) {
    if (line.length <= 2) return line;
    const at = [];
    let total = 0;
    for(let i = 1; i < line.length; i++){
        total += (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$geo$2f$util$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["haversine"])(line[i - 1][1], line[i - 1][0], line[i][1], line[i][0]);
        at.push({
            p: line[i],
            d: total
        });
    }
    const out = [
        line[0]
    ];
    for(let s = 1; s < max - 1; s++){
        const target = total * s / (max - 1);
        const hit = at.find((x)=>x.d >= target);
        if (hit) out.push(hit.p);
    }
    out.push(line[line.length - 1]);
    return out;
}
const KIND_WORD = {
    wind: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["tri"])("ветровая электростанция", "parque eólico", "wind power station"),
    hydro: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["tri"])("гидроэлектростанция", "central hídrica", "hydroelectric station"),
    solar: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["tri"])("солнечная электростанция", "central solar", "solar power station"),
    biomass: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["tri"])("биоэнергетическая установка", "central de biomassa", "biomass plant"),
    waste: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["tri"])("установка на отходах", "central de resíduos", "waste plant"),
    gas: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["tri"])("газовая установка", "central a gás", "gas plant"),
    thermal: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["tri"])("тепловая установка", "central térmica", "thermal plant")
};
async function researchTerritory(input) {
    const { territory: t, signal } = input;
    const startedAt = new Date();
    const [run] = await __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].insert(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["discoveryRuns"]).values({
        territory: t,
        label: t.name,
        trigger: input.trigger ?? "api",
        status: "running",
        startedAt
    }).returning({
        id: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["discoveryRuns"].id
    });
    const runId = run.id;
    const scope = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$geo$2f$service$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["scopeOf"])(t);
    const where = scope.where;
    const isKind = (k)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].kind, k);
    const out = [];
    const gaps = [];
    const done = new Set([
        "irig-admin"
    ]);
    const broke = new Set();
    const nowIso = ()=>new Date().toISOString();
    const usedAdmin = t.kind === "municipality" || t.kind === "parish";
    try {
        abort(signal);
        // ---------- рельеф в точке: общий помощник ----------
        const probe = async (lat, lon)=>{
            try {
                const [dem, sl] = await Promise.all([
                    (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$geo$2f$dem$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["elevationAt"])(lat, lon),
                    (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$geo$2f$dem$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["slopeAt"])(lat, lon)
                ]);
                done.add("terrain");
                return {
                    dem,
                    slope: sl.slopeDeg,
                    aspect: sl.aspect
                };
            } catch  {
                broke.add("terrain");
                return {
                    dem: null,
                    slope: null,
                    aspect: null
                };
            }
        };
        // ---------- вершины ----------
        const heightExpr = __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["sql"]`coalesce(nullif(regexp_replace(${__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].tags}->>'ele', '[^0-9.]', '', 'g'), '')::float8, ${__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].elevation})`;
        const peaks = await __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].select({
            id: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].id,
            name: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].name,
            lat: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].lat,
            lon: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].lon,
            tags: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].tags,
            elevation: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].elevation,
            updatedAt: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].updatedAt,
            municipality: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].municipality,
            parish: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].parish
        }).from(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["and"])(isKind("peak"), (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["isNotNull"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].name), where)).orderBy(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["sql"]`${heightExpr} desc nulls last`).limit(7);
        abort(signal);
        const peakInfo = [];
        for (const p of peaks){
            const pr = await probe(p.lat, p.lon);
            const ele = Number.parseFloat(p.tags?.ele ?? "");
            const hasEle = Number.isFinite(ele) && ele > 0;
            const diff = hasEle && pr.dem != null ? Math.abs(ele - pr.dem) : null;
            const agree = diff != null && diff <= 120;
            const evidence = [];
            if (hasEle) evidence.push(ev((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["tri"])(`OpenStreetMap: точка natural=peak, высота в теге ele — ${m("ru", ele)}.`, `OpenStreetMap: ponto natural=peak, altitude na etiqueta ele — ${m("pt", ele)}.`, `OpenStreetMap: natural=peak node, ele tag gives ${m("en", ele)}.`), SOURCE.osm, p.updatedAt.toISOString()));
            if (pr.dem != null) evidence.push(ev((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["tri"])(`Расчёт по модели рельефа на дату исследования: ${m("ru", pr.dem)} над морем, уклон ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["fmt"])(pr.slope ?? 0, 0, "ru")}°.`, `Cálculo do modelo de relevo na data do estudo: ${m("pt", pr.dem)} acima do mar, declive ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["fmt"])(pr.slope ?? 0, 0, "pt")}°.`, `Terrain model computation on the study date: ${m("en", pr.dem)} above sea level, slope ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["fmt"])(pr.slope ?? 0, 0, "en")}°.`), SOURCE.terrain, nowIso()));
            if (!hasEle) evidence.push(ev((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["tri"])("В OpenStreetMap у вершины нет тега ele, высота ниже взята только из модели рельефа.", "O OpenStreetMap não tem etiqueta ele para este cume; a altitude abaixo vem só do modelo de relevo.", "OpenStreetMap has no ele tag for this summit; the height below comes from the terrain model only."), SOURCE.terrain, nowIso()));
            const plain = p.name;
            out.push({
                id: `peak:${p.id}`,
                category: "relief",
                kind: "peak",
                confidence: agree ? "confirmed" : "hypothesis",
                title: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["tri"])(plain, plain, plain),
                summary: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["tri"])(`Вершина ${plain}${hasEle ? `, ${m("ru", ele)} по OpenStreetMap` : ""}. ${pr.dem != null ? `Модель рельефа у точки даёт ${m("ru", pr.dem)}${diff != null ? `, расхождение ${m("ru", diff)}` : ""}. ` : ""}${pr.slope != null ? `Уклон у вершины ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["fmt"])(pr.slope, 0, "ru")}°.` : ""}${hasEle && !agree ? " Высоты расходятся больше чем на 120 м, поэтому объект отнесён к гипотезам." : ""}`, `Cume ${plain}${hasEle ? `, ${m("pt", ele)} segundo o OpenStreetMap` : ""}. ${pr.dem != null ? `O modelo de relevo dá ${m("pt", pr.dem)} no ponto${diff != null ? `, diferença de ${m("pt", diff)}` : ""}. ` : ""}${pr.slope != null ? `Declive no cume de ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["fmt"])(pr.slope, 0, "pt")}°.` : ""}${hasEle && !agree ? " As altitudes diferem mais de 120 m, por isso o objeto fica como hipótese." : ""}`, `Summit ${plain}${hasEle ? `, ${m("en", ele)} per OpenStreetMap` : ""}. ${pr.dem != null ? `The terrain model gives ${m("en", pr.dem)} at the point${diff != null ? `, a difference of ${m("en", diff)}` : ""}. ` : ""}${pr.slope != null ? `Slope at the summit is ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["fmt"])(pr.slope, 0, "en")}°.` : ""}${hasEle && !agree ? " The heights differ by more than 120 m, so the object is marked as a hypothesis." : ""}`),
                value: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["tri"])("Ориентир и точка наблюдений: высота нужна для климатических и геоморфологических сопоставлений. Доступ и режим посещения требуют проверки.", "Ponto de referência e de observação: a altitude serve para comparações climáticas e geomorfológicas. O acesso e as regras de visita têm de ser confirmados.", "Landmark and observation point: height matters for climate and landform comparison. Access and visiting rules need checking."),
                evidence,
                lat: p.lat,
                lon: p.lon,
                municipality: p.municipality,
                parish: p.parish,
                elevation: pr.dem,
                slope: pr.slope,
                aspect: pr.aspect,
                score: agree ? 70 + Math.min(20, (ele || 0) / 100) : 45
            });
            peakInfo.push({
                id: p.id,
                name: plain,
                lat: p.lat,
                lon: p.lon,
                ele: hasEle ? ele : null,
                dem: pr.dem,
                slope: pr.slope,
                roadM: null
            });
        }
        // ---------- водоёмы ----------
        abort(signal);
        const waters = await __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].select({
            id: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].id,
            name: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].name,
            lat: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].lat,
            lon: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].lon,
            tags: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].tags,
            updatedAt: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].updatedAt,
            municipality: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].municipality,
            parish: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].parish,
            geometry: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].geometry
        }).from(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["and"])(isKind("water"), (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["isNotNull"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].name), where)).orderBy((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$select$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["desc"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].areaM2)).limit(10);
        for (const w of waters.filter((x)=>x.geometry.type === "Polygon" || x.geometry.type === "MultiPolygon")){
            const area = (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$geo$2f$util$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["linesOf"])(w.geometry).reduce((s, r)=>s + (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$geo$2f$util$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["ringArea"])(r), 0);
            if (area < 5000) continue;
            const pr = await probe(w.lat, w.lon);
            const kindTag = w.tags?.water ?? w.tags?.reservoir ?? "";
            const evidence = [
                ev((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["tri"])(`OpenStreetMap: контур natural=water${kindTag ? `, тип «${kindTag}»` : ""}; площадь по контуру — наш расчёт ${seg("ru", area / 1e6)}.`, `OpenStreetMap: polígono natural=water${kindTag ? `, tipo «${kindTag}»` : ""}; área calculada por nós a partir do contorno: ${seg("pt", area / 1e6)}.`, `OpenStreetMap: natural=water polygon${kindTag ? `, type "${kindTag}"` : ""}; area computed by us from the outline: ${seg("en", area / 1e6)}.`), SOURCE.osm, w.updatedAt.toISOString())
            ];
            if (pr.dem != null) evidence.push(ev((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["tri"])(`Модель рельефа на дату исследования: зеркало воды на высоте ${m("ru", pr.dem)}.`, `Modelo de relevo na data do estudo: superfície da água a ${m("pt", pr.dem)}.`, `Terrain model on the study date: water surface at ${m("en", pr.dem)}.`), SOURCE.terrain, nowIso()));
            out.push({
                id: `water:${w.id}`,
                category: "water",
                kind: "water",
                confidence: "confirmed",
                title: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["tri"])(w.name, w.name, w.name),
                summary: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["tri"])(`Водоём ${w.name} площадью ${seg("ru", area / 1e6)} по нашему расчёту контура OpenStreetMap.${pr.dem != null ? ` Высота зеркала ${m("ru", pr.dem)}.` : ""}${kindTag ? ` В источнике указан тип «${kindTag}».` : ""}`, `Massa de água ${w.name}, ${seg("pt", area / 1e6)} segundo o nosso cálculo do contorno do OpenStreetMap.${pr.dem != null ? ` Superfície a ${m("pt", pr.dem)}.` : ""}${kindTag ? ` A fonte indica o tipo «${kindTag}».` : ""}`, `Water body ${w.name}, ${seg("en", area / 1e6)} by our calculation from the OpenStreetMap outline.${pr.dem != null ? ` Surface at ${m("en", pr.dem)}.` : ""}${kindTag ? ` The source gives the type "${kindTag}".` : ""}`),
                value: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["tri"])("Поверхностная вода: возможный интерес для водоснабжения, ирригации и противопожарных запасов. Статус, собственник и доступ в источниках не указаны.", "Água superficial: possível interesse para abastecimento, rega e reservas de combate a incêndios. Estatuto, proprietário e acesso não constam das fontes.", "Surface water: possible interest for supply, irrigation and fire-fighting reserves. Status, owner and access are not stated in the sources."),
                evidence,
                lat: w.lat,
                lon: w.lon,
                municipality: w.municipality,
                parish: w.parish,
                elevation: pr.dem,
                slope: pr.slope,
                areaM2: area,
                score: 68 + Math.min(20, area / 1e6 * 12)
            });
        }
        // ---------- левады: длина и ход высот ----------
        abort(signal);
        const levadas = await __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].select({
            id: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].id,
            name: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].name,
            lat: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].lat,
            lon: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].lon,
            tags: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].tags,
            lengthM: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].lengthM,
            updatedAt: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].updatedAt,
            municipality: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].municipality,
            parish: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].parish,
            geometry: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].geometry
        }).from(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["and"])(isKind("levada"), (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["isNotNull"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].name), where)).orderBy((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$select$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["desc"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].lengthM)).limit(5);
        for (const l of levadas){
            const len = l.lengthM ?? (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$geo$2f$util$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["linesOf"])(l.geometry).reduce((s, line)=>s + line.reduce((a, p, i)=>a + (i ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$geo$2f$util$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["haversine"])(line[i - 1][1], line[i - 1][0], p[1], p[0]) : 0), 0), 0);
            if (len < 1200) continue;
            const line = (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$geo$2f$util$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["linesOf"])(l.geometry).sort((a, b)=>b.length - a.length)[0] ?? [];
            const hs = [];
            for (const p of pathSamples(line)){
                try {
                    hs.push(await (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$geo$2f$dem$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["elevationAt"])(p[1], p[0]));
                    done.add("terrain");
                } catch  {
                    broke.add("terrain");
                    break;
                }
            }
            abort(signal);
            const lo = hs.length ? Math.min(...hs) : null;
            const hi = hs.length ? Math.max(...hs) : null;
            const span = lo != null && hi != null ? hi - lo : null;
            const evidence = [
                ev((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["tri"])(`OpenStreetMap: линейный объект с названием «${l.name}», длина по геометрии — наш расчёт ${km("ru", len / 1000)}.`, `OpenStreetMap: via linear chamada «${l.name}», comprimento calculado por nós a partir da geometria: ${km("pt", len / 1000)}.`, `OpenStreetMap: linear way named "${l.name}", length computed by us from the geometry: ${km("en", len / 1000)}.`), SOURCE.osm, l.updatedAt.toISOString())
            ];
            if (hs.length >= 3 && lo != null && hi != null) evidence.push(ev((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["tri"])(`Расчёт по модели рельефа: ${hs.length} промеров вдоль линии дают высоты от ${m("ru", lo)} до ${m("ru", hi)}.`, `Cálculo do modelo de relevo: ${hs.length} medições ao longo da linha dão altitudes de ${m("pt", lo)} a ${m("pt", hi)}.`, `Terrain model computation: ${hs.length} samples along the line give heights from ${m("en", lo)} to ${m("en", hi)}.`), SOURCE.terrain, nowIso()));
            out.push({
                id: `levada:${l.id}`,
                category: "water",
                kind: "levada",
                confidence: hs.length >= 3 ? "confirmed" : "hypothesis",
                title: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["tri"])(l.name, l.name, l.name),
                summary: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["tri"])(`Левада ${l.name}: длина ${km("ru", len / 1000)} по геометрии OpenStreetMap.${lo != null && hi != null ? ` По модели рельефа высота вдоль неё меняется от ${m("ru", lo)} до ${m("ru", hi)}, перепад ${m("ru", span ?? 0)}.` : " Высоты вдоль линии получить не удалось."}`, `Levada ${l.name}: ${km("pt", len / 1000)} de comprimento segundo a geometria do OpenStreetMap.${lo != null && hi != null ? ` Pelo modelo de relevo, a altitude varia de ${m("pt", lo)} a ${m("pt", hi)}, desnível de ${m("pt", span ?? 0)}.` : " Não foi possível obter altitudes ao longo da linha."}`, `Levada ${l.name}: ${km("en", len / 1000)} long by the OpenStreetMap geometry.${lo != null && hi != null ? ` By the terrain model its height runs from ${m("en", lo)} to ${m("en", hi)}, a difference of ${m("en", span ?? 0)}.` : " Heights along the line could not be obtained."}`),
                value: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["tri"])("Водоток исторической системы орошения: возможная ценность для водоснабжения и пеших маршрутов вдоль канала. Состояние и доступность в источниках не подтверждены.", "Canal do sistema histórico de irrigação: possível valor para abastecimento e caminhadas ao longo do canal. O estado e o acesso não estão confirmados nas fontes.", "Channel of the historic irrigation system: possible value for water supply and walking routes along it. Condition and access are not confirmed in the sources."),
                evidence,
                lat: l.lat,
                lon: l.lon,
                municipality: l.municipality,
                parish: l.parish,
                elevation: lo != null && hi != null ? (lo + hi) / 2 : null,
                lengthM: len,
                score: 64 + Math.min(20, len / 1000)
            });
            if (span != null && span <= 140 && len >= 3000 && lo != null && hi != null) out.push({
                id: `spatial:levada:${l.id}`,
                category: "spatial",
                kind: "levada-contour",
                confidence: "confirmed",
                title: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["tri"])(`${l.name}: высота почти не меняется`, `${l.name}: altitude quase constante`, `${l.name}: almost constant height`),
                summary: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["tri"])(`По модели рельефа левада ${l.name} проходит ${km("ru", len / 1000)} в диапазоне высот ${m("ru", lo)}–${m("ru", hi)}, перепад всего ${m("ru", span)} на ${hs.length} промерах. Это согласуется с тем, что канал ведёт воду самотёком вдоль склона.`, `Pelo modelo de relevo, a levada ${l.name} percorre ${km("pt", len / 1000)} entre ${m("pt", lo)} e ${m("pt", hi)}, com um desnível de apenas ${m("pt", span)} em ${hs.length} medições. Isto é compatível com um canal que conduz água por gravidade ao longo da encosta.`, `By the terrain model, ${l.name} runs ${km("en", len / 1000)} between ${m("en", lo)} and ${m("en", hi)}, a difference of only ${m("en", span)} over ${hs.length} samples. That fits a channel carrying water downhill by gravity along the slope.`),
                value: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["tri"])("Пространственная связь рельефа и воды: такие участки удобны для восстановления самотёчных систем и для наблюдений за устойчивостью склонов.", "Relação espacial entre relevo e água: estes troços servem para recuperar sistemas por gravidade e para observar a estabilidade das encostas.", "A spatial link between relief and water: such stretches suit restoring gravity-fed systems and watching slope stability."),
                evidence,
                lat: l.lat,
                lon: l.lon,
                municipality: l.municipality,
                parish: l.parish,
                elevation: (lo + hi) / 2,
                lengthM: len,
                score: 62
            });
        }
        // ---------- охраняемые территории ----------
        abort(signal);
        const protectedAreas = await __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].select({
            id: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].id,
            name: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].name,
            lat: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].lat,
            lon: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].lon,
            tags: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].tags,
            updatedAt: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].updatedAt,
            municipality: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].municipality,
            parish: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].parish,
            geometry: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].geometry
        }).from(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["and"])(isKind("protected"), (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["isNotNull"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].name), where)).orderBy((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$select$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["desc"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].areaM2)).limit(4);
        let landcoverMissed = false;
        for (const a of protectedAreas.filter((x)=>x.geometry.type === "Polygon" || x.geometry.type === "MultiPolygon")){
            const area = (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$geo$2f$util$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["linesOf"])(a.geometry).reduce((s, r)=>s + (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$geo$2f$util$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["ringArea"])(r), 0);
            if (area < 50000) continue;
            const pr = await probe(a.lat, a.lon);
            const lc = await landCoverAt(a.lat, a.lon, signal);
            const evidence = [
                ev((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["tri"])(`OpenStreetMap: охраняемая территория (boundary=protected_area или leisure=nature_reserve), площадь по контуру — наш расчёт ${seg("ru", area / 1e6)}.`, `OpenStreetMap: área protegida (boundary=protected_area ou leisure=nature_reserve), área calculada por nós: ${seg("pt", area / 1e6)}.`, `OpenStreetMap: protected area (boundary=protected_area or leisure=nature_reserve), area computed by us: ${seg("en", area / 1e6)}.`), SOURCE.osm, a.updatedAt.toISOString())
            ];
            if (lc) {
                done.add("irig-landcover");
                evidence.push(ev((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["tri"])(`Официальная карта землепользования COSRAM 2018 (iRIG Madeira): в центре контура класс «${lc.label}» (${lc.code}).`, `Carta oficial de ocupação do solo COSRAM 2018 (iRIG Madeira): no centro do contorno, classe «${lc.label}» (${lc.code}).`, `Official COSRAM 2018 land cover map (iRIG Madeira): at the centre of the outline, class "${lc.label}" (${lc.code}).`), SOURCE.landcover, "2018-12-31T00:00:00.000Z"));
            } else {
                landcoverMissed = true;
                broke.add("irig-landcover");
            }
            if (pr.dem != null) evidence.push(ev((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["tri"])(`Модель рельефа: в центре контура ${m("ru", pr.dem)} над морем.`, `Modelo de relevo: no centro do contorno, ${m("pt", pr.dem)} acima do mar.`, `Terrain model: ${m("en", pr.dem)} above sea level at the centre of the outline.`), SOURCE.terrain, nowIso()));
            out.push({
                id: `protected:${a.id}`,
                category: "forest",
                kind: "protected",
                confidence: "confirmed",
                title: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["tri"])(a.name, a.name, a.name),
                summary: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["tri"])(`Охраняемая территория ${a.name} площадью ${seg("ru", area / 1e6)} по нашему расчёту контура OpenStreetMap.${lc ? ` Официальный класс землепользования в центре контура на 2018 год: «${lc.label}».` : " Класс землепользования iRIG получить не удалось."}${pr.dem != null ? ` Высота в центре ${m("ru", pr.dem)}.` : ""}`, `Área protegida ${a.name}, ${seg("pt", area / 1e6)} segundo o nosso cálculo do contorno do OpenStreetMap.${lc ? ` Classe oficial de ocupação do solo no centro em 2018: «${lc.label}».` : " Não foi possível obter a classe de ocupação do solo do iRIG."}${pr.dem != null ? ` Altitude no centro: ${m("pt", pr.dem)}.` : ""}`, `Protected area ${a.name}, ${seg("en", area / 1e6)} by our calculation from the OpenStreetMap outline.${lc ? ` Official 2018 land cover class at its centre: "${lc.label}".` : " The iRIG land cover class could not be obtained."}${pr.dem != null ? ` Height at the centre: ${m("en", pr.dem)}.` : ""}`),
                value: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["tri"])("Охрана природы, научные наблюдения и ограниченный туризм. Режим посещения устанавливает управляющая организация, а не этот двойник.", "Conservação, observação científica e turismo condicionado. As regras de visita são definidas pela entidade gestora, não por este gémeo digital.", "Nature conservation, scientific observation and limited tourism. Visiting rules are set by the managing authority, not by this digital twin."),
                evidence,
                lat: a.lat,
                lon: a.lon,
                municipality: a.municipality,
                parish: a.parish,
                elevation: pr.dem,
                slope: pr.slope,
                areaM2: area,
                score: 72 + Math.min(14, area / 1e6 * 2)
            });
        }
        // ---------- электростанции ----------
        abort(signal);
        const plants = await __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].select({
            id: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].id,
            name: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].name,
            lat: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].lat,
            lon: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].lon,
            tags: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].tags,
            updatedAt: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].updatedAt,
            municipality: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].municipality,
            parish: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].parish
        }).from(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["and"])(isKind("power"), where)).limit(8);
        for (const pl of plants){
            const src = (pl.tags?.["plant:source"] ?? pl.tags?.["generator:source"] ?? "").split(";")[0].trim().toLowerCase();
            const word = KIND_WORD[src];
            const label = word?.ru ?? (src ? src : "источник не указан");
            const pr = await probe(pl.lat, pl.lon);
            const where2 = [
                pl.parish,
                pl.municipality
            ].filter(Boolean).join(", ");
            const nameRu = pl.name ?? `${word?.ru ? word.ru[0].toUpperCase() + word.ru.slice(1) : "Электростанция"} без названия${where2 ? `, ${where2}` : ""}`;
            const namePt = pl.name ?? `${word?.pt ?? "Central elétrica"} sem nome${where2 ? `, ${where2}` : ""}`;
            const nameEn = pl.name ?? `${word?.en ?? "Power station"} without a name${where2 ? `, ${where2}` : ""}`;
            const evidence = [
                ev((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["tri"])(`OpenStreetMap: объект power=plant${src ? `, источник энергии в теге — «${src}»` : ", источник энергии в теге не указан"}.`, `OpenStreetMap: objeto power=plant${src ? `, fonte de energia na etiqueta — «${src}»` : ", fonte de energia não indicada na etiqueta"}.`, `OpenStreetMap: power=plant object${src ? `, energy source tag "${src}"` : ", no energy source tag"}.`), SOURCE.osm, pl.updatedAt.toISOString())
            ];
            if (pr.dem != null) evidence.push(ev((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["tri"])(`Модель рельефа: площадка на высоте ${m("ru", pr.dem)}.`, `Modelo de relevo: plataforma a ${m("pt", pr.dem)}.`, `Terrain model: site at ${m("en", pr.dem)}.`), SOURCE.terrain, nowIso()));
            out.push({
                id: `energy:${pl.id}`,
                category: "energy",
                kind: "power-plant",
                confidence: src ? "confirmed" : "hypothesis",
                title: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["tri"])(nameRu, namePt, nameEn),
                summary: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["tri"])(`${word?.ru ? word.ru[0].toUpperCase() + word.ru.slice(1) : "Электростанция"}${pl.name ? ` ${pl.name}` : ""}${src && !word ? ` (источник «${src}»)` : ""} по данным OpenStreetMap.${pr.dem != null ? ` Высота площадки ${m("ru", pr.dem)}.` : ""}${src ? "" : " Источник энергии в карте не указан, поэтому объект отнесён к гипотезам."}`, `${word?.pt ? word.pt[0].toUpperCase() + word.pt.slice(1) : "Central elétrica"}${pl.name ? ` ${pl.name}` : ""}${src && !word ? ` (fonte «${src}»)` : ""} segundo o OpenStreetMap.${pr.dem != null ? ` Altitude da plataforma: ${m("pt", pr.dem)}.` : ""}${src ? "" : " A fonte de energia não está indicada no mapa, por isso o objeto fica como hipótese."}`, `${word?.en ? word.en[0].toUpperCase() + word.en.slice(1) : "Power station"}${pl.name ? ` ${pl.name}` : ""}${src && !word ? ` (source "${src}")` : ""} per OpenStreetMap.${pr.dem != null ? ` Site altitude: ${m("en", pr.dem)}.` : ""}${src ? "" : " The map does not give the energy source, so the object is marked as a hypothesis."}`),
                value: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["tri"])("Возобновляемая энергетика и энергетическая независимость острова. Мощность и собственник в наших источниках не указаны: нужны данные оператора.", "Energia renovável e autonomia energética da ilha. A potência e o proprietário não constam das nossas fontes: faltam dados do operador.", "Renewable energy and the island's energy independence. Capacity and owner are not in our sources: operator data is needed."),
                evidence,
                lat: pl.lat,
                lon: pl.lon,
                municipality: pl.municipality,
                parish: pl.parish,
                elevation: pr.dem,
                score: 66
            });
        }
        // ---------- смотровые точки и дороги рядом ----------
        abort(signal);
        const views = await __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].select({
            id: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].id,
            name: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].name,
            lat: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].lat,
            lon: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].lon,
            tags: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].tags,
            elevation: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].elevation,
            updatedAt: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].updatedAt,
            municipality: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].municipality,
            parish: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].parish
        }).from(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["and"])(isKind("viewpoint"), (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["isNotNull"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].name), where)).orderBy((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$select$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["desc"])(heightExpr)).limit(3);
        const roadInfo = [];
        for (const v of views){
            const pr = await probe(v.lat, v.lon);
            const roadM = await nearestOf(v.lat, v.lon, [
                "road"
            ], [
                0.004,
                0.02,
                0.06
            ]);
            const evidence = [
                ev((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["tri"])(`OpenStreetMap: смотровая точка tourism=viewpoint, название ${v.name}.`, `OpenStreetMap: miradouro tourism=viewpoint, nome ${v.name}.`, `OpenStreetMap: viewpoint tourism=viewpoint, named ${v.name}.`), SOURCE.osm, v.updatedAt.toISOString())
            ];
            if (pr.dem != null) evidence.push(ev((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["tri"])(`Модель рельефа на дату исследования: ${m("ru", pr.dem)} над морем, уклон ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["fmt"])(pr.slope ?? 0, 0, "ru")}°.`, `Modelo de relevo na data do estudo: ${m("pt", pr.dem)} acima do mar, declive ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["fmt"])(pr.slope ?? 0, 0, "pt")}°.`, `Terrain model on the study date: ${m("en", pr.dem)} above sea level, slope ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["fmt"])(pr.slope ?? 0, 0, "en")}°.`), SOURCE.terrain, nowIso()));
            if (roadM != null) evidence.push(ev((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["tri"])(`Расчёт по геобазе: до ближайшей дороги ${m("ru", roadM)}.`, `Cálculo sobre a base geográfica: ${m("pt", roadM)} até à estrada mais próxima.`, `Computed from the geo database: ${m("en", roadM)} to the nearest road.`), SOURCE.osm, nowIso()));
            out.push({
                id: `viewpoint:${v.id}`,
                category: "infrastructure",
                kind: "viewpoint",
                confidence: "confirmed",
                title: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["tri"])(v.name, v.name, v.name),
                summary: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["tri"])(`Смотровая точка ${v.name}${pr.dem != null ? ` на высоте ${m("ru", pr.dem)}` : ""}${pr.slope != null ? `, уклон ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["fmt"])(pr.slope, 0, "ru")}°` : ""}.${roadM != null ? ` До ближайшей дороги по геобазе ${km("ru", roadM / 1000)}.` : ""}`, `Miradouro ${v.name}${pr.dem != null ? ` a ${m("pt", pr.dem)}` : ""}${pr.slope != null ? `, declive ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["fmt"])(pr.slope, 0, "pt")}°` : ""}.${roadM != null ? ` Até à estrada mais próxima, ${km("pt", roadM / 1000)}.` : ""}`, `Viewpoint ${v.name}${pr.dem != null ? ` at ${m("en", pr.dem)}` : ""}${pr.slope != null ? `, slope ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["fmt"])(pr.slope, 0, "en")}°` : ""}.${roadM != null ? ` Nearest road ${km("en", roadM / 1000)} away.` : ""}`),
                value: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["tri"])("Туристический и научный потенциал: обзорная точка для наблюдений и объяснения рельефа посетителям.", "Potencial turístico e científico: ponto de observação para explicar o relevo aos visitantes.", "Tourism and science potential: an overlook for observations and explaining the relief to visitors."),
                evidence,
                lat: v.lat,
                lon: v.lon,
                municipality: v.municipality,
                parish: v.parish,
                elevation: pr.dem,
                slope: pr.slope,
                score: 58 + Math.min(10, (pr.dem ?? 0) / 200)
            });
            roadInfo.push({
                name: v.name,
                lat: v.lat,
                lon: v.lon,
                dem: pr.dem,
                roadM,
                ele: null
            });
        }
        // ---------- дороги рядом с вершинами, ручьи вокруг гребней ----------
        for (const p of peakInfo.slice(0, 4)){
            p.roadM = await nearestOf(p.lat, p.lon, [
                "road"
            ], [
                0.005,
                0.02,
                0.06
            ]);
        }
        for (const p of peakInfo.slice(0, 2)){
            if (p.ele == null && p.dem == null) continue;
            const streams = await countNearby(p.lat, p.lon, [
                "stream"
            ], 2000);
            if (streams < 3) continue;
            const h = p.ele ?? p.dem ?? 0;
            out.push({
                id: `spatial:streams:${p.id}`,
                category: "spatial",
                kind: "drainage",
                confidence: "confirmed",
                title: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["tri"])(`Вокруг вершины ${p.name}: ${streams} именованных ручьёв`, `Em volta do cume ${p.name}: ${streams} ribeiras com nome`, `Around ${p.name}: ${streams} named streams`),
                summary: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["tri"])(`В радиусе 2 км от вершины ${p.name} (${m("ru", h)}) геобаза насчитывает ${streams} водотоков с названиями в OpenStreetMap. Это согласуется с тем, что истоки ручьёв на острове приурочены к высоким гребням.`, `Num raio de 2 km do cume ${p.name} (${m("pt", h)}), a base geográfica conta ${streams} linhas de água com nome no OpenStreetMap. Isto é compatível com o facto de as nascentes da ilha se concentrarem nas cristas altas.`, `Within 2 km of ${p.name} (${m("en", h)}) the geo database counts ${streams} named watercourses in OpenStreetMap. That fits the island's streams rising along the high ridges.`),
                value: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["tri"])("Связь рельефа и стока: важно для охраны истоков, наблюдений за паводками и планирования троп.", "Relação entre relevo e escoamento: importante para proteger nascentes, observar cheias e planear trilhos.", "A relief-and-drainage link: relevant to protecting springs, watching flash floods and planning trails."),
                evidence: [
                    ev((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["tri"])(`OpenStreetMap: подсчёт по геобазе двойника, в радиусе 2 км — ${streams} объектов waterway=river/stream с названиями.`, `OpenStreetMap: contagem na base geográfica do gémeo digital, num raio de 2 km — ${streams} objetos waterway=river/stream com nome.`, `OpenStreetMap: counted in the twin's geo database within 2 km — ${streams} named waterway=river/stream features.`), SOURCE.osm, nowIso()),
                    ...p.dem != null ? [
                        ev((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["tri"])(`Модель рельефа: высота вершины ${m("ru", p.dem)}.`, `Modelo de relevo: altitude do cume ${m("pt", p.dem)}.`, `Terrain model: summit height ${m("en", p.dem)}.`), SOURCE.terrain, nowIso())
                    ] : []
                ],
                lat: p.lat,
                lon: p.lon,
                elevation: p.dem,
                score: 60
            });
        }
        abort(signal);
        // ---------- малоизученные места: далеко от дорог и нет статей рядом ----------
        const distant = [
            ...peakInfo.slice(0, 3).map((p)=>({
                    name: p.name,
                    lat: p.lat,
                    lon: p.lon,
                    dem: p.dem,
                    roadM: p.roadM,
                    kind: "вершина"
                })),
            ...roadInfo.slice(0, 2).map((v)=>({
                    name: v.name,
                    lat: v.lat,
                    lon: v.lon,
                    dem: v.dem,
                    roadM: v.roadM,
                    kind: "смотровая точка"
                }))
        ].filter((x)=>x.roadM != null && x.roadM >= 700);
        let wikiChecked = 0;
        for (const d of distant.slice(0, 4)){
            const near = await articlesNear(d.lat, d.lon, signal);
            wikiChecked++;
            if (!near.ok) {
                broke.add("wikipedia");
                continue;
            }
            done.add("wikipedia");
            if (near.titles.length > 0) continue;
            const kindRu = d.kind === "вершина" ? "Вершина" : "Смотровая точка";
            const kindPt = d.kind === "вершина" ? "Cume" : "Miradouro";
            const kindEn = d.kind === "вершина" ? "Summit" : "Viewpoint";
            out.push({
                id: `remote:${d.lat.toFixed(5)},${d.lon.toFixed(5)}`,
                category: "remoteness",
                kind: "remote-point",
                confidence: "hypothesis",
                title: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["tri"])(`${kindRu} ${d.name}: далеко от дорог и без статьи в энциклопедии`, `${kindPt} ${d.name}: longe das estradas e sem artigo na enciclopédia`, `${kindEn} ${d.name}: far from roads, no encyclopedia article`),
                summary: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["tri"])(`${kindRu} ${d.name}${d.dem != null ? ` (${m("ru", d.dem)})` : ""} находится в ${km("ru", (d.roadM ?? 0) / 1000)} от ближайшей дороги по расчёту на геобазе. Поиск статей Википедии в радиусе 1 км вокруг точки в проверенных языковых разделах результатов не дал. Двойник считает место малоизученным, но это вывод, а не установленный факт.`, `${kindPt} ${d.name}${d.dem != null ? ` (${m("pt", d.dem)})` : ""} está a ${km("pt", (d.roadM ?? 0) / 1000)} da estrada mais próxima, segundo cálculo sobre a base geográfica. A pesquisa de artigos da Wikipédia num raio de 1 km, nos idiomas verificados, não deu resultados. O gémeo digital considera o local pouco estudado, mas isso é uma conclusão, não um facto estabelecido.`, `${kindEn} ${d.name}${d.dem != null ? ` (${m("en", d.dem)})` : ""} lies ${km("en", (d.roadM ?? 0) / 1000)} from the nearest road, computed from the geo database. A search for Wikipedia articles within 1 km in the language editions checked found none. The digital twin treats the place as little studied, but that is a conclusion, not established fact.`),
                value: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["tri"])("Научный потенциал: наблюдения за погодой, флорой и эрозией в труднодоступной точке. Отсутствие статьи не означает отсутствия исследований: проверьте научные базы.", "Potencial científico: observação do tempo, da flora e da erosão num ponto de difícil acesso. A ausência de artigo não significa ausência de estudos: consulte bases científicas.", "Scientific potential: weather, flora and erosion observation at a hard-to-reach point. No encyclopedia article does not mean no research: check scientific databases."),
                evidence: [
                    ev((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["tri"])(`Расчёт по геобазе двойника: расстояние до ближайшей дороги ${m("ru", d.roadM ?? 0)} (геометрия OpenStreetMap).`, `Cálculo sobre a base geográfica do gémeo digital: distância à estrada mais próxima ${m("pt", d.roadM ?? 0)} (geometria do OpenStreetMap).`, `Computed from the twin's geo database: ${m("en", d.roadM ?? 0)} to the nearest road (OpenStreetMap geometry).`), SOURCE.osm, nowIso()),
                    ev((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["tri"])(`Википедия: поиск статей в радиусе 1 км на дату исследования не дал результатов в проверенных разделах.`, `Wikipédia: pesquisa de artigos num raio de 1 km na data do estudo sem resultados nos idiomas verificados.`, `Wikipedia: article search within 1 km on the study date returned nothing in the editions checked.`), SOURCE.wiki, nowIso()),
                    ...d.dem != null ? [
                        ev((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["tri"])(`Модель рельефа: высота ${m("ru", d.dem)}.`, `Modelo de relevo: altitude ${m("pt", d.dem)}.`, `Terrain model: height ${m("en", d.dem)}.`), SOURCE.terrain, nowIso())
                    ] : []
                ],
                lat: d.lat,
                lon: d.lon,
                elevation: d.dem,
                score: 55
            });
        }
        // ---------- геология, пещеры и заброшенные объекты: отдельный источник, Overpass ----------
        let adminGeoms = [];
        if (usedAdmin && scope.admin) adminGeoms = (await __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].select({
            geometry: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].geometry
        }).from(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"]).where(scope.admin)).map((r)=>r.geometry);
        const box = overpassBox(t, adminGeoms);
        const ov = await overpass(box, signal);
        if (!ov.ok) {
            gaps.push({
                area: "geology",
                text: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["tri"])("Геологические обнажения, пещеры, родники и заброшенные объекты: сервис Overpass API не ответил, поэтому эта часть территории не проверена. Это пробел в данных, а не отсутствие таких объектов.", "Afloramentos geológicos, grutas, nascentes e objetos abandonados: o serviço Overpass API não respondeu, por isso esta parte do território não foi verificada. É uma lacuna de dados, não a ausência destes objetos.", "Geological outcrops, caves, springs and abandoned objects: the Overpass API did not respond, so this part of the territory was not checked. This is a data gap, not an absence of such objects.")
            });
        } else {
            done.add("osm-overpass");
            const els = ov.elements.map((e)=>({
                    e,
                    lat: e.lat ?? e.center?.lat,
                    lon: e.lon ?? e.center?.lon
                })).filter((x)=>typeof x.lat === "number" && typeof x.lon === "number");
            const shown = [];
            const rank = (e)=>(e.tags?.name ? 0 : 2) + ([
                    "arch",
                    "cave_entrance",
                    "geological",
                    "hot_spring",
                    "spring",
                    "adit",
                    "mineshaft"
                ].includes(e.tags?.natural ?? e.tags?.man_made ?? "") ? 0 : 1);
            els.sort((a, b)=>rank(a.e) - rank(b.e));
            for (const { e, lat, lon } of els){
                if (shown.length >= 8) break;
                const tags = e.tags ?? {};
                const nat = tags.natural;
                const isGeo = [
                    "arch",
                    "cave_entrance",
                    "cliff",
                    "bare_rock",
                    "scree",
                    "ridge",
                    "valley",
                    "geological",
                    "hot_spring",
                    "spring",
                    "rock",
                    "stone",
                    "sinkhole"
                ].includes(nat ?? "") || !!tags.geological;
                const stateTag = Object.keys(tags).find((k)=>[
                        "abandoned",
                        "disused",
                        "ruins",
                        "was"
                    ].some((p)=>k === p || k.startsWith(p + ":")));
                const isAbandoned = !!stateTag || tags.landuse === "quarry" || [
                    "adit",
                    "mineshaft",
                    "tailings",
                    "spoil_heap"
                ].includes(tags.man_made ?? "") || [
                    "ruins",
                    "mine",
                    "archaeological_site"
                ].includes(tags.historic ?? "");
                if (!isGeo && !isAbandoned) continue;
                if (tags.natural === "cliff" && !tags.name) continue;
                const url = `https://www.openstreetmap.org/${e.type}/${e.id}`;
                const tagList = Object.entries(tags).filter(([k])=>![
                        "name",
                        "source",
                        "wikidata",
                        "wikipedia",
                        "note"
                    ].includes(k)).slice(0, 5).map(([k, v])=>`${k}=${v}`).join(", ");
                const name = tags.name;
                const pr = await probe(lat, lon);
                const label = isGeo ? nat === "cave_entrance" ? {
                    ru: "Пещера или вход в полость",
                    pt: "Gruta ou entrada de cavidade",
                    en: "Cave or cavity entrance"
                } : nat === "cliff" ? {
                    ru: "Скальный обрыв",
                    pt: "Escarpa rochosa",
                    en: "Rock cliff"
                } : nat === "bare_rock" ? {
                    ru: "Открытая скальная порода",
                    pt: "Rocha exposta",
                    en: "Bare rock"
                } : nat === "scree" ? {
                    ru: "Осыпь",
                    pt: "Pedreira solta",
                    en: "Scree"
                } : nat === "arch" ? {
                    ru: "Природная арка",
                    pt: "Arco natural",
                    en: "Natural arch"
                } : nat === "ridge" ? {
                    ru: "Скальный гребень",
                    pt: "Crista rochosa",
                    en: "Rock ridge"
                } : nat === "spring" || nat === "hot_spring" ? {
                    ru: "Источник",
                    pt: "Nascente",
                    en: "Spring"
                } : {
                    ru: "Геологический объект",
                    pt: "Objeto geológico",
                    en: "Geological feature"
                } : {
                    ru: "Заброшенный или неиспользуемый объект",
                    pt: "Objeto abandonado ou sem uso",
                    en: "Abandoned or unused object"
                };
                const titleRu = name ? `${name}` : `${label.ru}, ${lat.toFixed(4)}, ${lon.toFixed(4)}`;
                const titlePt = name ? name : `${label.pt}, ${lat.toFixed(4)}, ${lon.toFixed(4)}`;
                const titleEn = name ? name : `${label.en}, ${lat.toFixed(4)}, ${lon.toFixed(4)}`;
                const confirmed = isGeo || !!stateTag || [
                    "ruins",
                    "mine",
                    "archaeological_site"
                ].includes(tags.historic ?? "");
                shown.push({
                    e,
                    lat,
                    lon
                });
                out.push({
                    id: `geology:${e.type}/${e.id}`,
                    category: isGeo ? "geology" : "abandoned",
                    kind: isGeo ? "geological" : "abandoned",
                    confidence: confirmed ? "confirmed" : "hypothesis",
                    title: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["tri"])(titleRu, titlePt, titleEn),
                    summary: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["tri"])(`${label.ru}${name ? ` ${name}` : ""} по данным OpenStreetMap: ${tagList}.${pr.dem != null ? ` Модель рельефа даёт высоту ${m("ru", pr.dem)}.` : ""}${isAbandoned && !confirmed ? " Состояние заброшенности в тегах не указано, поэтому объект отнесён к гипотезам." : ""}${isAbandoned && confirmed ? ` Заброшенность или неиспользование подтверждены тегом ${stateTag ?? "landuse/historic"}.` : ""} На месте объект не осматривался.`, `${label.pt}${name ? ` ${name}` : ""} segundo o OpenStreetMap: ${tagList}.${pr.dem != null ? ` O modelo de relevo dá ${m("pt", pr.dem)}.` : ""}${isAbandoned && !confirmed ? " O estado de abandono não está indicado nas etiquetas, por isso o objeto fica como hipótese." : ""}${isAbandoned && confirmed ? ` O abandono está confirmado pela etiqueta ${stateTag ?? "landuse/historic"}.` : ""} O local não foi inspecionado.`, `${label.en}${name ? ` ${name}` : ""} per OpenStreetMap: ${tagList}.${pr.dem != null ? ` The terrain model gives ${m("en", pr.dem)}.` : ""}${isAbandoned && !confirmed ? " The tags do not state that it is abandoned, so the object is marked as a hypothesis." : ""}${isAbandoned && confirmed ? ` Abandonment is confirmed by the ${stateTag ?? "landuse/historic"} tag.` : ""} The site has not been inspected.`),
                    value: isGeo ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["tri"])("Геологическое наследие: возможная ценность для науки и геотуризма. Состояние и безопасность подхода требуют осмотра на месте.", "Património geológico: possível valor científico e geoturístico. O estado e a segurança do acesso exigem inspeção no local.", "Geological heritage: possible value for science and geotourism. Condition and approach safety need an on-site check.") : (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["tri"])("Возможность повторного использования площадки или объекта. Права, состояние конструкций и доступность не подтверждены.", "Possibilidade de reutilizar o local ou o objeto. Direitos, estado das estruturas e acesso não estão confirmados.", "Possibility of reusing the site or structure. Rights, structural condition and access are not confirmed."),
                    evidence: [
                        ev((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["tri"])(`OpenStreetMap (Overpass API): объект ${e.type}/${e.id}, теги: ${tagList || "без тегов"}.`, `OpenStreetMap (Overpass API): objeto ${e.type}/${e.id}, etiquetas: ${tagList || "sem etiquetas"}.`, `OpenStreetMap (Overpass API): ${e.type}/${e.id}, tags: ${tagList || "no tags"}.`), {
                            ...SOURCE.overpass,
                            url
                        }, nowIso()),
                        ...pr.dem != null ? [
                            ev((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["tri"])(`Модель рельефа на дату исследования: ${m("ru", pr.dem)} над морем.`, `Modelo de relevo na data do estudo: ${m("pt", pr.dem)} acima do mar.`, `Terrain model on the study date: ${m("en", pr.dem)} above sea level.`), SOURCE.terrain, nowIso())
                        ] : []
                    ],
                    lat,
                    lon,
                    elevation: pr.dem,
                    slope: pr.slope,
                    score: confirmed ? 60 : 48
                });
            }
            if (!els.length) gaps.push({
                area: "geology",
                text: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["tri"])("В запрошенной области Overpass вернул ноль объектов с тегами геологии, пещер или заброшенности. Это результат по одному источнику, а не доказательство отсутствия таких объектов.", "Na área pedida, o Overpass devolveu zero objetos com etiquetas de geologia, grutas ou abandono. É o resultado de uma fonte, não prova da ausência destes objetos.", "In the requested area Overpass returned no objects tagged as geology, caves or abandonment. That is one source's result, not proof that such objects do not exist.")
            });
        }
        if (landcoverMissed) gaps.push({
            area: "irig-landcover",
            text: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["tri"])("Официальная карта землепользования iRIG для части охраняемых территорий не ответила; класс земли в этих точках не проверен.", "A carta oficial de ocupação do solo do iRIG não respondeu para parte das áreas protegidas; a classe do solo nesses pontos não foi verificada.", "The official iRIG land cover map did not respond for some protected areas; the land class at those points was not checked.")
        });
        if (broke.has("terrain")) gaps.push({
            area: "terrain",
            text: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["tri"])("Модель рельефа отвечала не для всех точек: высоты и уклоны проверены частично.", "O modelo de relevo não respondeu para todos os pontos: altitudes e declives foram verificados em parte.", "The terrain model did not answer for every point: heights and slopes were only partly checked.")
        });
        if (broke.has("wikipedia")) gaps.push({
            area: "wikipedia",
            text: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["tri"])("Поиск статей Википедии рядом с частью точек не выполнен из-за ошибки сервиса; выводы о малоизученности сделаны только там, где поиск ответил.", "A pesquisa de artigos da Wikipédia perto de alguns pontos falhou; as conclusões sobre falta de estudos só foram tiradas onde a pesquisa respondeu.", "The Wikipedia article search near some points failed; conclusions about lack of study were drawn only where the search answered.")
        });
        // ---------- сохранение ----------
        const now = new Date();
        for (const d of out){
            const row = {
                id: d.id,
                category: d.category,
                kind: d.kind,
                confidence: d.confidence,
                title: d.title,
                summary: d.summary,
                value: d.value,
                evidence: d.evidence,
                sourceIds: [
                    ...new Set(d.evidence.map((e)=>e.sourceId))
                ],
                lat: d.lat,
                lon: d.lon,
                island: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$geo$2f$util$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["islandOf"])(d.lat, d.lon),
                municipality: d.municipality ?? null,
                parish: d.parish ?? null,
                elevation: d.elevation ?? null,
                slope: d.slope ?? null,
                aspect: d.aspect ?? null,
                lengthM: d.lengthM ?? null,
                areaM2: d.areaM2 ?? null,
                score: Math.round(d.score),
                lastRunId: runId,
                checkedAt: now
            };
            const { id: _id, ...upd } = row;
            void _id;
            await __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].insert(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["discoveries"]).values({
                ...row,
                firstRunId: runId
            }).onConflictDoUpdate({
                target: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["discoveries"].id,
                set: {
                    ...upd,
                    firstRunId: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["sql"]`${__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["discoveries"].firstRunId}`
                }
            });
        }
        const rows = out.length ? await __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].select().from(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["discoveries"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["inArray"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["discoveries"].id, out.map((d)=>d.id))) : [];
        // Подтверждённые открытия становятся знанием двойника: с источником, датой и ссылкой.
        const confirmed = rows.filter((r)=>r.confidence === "confirmed").slice(0, 14);
        if (confirmed.length) await (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$knowledge$2f$graph$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["addFacts"])(confirmed.map((r)=>({
                subjectId: `disc:${r.id}`,
                text: `${r.title.ru}: ${r.summary.ru}`.slice(0, 900),
                lang: "ru",
                sourceId: r.evidence[0]?.sourceId ?? "osm-geodata",
                sourceName: r.evidence[0]?.sourceName ?? "Двойник",
                sourceUrl: r.evidence[0]?.url ?? OSM_URL,
                observedAt: now,
                runId: input.jobId ?? runId
            }))).catch((e)=>console.error("[discovery] знание", e));
        const ordered = [
            ...rows
        ].sort((a, b)=>b.score - a.score || a.title.ru.localeCompare(b.title.ru));
        const byCategory = {};
        for (const r of ordered)byCategory[r.category] = (byCategory[r.category] ?? 0) + 1;
        const counts = {
            total: ordered.length,
            confirmed: ordered.filter((r)=>r.confidence === "confirmed").length,
            hypothesis: ordered.filter((r)=>r.confidence === "hypothesis").length,
            byCategory
        };
        const sources = Object.values(SOURCE).filter((s, i, all)=>all.findIndex((x)=>x.id === s.id) === i).map((s)=>({
                id: s.id,
                name: s.name,
                url: s.url,
                status: broke.has(s.id) && !done.has(s.id) ? "failed" : "ok"
            })).filter((s)=>done.has(s.id) || broke.has(s.id));
        const finishedAt = new Date();
        await __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].update(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["discoveryRuns"]).set({
            status: "done",
            finishedAt,
            counts,
            gaps,
            sources
        }).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["discoveryRuns"].id, runId));
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$research$2f$log$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["log"])("ok", "discovery", `Исследование: ${t.name}. Объектов ${counts.total}, подтверждено ${counts.confirmed}, гипотез ${counts.hypothesis}, пробелов данных ${gaps.length}`, {
            runId,
            ...byCategory
        });
        return {
            runId,
            territory: t,
            label: scope.label,
            startedAt: startedAt.toISOString(),
            finishedAt: finishedAt.toISOString(),
            counts,
            discoveries: ordered,
            gaps,
            sources
        };
    } catch (e) {
        await __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].update(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["discoveryRuns"]).set({
            status: "failed",
            finishedAt: new Date()
        }).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["discoveryRuns"].id, runId)).catch(()=>{});
        throw e;
    }
}
async function listDiscoveries(o = {}) {
    const where = [];
    if (o.category) where.push((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["discoveries"].category, o.category));
    if (o.confidence) where.push((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["discoveries"].confidence, o.confidence));
    const rows = await __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].select().from(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["discoveries"]).where(where.length ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["and"])(...where) : undefined).orderBy((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$select$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["desc"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["discoveries"].score), (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$select$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["desc"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["discoveries"].checkedAt)).limit(Math.min(o.limit ?? 200, 500));
    return rows;
}
async function getDiscovery(id) {
    const [row] = await __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].select().from(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["discoveries"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["discoveries"].id, id));
    return row ?? null;
}
async function latestDiscoveryRun() {
    const [row] = await __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].select().from(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["discoveryRuns"]).orderBy((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$select$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["desc"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["discoveryRuns"].id)).limit(1);
    return row ?? null;
}
async function runsFor(limit = 8) {
    return __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].select().from(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["discoveryRuns"]).orderBy((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$select$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["desc"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["discoveryRuns"].id)).limit(limit);
}
async function enqueueDiscovery(territory, trigger = "ui") {
    const [job] = await __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].insert(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["researchJobs"]).values({
        kind: "discover",
        params: {
            territory,
            trigger
        }
    }).returning({
        id: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["researchJobs"].id
    });
    return job.id;
}
;
const sinceDate = (days)=>new Date(Date.now() - days * 864e5);
const recentDiscoveries = (limit = 4)=>__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].select().from(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["discoveries"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["gte"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["discoveries"].checkedAt, sinceDate(60))).orderBy((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$select$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["desc"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["discoveries"].checkedAt), (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$select$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["desc"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["discoveries"].score)).limit(limit);
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);}),
"[project]/temp_madeira/src/lib/discovery/labels.ts [instrumentation] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "CATEGORY_LABEL",
    ()=>CATEGORY_LABEL,
    "CONFIDENCE",
    ()=>CONFIDENCE,
    "CONFIDENCE_LABEL",
    ()=>CONFIDENCE_LABEL
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/temp_madeira/src/lib/ai/phrases.ts [instrumentation] (ecmascript)");
;
const CONFIDENCE = [
    "confirmed",
    "hypothesis",
    "unknown"
];
const CONFIDENCE_LABEL = {
    confirmed: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["tri"])("Подтверждено источниками", "Confirmado por fontes", "Confirmed by sources"),
    hypothesis: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["tri"])("Гипотеза двойника", "Hipótese do gémeo digital", "Digital twin hypothesis"),
    unknown: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["tri"])("Данных мало", "Faltam dados", "Insufficient data")
};
const CATEGORY_LABEL = {
    relief: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["tri"])("Рельеф и вершины", "Relevo e cumes", "Relief and summits"),
    water: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["tri"])("Вода", "Água", "Water"),
    forest: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["tri"])("Лес и охрана природы", "Floresta e conservação", "Forest and conservation"),
    energy: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["tri"])("Энергетика", "Energia", "Energy"),
    geology: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["tri"])("Геология", "Geologia", "Geology"),
    abandoned: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["tri"])("Заброшенное и неиспользуемое", "Abandonado e sem uso", "Abandoned and unused"),
    remoteness: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["tri"])("Малоизученные места", "Locais pouco estudados", "Little-studied places"),
    spatial: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["tri"])("Пространственные связи", "Relações espaciais", "Spatial relationships"),
    infrastructure: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$ai$2f$phrases$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["tri"])("Инфраструктура", "Infraestrutura", "Infrastructure")
};
}),
"[project]/temp_madeira/src/lib/geo/dem.ts [instrumentation] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "elevationAt",
    ()=>elevationAt,
    "profile",
    ()=>profile,
    "reliefStats",
    ()=>reliefStats,
    "slopeAt",
    ()=>slopeAt
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$pngjs$2f$lib$2f$png$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/temp_madeira/node_modules/pngjs/lib/png.js [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$geo$2f$util$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/temp_madeira/src/lib/geo/util.ts [instrumentation] (ecmascript)");
;
;
/**
 * Рельеф: открытые тайлы Terrain Tiles (AWS Open Data).
 * Для Мадейры суша взята из EU-DEM (около 25 м), дно океана из ETOPO1.
 */ const TILE_URL = "https://s3.amazonaws.com/elevation-tiles-prod/terrarium";
const cache = new Map();
async function load(z, x, y) {
    const res = await fetch(`${TILE_URL}/${z}/${x}/${y}.png`, {
        signal: AbortSignal.timeout(12000),
        cache: "no-store"
    });
    if (!res.ok) throw new Error(`Рельеф: HTTP ${res.status}`);
    const { data } = __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$pngjs$2f$lib$2f$png$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["PNG"].sync.read(Buffer.from(await res.arrayBuffer()));
    const out = new Float32Array(256 * 256);
    for(let i = 0; i < out.length; i++)out[i] = data[i * 4] * 256 + data[i * 4 + 1] + data[i * 4 + 2] / 256 - 32768;
    return out;
}
function tile(z, x, y) {
    const key = `${z}/${x}/${y}`;
    let hit = cache.get(key);
    if (!hit) {
        hit = load(z, x, y);
        hit.catch(()=>cache.delete(key));
        cache.set(key, hit);
        if (cache.size > 160) cache.delete(cache.keys().next().value);
    }
    return hit;
}
function toPixel(lat, lon, z) {
    const n = 256 * 2 ** z;
    const s = Math.sin(lat * Math.PI / 180);
    return {
        px: (lon + 180) / 360 * n,
        py: (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * n
    };
}
async function elevationAt(lat, lon, z = 13) {
    const h = await sample(lat, lon, z);
    if (z <= 10 || h !== 0) return h;
    const deep = await sample(lat, lon, 10);
    return deep < 0 ? deep : h;
}
async function sample(lat, lon, z) {
    const { px, py } = toPixel(lat, lon, z);
    const x = px - 0.5;
    const y = py - 0.5;
    const x0 = Math.floor(x);
    const y0 = Math.floor(y);
    const get = async (gx, gy)=>(await tile(z, gx >> 8, gy >> 8))[(gy & 255) * 256 + (gx & 255)];
    const [a, b, c, d] = await Promise.all([
        get(x0, y0),
        get(x0 + 1, y0),
        get(x0, y0 + 1),
        get(x0 + 1, y0 + 1)
    ]);
    const fx = x - x0;
    const fy = y - y0;
    return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy;
}
async function slopeAt(lat, lon, stepM = 30) {
    const dLat = stepM / 111320;
    const dLon = dLat / Math.cos(lat * Math.PI / 180);
    const [n, s, e, w] = await Promise.all([
        elevationAt(lat + dLat, lon),
        elevationAt(lat - dLat, lon),
        elevationAt(lat, lon + dLon),
        elevationAt(lat, lon - dLon)
    ]);
    const gx = (e - w) / (2 * stepM);
    const gy = (n - s) / (2 * stepM);
    const slope = Math.atan(Math.hypot(gx, gy)) * 180 / Math.PI;
    const downhill = Math.atan2(-gx, -gy) * 180 / Math.PI;
    return {
        slopeDeg: slope,
        aspect: slope < 1 ? null : (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$geo$2f$util$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["compass"])(downhill)
    };
}
async function reliefStats(polys) {
    const area = polys.reduce((s, p)=>s + (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$geo$2f$util$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["ringArea"])(p[0]), 0);
    const stepM = Math.max(40, Math.sqrt(area / 2500));
    const z = stepM > 300 ? 11 : 12;
    const step = stepM / 111320;
    const values = [];
    let slopeSum = 0;
    for (const coordinates of polys){
        const g = {
            type: "Polygon",
            coordinates
        };
        const b = (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$geo$2f$util$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["bboxOf"])(g);
        const stepLon = step / Math.cos(b.minLat * Math.PI / 180);
        for(let lat = b.minLat + step / 2; lat < b.maxLat; lat += step){
            for(let lon = b.minLon + stepLon / 2; lon < b.maxLon; lon += stepLon){
                if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$geo$2f$util$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["inGeometry"])(lon, lat, g)) continue;
                const h = await sample(lat, lon, z);
                if (h < 0) continue;
                values.push(h);
                const d = 60 / 111320;
                const e = await sample(lat, lon + d / Math.cos(lat * Math.PI / 180), z);
                const n = await sample(lat + d, lon, z);
                slopeSum += Math.atan(Math.hypot((e - h) / 60, (n - h) / 60)) * 180 / Math.PI;
            }
        }
    }
    if (!values.length) return null;
    const edges = [
        0,
        200,
        400,
        700,
        1000,
        1400,
        1900
    ];
    const bands = edges.slice(0, -1).map((from, i)=>({
            from,
            to: edges[i + 1],
            share: values.filter((v)=>v >= from && v < edges[i + 1]).length / values.length
        }));
    return {
        min: Math.min(...values),
        max: Math.max(...values),
        mean: values.reduce((a, b)=>a + b, 0) / values.length,
        meanSlope: slopeSum / values.length,
        bands: bands.filter((b)=>b.share > 0)
    };
}
async function profile(a, b, n = 120) {
    return Promise.all(Array.from({
        length: n + 1
    }, async (_, i)=>{
        const t = i / n;
        const lon = a[0] + (b[0] - a[0]) * t;
        const lat = a[1] + (b[1] - a[1]) * t;
        return {
            t,
            lon,
            lat,
            h: await elevationAt(lat, lon)
        };
    }));
}
}),
"[project]/temp_madeira/src/lib/geo/ingest.ts [instrumentation] (ecmascript)", ((__turbopack_context__) => {
"use strict";

return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {
__turbopack_context__.s([
    "applyRows",
    ()=>applyRows,
    "fetchAdmin",
    ()=>fetchAdmin,
    "fetchOsm",
    ()=>fetchOsm,
    "loadSeed",
    ()=>loadSeed
]);
var __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/node:crypto [external] (node:crypto, cjs)");
var __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$fs__$5b$external$5d$__$28$node$3a$fs$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/node:fs [external] (node:fs, cjs)");
var __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$fs$2f$promises__$5b$external$5d$__$28$node$3a$fs$2f$promises$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/node:fs/promises [external] (node:fs/promises, cjs)");
var __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$path__$5b$external$5d$__$28$node$3a$path$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/node:path [external] (node:path, cjs)");
var __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$zlib__$5b$external$5d$__$28$node$3a$zlib$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/node:zlib [external] (node:zlib, cjs)");
var __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/temp_madeira/node_modules/drizzle-orm/sql/expressions/conditions.js [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/temp_madeira/node_modules/drizzle-orm/sql/sql.js [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/temp_madeira/src/db/index.ts [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/temp_madeira/src/db/schema.ts [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$geo$2f$dem$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/temp_madeira/src/lib/geo/dem.ts [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$geo$2f$util$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/temp_madeira/src/lib/geo/util.ts [instrumentation] (ecmascript)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__
]);
[__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
;
;
;
;
;
;
;
;
;
;
const OVERPASS = [
    "https://overpass-api.de/api/interpreter",
    "https://overpass.private.coffee/api/interpreter"
];
const QUERY = `[out:json][timeout:120][bbox:29.9,-17.4,33.2,-15.7];(
node[place];way[place~"^(island|islet)$"];relation[place~"^(island|islet)$"];
node[natural=peak];
way[highway~"^(trunk|primary|secondary|tertiary)$"];
way[waterway~"^(river|stream|canal|ditch|drain)$"];
nwr[natural=water];way[natural=coastline];nwr[natural=beach];
nwr[aeroway~"^(aerodrome|helipad)$"];nwr[amenity~"^(ferry_terminal|hospital)$"];
nwr[harbour];nwr[leisure~"^(marina|nature_reserve)$"];nwr[boundary=protected_area];
node[tourism=viewpoint];nwr[man_made=lighthouse];nwr[power=plant];way[aerialway~"^(cable_car|gondola)$"];
);out geom;`;
function classify(t) {
    if (t.aeroway === "aerodrome" || t.aeroway === "helipad") return [
        "airport",
        t.aeroway
    ];
    if (t.leisure === "marina") return [
        "port",
        "marina"
    ];
    if (t.amenity === "ferry_terminal") return [
        "port",
        "ferry_terminal"
    ];
    if (t.amenity === "hospital") return [
        "hospital",
        null
    ];
    if (t.man_made === "lighthouse") return [
        "lighthouse",
        null
    ];
    if (t.boundary === "protected_area" || t.leisure === "nature_reserve") return [
        "protected",
        null
    ];
    if (t.place && /^(city|town|village|hamlet|suburb|neighbourhood|locality|island|islet)$/.test(t.place)) return [
        "place",
        t.place
    ];
    if (t.natural === "peak") return [
        "peak",
        null
    ];
    if (/^(trunk|primary|secondary|tertiary)$/.test(t.highway ?? "")) return [
        "road",
        t.highway
    ];
    if (t.waterway === "river" || t.waterway === "stream") return [
        "stream",
        t.waterway
    ];
    if (/^(canal|ditch|drain)$/.test(t.waterway ?? "")) return [
        /levada/i.test(t.name ?? "") ? "levada" : "channel",
        t.waterway
    ];
    if (t.natural === "water") return [
        "water",
        t.water ?? null
    ];
    if (t.natural === "beach") return [
        "beach",
        t.surface ?? null
    ];
    if (t.tourism === "viewpoint") return [
        "viewpoint",
        null
    ];
    if (t.power === "plant") return [
        "power",
        t["plant:source"] ?? null
    ];
    if (t.aerialway) return [
        "aerialway",
        t.aerialway
    ];
    if (t.harbour) return [
        "port",
        "harbour"
    ];
    if (t.natural === "coastline") return [
        "coastline",
        null
    ];
    return null;
}
/** Собирает кольца полигона из отдельных линий-участников отношения OSM. */ function stitch(parts) {
    const pool = parts.map((p)=>[
            ...p
        ]);
    const rings = [];
    const same = (a, b)=>a[0] === b[0] && a[1] === b[1];
    while(pool.length){
        const ring = pool.pop();
        for(let moved = true; moved && !same(ring[0], ring[ring.length - 1]);){
            moved = false;
            for(let i = 0; i < pool.length; i++){
                const p = pool[i];
                const end = ring[ring.length - 1];
                if (same(p[0], end)) ring.push(...p.slice(1));
                else if (same(p[p.length - 1], end)) ring.push(...p.reverse().slice(1));
                else continue;
                pool.splice(i, 1);
                moved = true;
                break;
            }
        }
        rings.push(ring);
    }
    return rings;
}
function geometryOf(e, kind) {
    if (e.type === "node") return {
        type: "Point",
        coordinates: [
            e.lon,
            e.lat
        ]
    };
    const toLine = (g)=>g.filter(Boolean).map((p)=>[
                p.lon,
                p.lat
            ]);
    if (e.type === "way") {
        const line = (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$geo$2f$util$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["simplify"])(toLine(e.geometry ?? []));
        if (line.length < 2) return null;
        const closed = line[0][0] === line[line.length - 1][0] && line[0][1] === line[line.length - 1][1];
        const isLine = [
            "road",
            "stream",
            "levada",
            "channel",
            "coastline",
            "aerialway"
        ].includes(kind);
        return closed && !isLine && line.length > 3 ? {
            type: "Polygon",
            coordinates: [
                line
            ]
        } : {
            type: "LineString",
            coordinates: line
        };
    }
    const parts = (e.members ?? []).filter((m)=>m.geometry && m.role !== "inner").map((m)=>toLine(m.geometry)).filter((l)=>l.length > 1);
    if (!parts.length) return null;
    const rings = stitch(parts).map((r)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$geo$2f$util$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["simplify"])(r, 0.00005));
    const closed = rings.filter((r)=>r.length > 3 && r[0][0] === r[r.length - 1][0] && r[0][1] === r[r.length - 1][1]);
    return closed.length ? {
        type: "MultiPolygon",
        coordinates: closed.map((r)=>[
                r
            ])
    } : {
        type: "MultiLineString",
        coordinates: rings
    };
}
function buildRow(id, source, kind, subkind, name, geometry, tags) {
    const box = (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$geo$2f$util$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["bboxOf"])(geometry);
    const lines = (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$geo$2f$util$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["linesOf"])(geometry);
    const isPoint = geometry.type === "Point";
    const isArea = geometry.type === "Polygon" || geometry.type === "MultiPolygon";
    let lon = (box.minLon + box.maxLon) / 2;
    let lat = (box.minLat + box.maxLat) / 2;
    if (geometry.type === "MultiPolygon") {
        // Центр по крупнейшей части: Фуншал официально включает далёкие Селваженш.
        const weight = (p)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$geo$2f$util$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["ringArea"])(p[0]) * (/selvagens|desertas/.test((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$geo$2f$util$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["islandOf"])(p[0][0][1], p[0][0][0])) ? 0.01 : 1);
        const main = geometry.coordinates.reduce((a, b)=>weight(b) > weight(a) ? b : a);
        const m = (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$geo$2f$util$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["bboxOf"])({
            type: "Polygon",
            coordinates: main
        });
        lon = (m.minLon + m.maxLon) / 2;
        lat = (m.minLat + m.maxLat) / 2;
    }
    if (!isPoint && !isArea) [lon, lat] = lines[0][Math.floor(lines[0].length / 2)];
    return {
        id,
        source,
        kind,
        subkind,
        name,
        island: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$geo$2f$util$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["islandOf"])(lat, lon),
        lon,
        lat,
        ...box,
        elevation: null,
        lengthM: isPoint || isArea ? null : lines.reduce((s, l)=>s + (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$geo$2f$util$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["lineLength"])(l), 0),
        areaM2: isArea ? lines.reduce((s, r)=>s + (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$geo$2f$util$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["ringArea"])(r), 0) : null,
        geometry,
        tags,
        hash: (0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__["createHash"])("md5").update(JSON.stringify([
            kind,
            subkind,
            name,
            geometry,
            tags
        ])).digest("hex"),
        updatedAt: new Date()
    };
}
async function fetchOsm() {
    let last;
    for (const url of OVERPASS){
        try {
            const res = await fetch(url, {
                method: "POST",
                headers: {
                    "content-type": "application/x-www-form-urlencoded",
                    "user-agent": "MadeiraAI-DigitalTwin/1.0"
                },
                body: "data=" + encodeURIComponent(QUERY),
                signal: AbortSignal.timeout(150000),
                cache: "no-store"
            });
            if (!res.ok) throw new Error(`Overpass: HTTP ${res.status}`);
            const json = await res.json();
            if (json.remark || json.elements.length < 3000) throw new Error(`Overpass вернул неполный ответ: ${json.remark ?? json.elements.length}`);
            const rows = [];
            for (const e of json.elements){
                const cls = e.tags && classify(e.tags);
                if (!cls) continue;
                const g = geometryOf(e, cls[0]);
                if (g) rows.push(buildRow(`osm:${e.type}/${e.id}`, "osm-geodata", cls[0], cls[1], e.tags.name ?? null, g, e.tags));
            }
            return {
                rows,
                dataTime: new Date(json.osm3s.timestamp_osm_base)
            };
        } catch (e) {
            last = e;
        }
    }
    throw last;
}
const GEOSERVER = "https://geoservices.madeira.gov.pt/geoserver";
async function fetchAdmin() {
    const get = async (suffix)=>{
        const q = new URLSearchParams({
            service: "WFS",
            version: "2.0.0",
            request: "GetFeature",
            typeNames: `AU_UnidadesAdministrativas_BARAM2020:au_BaseAdministrativaRAM_2020 — AU_AdministrativeUnit_${suffix}`,
            outputFormat: "application/json",
            srsName: "EPSG:4326"
        });
        const res = await fetch(`${GEOSERVER}/AU_UnidadesAdministrativas_BARAM2020/ows?${q}`, {
            signal: AbortSignal.timeout(60000),
            cache: "no-store"
        });
        if (!res.ok) throw new Error(`iRIG GeoServer: HTTP ${res.status}`);
        return await res.json();
    };
    const slim = (g)=>{
        const polys = g.type === "Polygon" ? [
            g.coordinates
        ] : g.type === "MultiPolygon" ? g.coordinates : [];
        const out = polys.map((p)=>[
                (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$geo$2f$util$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["simplify"])(p[0], 0.00006)
            ]).filter((p)=>p[0].length > 3 && (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$geo$2f$util$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["ringArea"])(p[0]) > 400);
        return {
            type: "MultiPolygon",
            coordinates: out
        };
    };
    // GeoServer отдаёт названия в двойной кодировке («SÃ£o»), восстанавливаем исходный UTF-8.
    const fix = (v)=>{
        const t = String(v ?? "");
        return /Ã|Â/.test(t) ? Buffer.from(t, "latin1").toString("utf8") : t;
    };
    const parishes = await get("Fregues");
    // Один приход может состоять из нескольких записей (острова), поэтому группируем по коду.
    const byCode = new Map();
    for (const f of parishes.features){
        const code = String(f.properties.Dicofre);
        const g = slim(f.geometry);
        const cur = byCode.get(code) ?? {
            props: f.properties,
            polys: [],
            area: Number(f.properties.Area_t_ha) || 0
        };
        cur.polys.push(...g.coordinates);
        byCode.set(code, cur);
    }
    const rows = [];
    const muni = new Map();
    for (const [code, v] of byCode){
        const name = fix(v.props.Freguesia);
        const concelho = fix(v.props.Concelho);
        const row = buildRow(`irig:parish/${code}`, "irig-admin", "parish", null, name, {
            type: "MultiPolygon",
            coordinates: v.polys
        }, {
            dicofre: code,
            concelho,
            ilha: fix(v.props.Ilha),
            area_ha: String(v.area)
        });
        row.parish = name;
        row.municipality = concelho;
        if (v.area) row.areaM2 = v.area * 10000;
        rows.push(row);
        const m = muni.get(concelho) ?? {
            polys: [],
            area: 0,
            codes: 0
        };
        m.polys.push(...v.polys);
        m.area += v.area;
        m.codes++;
        muni.set(concelho, m);
    }
    for (const [name, m] of muni){
        const row = buildRow(`irig:municipality/${name}`, "irig-admin", "municipality", null, name, {
            type: "MultiPolygon",
            coordinates: m.polys
        }, {
            freguesias: String(m.codes),
            area_ha: m.area.toFixed(1)
        });
        row.municipality = name;
        if (m.area) row.areaM2 = m.area * 10000;
        rows.push(row);
    }
    if (byCode.size < 40) throw new Error(`iRIG GeoServer вернул только ${byCode.size} приходов`);
    return rows;
}
async function enrich(rows, admin) {
    const parishes = admin.filter((r)=>r.kind === "parish");
    for (const r of rows){
        if (r.kind === "parish" || r.kind === "municipality") continue;
        const p = parishes.find((a)=>r.lon >= a.minLon && r.lon <= a.maxLon && r.lat >= a.minLat && r.lat <= a.maxLat && (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$geo$2f$util$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["inGeometry"])(r.lon, r.lat, a.geometry));
        r.parish = p?.name ?? null;
        r.municipality = p?.municipality ?? null;
    }
    for(let i = 0; i < rows.length; i += 200){
        await Promise.all(rows.slice(i, i + 200).map(async (r)=>{
            if (r.kind === "coastline") return;
            r.elevation = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$geo$2f$dem$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["elevationAt"])(r.lat, r.lon).then((h)=>Math.round(h * 10) / 10, ()=>null);
        }));
    }
}
async function insertRows(rows) {
    for(let i = 0; i < rows.length; i += 400){
        await __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].insert(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"]).values(rows.slice(i, i + 400)).onConflictDoUpdate({
            target: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].id,
            set: Object.fromEntries([
                [
                    "kind",
                    "kind"
                ],
                [
                    "subkind",
                    "subkind"
                ],
                [
                    "name",
                    "name"
                ],
                [
                    "island",
                    "island"
                ],
                [
                    "municipality",
                    "municipality"
                ],
                [
                    "parish",
                    "parish"
                ],
                [
                    "lon",
                    "lon"
                ],
                [
                    "lat",
                    "lat"
                ],
                [
                    "minLon",
                    "min_lon"
                ],
                [
                    "minLat",
                    "min_lat"
                ],
                [
                    "maxLon",
                    "max_lon"
                ],
                [
                    "maxLat",
                    "max_lat"
                ],
                [
                    "elevation",
                    "elevation"
                ],
                [
                    "lengthM",
                    "length_m"
                ],
                [
                    "areaM2",
                    "area_m2"
                ],
                [
                    "geometry",
                    "geometry"
                ],
                [
                    "tags",
                    "tags"
                ],
                [
                    "hash",
                    "hash"
                ],
                [
                    "updatedAt",
                    "updated_at"
                ]
            ].map(([k, c])=>[
                    k,
                    __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["sql"].raw(`excluded."${c}"`)
                ]))
        });
    }
}
async function applyRows(source, rows, dataTime) {
    const old = await __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].select({
        id: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].id,
        hash: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].hash,
        name: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].name,
        kind: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].kind,
        lat: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].lat,
        lon: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].lon
    }).from(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].source, source));
    const before = new Map(old.map((o)=>[
            o.id,
            o
        ]));
    const now = new Set(rows.map((r)=>r.id));
    const added = rows.filter((r)=>!before.has(r.id));
    const modified = rows.filter((r)=>before.has(r.id) && before.get(r.id).hash !== r.hash);
    const removed = old.filter((o)=>!now.has(o.id));
    const admin = source === "irig-admin" ? rows : await __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].select().from(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].source, "irig-admin"));
    const changed = [
        ...added,
        ...modified
    ];
    await enrich(changed, admin);
    await insertRows(changed);
    for(let i = 0; i < removed.length; i += 500)await __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].delete(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["and"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].source, source), (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["inArray"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].id, removed.slice(i, i + 500).map((r)=>r.id))));
    if (old.length && added.length + modified.length + removed.length > 0) {
        const label = (r)=>r.name ?? `${__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$geo$2f$util$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["KIND_LABEL"][r.kind] ?? r.kind}, без названия`;
        const events = [
            ...added.map((r)=>({
                    r,
                    k: "geo-added",
                    t: "Новый объект"
                })),
            ...modified.map((r)=>({
                    r,
                    k: "geo-modified",
                    t: "Объект изменён"
                })),
            ...removed.map((r)=>({
                    r,
                    k: "geo-removed",
                    t: "Объект удалён"
                }))
        ].sort((a, b)=>Number(!!b.r.name) - Number(!!a.r.name)).slice(0, 300).map(({ r, k, t })=>({
                dedupeKey: `${k}:${r.id}:${dataTime.toISOString()}`,
                sourceId: source,
                kind: k,
                title: `${t}: ${label(r)}`,
                detail: `${__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$geo$2f$util$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["KIND_LABEL"][r.kind] ?? r.kind}. Различие между двумя выгрузками базы.`,
                entityId: r.id,
                lat: r.lat,
                lon: r.lon,
                url: r.id.startsWith("osm:") ? `https://www.openstreetmap.org/${r.id.slice(4)}/history` : null,
                occurredAt: dataTime
            }));
        await __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].insert(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["changeEvents"]).values(events).onConflictDoNothing();
    }
    return {
        added: added.length,
        modified: modified.length,
        removed: removed.length,
        total: rows.length
    };
}
const SEED = __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$path__$5b$external$5d$__$28$node$3a$path$2c$__cjs$29$__["default"].join(process.cwd(), "data", "geo-seed.json.gz");
async function loadSeed() {
    if (!(0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$fs__$5b$external$5d$__$28$node$3a$fs$2c$__cjs$29$__["existsSync"])(SEED)) return null;
    const seed = JSON.parse((0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$zlib__$5b$external$5d$__$28$node$3a$zlib$2c$__cjs$29$__["gunzipSync"])(await (0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$fs$2f$promises__$5b$external$5d$__$28$node$3a$fs$2f$promises$2c$__cjs$29$__["readFile"])(SEED)).toString());
    await insertRows(seed.rows.map((r)=>({
            ...r,
            updatedAt: new Date(r.updatedAt)
        })));
    return {
        osmTime: new Date(seed.osmTime),
        adminTime: new Date(seed.adminTime),
        count: seed.rows.length
    };
}
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);}),
"[project]/temp_madeira/src/lib/geo/service.ts [instrumentation] (ecmascript)", ((__turbopack_context__) => {
"use strict";

return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {
__turbopack_context__.s([
    "LAYERS",
    ()=>LAYERS,
    "POINT_RADIUS_KM",
    ()=>POINT_RADIUS_KM,
    "areaStats",
    ()=>areaStats,
    "getFeature",
    ()=>getFeature,
    "inspect",
    ()=>inspect,
    "islandTerritory",
    ()=>islandTerritory,
    "layer",
    ()=>layer,
    "scopeOf",
    ()=>scopeOf,
    "searchFeatures",
    ()=>searchFeatures
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/temp_madeira/node_modules/drizzle-orm/sql/expressions/conditions.js [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$select$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/temp_madeira/node_modules/drizzle-orm/sql/expressions/select.js [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/temp_madeira/node_modules/drizzle-orm/sql/sql.js [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/temp_madeira/src/db/index.ts [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/temp_madeira/src/db/schema.ts [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$connectors$2f$runtime$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/temp_madeira/src/lib/connectors/runtime.ts [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$geo$2f$dem$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/temp_madeira/src/lib/geo/dem.ts [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$geo$2f$util$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/temp_madeira/src/lib/geo/util.ts [instrumentation] (ecmascript)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$connectors$2f$runtime$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__
]);
[__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$connectors$2f$runtime$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
;
;
;
;
;
;
/** Для вершин берём высоту с карты (тег ele), если она указана: модель рельефа сглаживает пики. */ const heightSql = __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["sql"]`coalesce(case when ${__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].kind} = 'peak' and ${__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].tags}->>'ele' ~ '^[0-9]+([.][0-9]+)?$' then (${__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].tags}->>'ele')::float8 end, ${__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].elevation})`;
const summary = {
    id: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].id,
    source: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].source,
    kind: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].kind,
    subkind: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].subkind,
    name: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].name,
    island: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].island,
    municipality: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].municipality,
    parish: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].parish,
    lon: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].lon,
    lat: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].lat,
    elevation: heightSql,
    lengthM: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].lengthM,
    areaM2: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].areaM2
};
async function searchFeatures(f) {
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$connectors$2f$runtime$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["ensureReady"])();
    const where = [
        f.scope
    ];
    if (f.kinds?.length) where.push((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["inArray"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].kind, f.kinds));
    if (f.subkinds?.length) where.push((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["inArray"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].subkind, f.subkinds));
    const q = f.q?.trim().replace(/[%_\\]/g, "");
    if (q) {
        // Поиск без учёта диакритики: «Sao Vicente» находит «São Vicente».
        const from = "áàâãäéêèíìóòôõúùüçñ";
        const to = "aaaaaeeeiioooouuucn";
        const plain = q.toLowerCase().replace(/./g, (c)=>from.includes(c) ? to[from.indexOf(c)] : c);
        where.push((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["or"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["ilike"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].name, `%${q}%`), __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["sql"]`translate(lower(${__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].name}), ${from}, ${to}) like ${"%" + plain + "%"}`));
    }
    const rank = __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["sql"]`case when ${__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].subkind} in ('city', 'town') then 0 else 9 end, case ${__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].kind} when 'municipality' then 0 when 'place' then 1 when 'peak' then 2 when 'parish' then 3 when 'airport' then 4 when 'port' then 4 when 'water' then 5 when 'viewpoint' then 6 else 8 end`;
    const sub = __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["sql"]`case ${__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].subkind} when 'city' then 0 when 'island' then 0 when 'town' then 1 when 'village' then 2 when 'suburb' then 3 else 5 end`;
    return __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].select(summary).from(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["and"])(...where, q ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["isNotNull"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].name) : undefined)).orderBy(q ? __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["sql"]`length(${__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].name}) > ${q.length + 1}` : __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["sql"]`1`, rank, sub, (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$select$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["desc"])(heightSql), (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$select$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["asc"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].name)).limit(Math.min(f.limit ?? 100, 2000));
}
async function getFeature(id) {
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$connectors$2f$runtime$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["ensureReady"])();
    const [row] = await __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].select().from(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].id, id));
    return row ?? null;
}
const layerCache = new Map();
const LAYERS = {
    roads: [
        "road",
        "aerialway"
    ],
    streams: [
        "stream",
        "water"
    ],
    levadas: [
        "levada"
    ],
    admin: [
        "parish"
    ],
    municipalities: [
        "municipality"
    ],
    coast: [
        "coastline"
    ],
    protected: [
        "protected"
    ],
    points: [
        "place",
        "peak",
        "viewpoint",
        "airport",
        "port",
        "lighthouse",
        "hospital",
        "power"
    ]
};
async function layer(name) {
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$connectors$2f$runtime$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["ensureReady"])();
    const hit = layerCache.get(name);
    if (hit?.version === (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$connectors$2f$runtime$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoVersion"])()) return hit.body;
    const version = (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$connectors$2f$runtime$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoVersion"])();
    const rows = await __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].select().from(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["inArray"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].kind, LAYERS[name]));
    const body = JSON.stringify(name === "points" ? rows.map((r)=>({
            i: r.id,
            k: r.kind,
            s: r.subkind,
            n: r.name,
            x: r.lon,
            y: r.lat,
            h: r.elevation,
            e: Number(r.tags.ele) || null
        })) : rows.map((r)=>({
            i: r.id,
            k: r.kind,
            s: r.subkind,
            n: r.name,
            l: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$geo$2f$util$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["linesOf"])(r.geometry).map((l)=>l.map(([x, y])=>[
                        +x.toFixed(5),
                        +y.toFixed(5)
                    ]))
        })));
    layerCache.set(name, {
        version,
        body
    });
    return body;
}
async function nearest(lat, lon, where, radii = [
    0.012,
    0.05,
    0.2
]) {
    for (const r of radii){
        const rows = await __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].select().from(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["and"])(where, (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["lte"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].minLon, lon + r), (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["gte"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].maxLon, lon - r), (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["lte"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].minLat, lat + r), (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["gte"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].maxLat, lat - r)));
        let best;
        for (const f of rows){
            const p = (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$geo$2f$util$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["nearestOnGeometry"])(lat, lon, f.geometry);
            if (!best || p.d < best.distanceM) best = {
                id: f.id,
                name: f.name,
                kind: f.kind,
                subkind: f.subkind,
                distanceM: p.d,
                lat: p.lat,
                lon: p.lon,
                elevation: f.kind === "peak" && parseFloat(f.tags.ele) || f.elevation
            };
        }
        if (best && best.distanceM <= r * 93000) return best;
    }
}
const named = (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["isNotNull"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].name);
const kind = (k)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].kind, k);
/** Официальный класс землепользования COSRAM 2018 в точке. */ async function landCover(lat, lon) {
    let result = null;
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$connectors$2f$runtime$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["reportStatus"])("irig-landcover", async ()=>{
        const d = 0.0005;
        const q = new URLSearchParams({
            SERVICE: "WMS",
            VERSION: "1.1.1",
            REQUEST: "GetFeatureInfo",
            STYLES: "",
            SRS: "EPSG:4326",
            BBOX: `${lon - d},${lat - d},${lon + d},${lat + d}`,
            WIDTH: "101",
            HEIGHT: "101",
            X: "50",
            Y: "50",
            LAYERS: "LC.LandCoverSurfaces",
            QUERY_LAYERS: "LC.LandCoverSurfaces",
            INFO_FORMAT: "application/json",
            FEATURE_COUNT: "1"
        });
        const res = await fetch(`https://geoservices.madeira.gov.pt/geoserver/LC_COSRAM_2018/wms?${q}`, {
            signal: AbortSignal.timeout(7000),
            cache: "no-store"
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = await res.json();
        const p = json.features[0]?.properties;
        if (p) result = {
            label: p.nivel4descricao,
            code: p.n4
        };
        return {};
    });
    return result;
}
const message = (e)=>e instanceof Error ? e.message : String(e);
async function inspect(lat, lon, stations, disabled) {
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$connectors$2f$runtime$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["ensureReady"])();
    const off = "Источник отключён в вашем рабочем пространстве";
    const admin = __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].select().from(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["and"])(kind("parish"), (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["lte"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].minLon, lon), (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["gte"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].maxLon, lon), (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["lte"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].minLat, lat), (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["gte"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].maxLat, lat)));
    const geo = !disabled.has("osm-geodata");
    const near = (w, r)=>geo ? nearest(lat, lon, w, r) : Promise.resolve(undefined);
    const [parishes, dem, cover, settlement, peak, road, stream, levada, coastline, viewpoint] = await Promise.all([
        disabled.has("irig-admin") ? Promise.resolve([]) : admin,
        disabled.has("terrain") ? Promise.resolve({
            error: off
        }) : Promise.all([
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$geo$2f$dem$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["elevationAt"])(lat, lon),
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$geo$2f$dem$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["slopeAt"])(lat, lon)
        ]).then(([h, s])=>({
                h,
                ...s
            }), (e)=>({
                error: message(e)
            })),
        disabled.has("irig-landcover") ? Promise.resolve({
            error: off
        }) : landCover(lat, lon).then((v)=>({
                v
            }), (e)=>({
                error: message(e)
            })),
        near((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["and"])(kind("place"), named, (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["inArray"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].subkind, [
            "city",
            "town",
            "village",
            "hamlet",
            "suburb"
        ]))),
        near((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["and"])(kind("peak"), named)),
        near(kind("road")),
        near((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["and"])(kind("stream"), named)),
        near(kind("levada")),
        near(kind("coastline"), [
            0.03,
            0.2
        ]),
        near((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["and"])(kind("viewpoint"), named))
    ]);
    const parish = parishes.find((p)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$geo$2f$util$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["inGeometry"])(lon, lat, p.geometry));
    const station = stations?.map((s)=>({
            s,
            d: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$geo$2f$util$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["haversine"])(lat, lon, s.lat, s.lon)
        })).sort((a, b)=>a.d - b.d)[0];
    const h = "h" in dem ? dem.h : null;
    return {
        lat,
        lon,
        onLand: parish ? true : (h ?? 0) > 0.5,
        elevation: h,
        elevationError: "error" in dem ? dem.error : null,
        slopeDeg: "h" in dem ? dem.slopeDeg : null,
        aspect: "h" in dem ? dem.aspect : null,
        island: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$geo$2f$util$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["islandOf"])(lat, lon),
        municipality: parish?.municipality ?? null,
        parish: parish?.name ?? null,
        landCover: "v" in cover ? cover.v : null,
        landCoverError: "error" in cover ? cover.error : null,
        nearest: {
            settlement,
            peak,
            road,
            stream,
            levada,
            coastline,
            viewpoint,
            station: station && {
                id: `ipma:station/${station.s.id}`,
                name: station.s.name,
                kind: "station",
                subkind: null,
                distanceM: station.d,
                lat: station.s.lat,
                lon: station.s.lon,
                elevation: null
            }
        }
    };
}
const POINT_RADIUS_KM = 3;
async function scopeOf(t) {
    if (t.kind === "archipelago") return {
        where: undefined,
        label: "Весь архипелаг",
        admin: kind("parish")
    };
    if (t.kind === "island") return {
        where: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].island, t.id),
        label: `Остров ${t.name}`,
        admin: kind("parish")
    };
    if (t.kind === "municipality") return {
        where: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].municipality, t.name),
        label: `Муниципалитет ${t.name}`,
        admin: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["and"])(kind("municipality"), (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].name, t.name))
    };
    if (t.kind === "parish") {
        const [p] = await __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].select(summary).from(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].id, t.id));
        const same = (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["and"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].parish, p?.name ?? t.name), p?.municipality ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].municipality, p.municipality) : undefined);
        return {
            where: same,
            label: `Приход ${t.name}`,
            admin: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].id, t.id)
        };
    }
    const dLat = POINT_RADIUS_KM / 111.32;
    const dLon = dLat / Math.cos(t.lat * Math.PI / 180);
    return {
        where: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["sql"]`power((${__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].lat} - ${t.lat}::float8) / ${dLat}::float8, 2) + power((${__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].lon} - ${t.lon}::float8) / ${dLon}::float8, 2) <= 1`,
        label: `${POINT_RADIUS_KM} км вокруг: ${t.name}`,
        admin: undefined
    };
}
function circle(lat, lon, km) {
    const dLat = km / 111.32;
    const dLon = dLat / Math.cos(lat * Math.PI / 180);
    const ring = Array.from({
        length: 49
    }, (_, i)=>[
            lon + dLon * Math.cos(i * Math.PI / 24),
            lat + dLat * Math.sin(i * Math.PI / 24)
        ]);
    return [
        ring
    ];
}
const statsCache = new Map();
async function areaStats(t, disabled) {
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$connectors$2f$runtime$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["ensureReady"])();
    const key = [
        t.kind,
        t.id,
        t.lat.toFixed(4),
        t.lon.toFixed(4),
        disabled.has("terrain"),
        disabled.has("osm-geodata")
    ].join("|");
    const hit = statsCache.get(key);
    if (hit?.version === (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$connectors$2f$runtime$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoVersion"])()) return hit.job;
    const job = computeStats(t, disabled);
    statsCache.set(key, {
        version: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$connectors$2f$runtime$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoVersion"])(),
        job
    });
    if (statsCache.size > 200) statsCache.delete(statsCache.keys().next().value);
    // Неполный результат не кэшируем, чтобы после восстановления источника он пересчитался.
    job.then((s)=>s.reliefError && statsCache.delete(key), ()=>statsCache.delete(key));
    return job;
}
async function computeStats(t, disabled) {
    const scope = await scopeOf(t);
    const geo = !disabled.has("osm-geodata");
    const notAdmin = __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["sql"]`${__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].kind} not in ('parish','municipality','coastline','channel')`;
    const [counts, peaks, areas] = await Promise.all([
        geo ? __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].select({
            kind: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].kind,
            count: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["sql"]`count(*)::int`,
            len: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["sql"]`sum(${__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].lengthM})`
        }).from(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["and"])(scope.where, notAdmin)).groupBy(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].kind).orderBy((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$select$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["desc"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["sql"]`count(*)`)) : [],
        geo ? __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].select({
            id: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].id,
            name: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].name,
            lat: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].lat,
            lon: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].lon,
            elevation: heightSql
        }).from(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["and"])(scope.where, kind("peak"), named)).orderBy(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["sql"]`${heightSql} desc nulls last`).limit(8) : [],
        scope.admin ? __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].select({
            geometry: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].geometry,
            areaM2: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].areaM2
        }).from(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"]).where(scope.admin) : []
    ]);
    let polys = scope.admin ? areas.flatMap((a)=>a.geometry.type === "MultiPolygon" ? a.geometry.coordinates : []) : [
        circle(t.lat, t.lon, POINT_RADIUS_KM)
    ];
    let areaKm2 = areas.length ? areas.reduce((s, a)=>s + (a.areaM2 ?? 0), 0) / 1e6 : null;
    if (t.kind === "island") {
        // Дезерташ и Селваженш входят в приходы других островов, поэтому отбираем части по положению.
        polys = polys.filter((p)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$geo$2f$util$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["islandOf"])(p[0][0][1], p[0][0][0]) === t.id);
        areaKm2 = polys.reduce((s, p)=>s + (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$geo$2f$util$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["ringArea"])(p[0]), 0) / 1e6;
    }
    let relief = null;
    let reliefError = null;
    if (disabled.has("terrain")) reliefError = "Источник рельефа отключён";
    else try {
        relief = polys.length ? await (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$geo$2f$dem$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["reliefStats"])(polys) : null;
        if (!relief) reliefError = "Внутри территории нет данных суши";
    } catch (e) {
        reliefError = message(e);
    }
    return {
        scope: scope.label,
        areaKm2,
        relief,
        reliefError,
        counts: counts.map((c)=>({
                kind: c.kind,
                count: c.count,
                lengthKm: c.len != null && [
                    "road",
                    "stream",
                    "levada",
                    "aerialway"
                ].includes(c.kind) ? c.len / 1000 : null
            })),
        peaks: peaks.map((p)=>({
                id: p.id,
                name: p.name,
                lat: p.lat,
                lon: p.lon,
                elevation: p.elevation ?? 0
            }))
    };
}
function islandTerritory(id) {
    return {
        kind: "island",
        id,
        ...__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$geo$2f$util$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["ISLANDS"][id]
    };
}
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);}),
"[project]/temp_madeira/src/lib/geo/util.ts [instrumentation] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "ARCHIPELAGO",
    ()=>ARCHIPELAGO,
    "DIR_FULL",
    ()=>DIR_FULL,
    "ISLANDS",
    ()=>ISLANDS,
    "KIND_LABEL",
    ()=>KIND_LABEL,
    "SUBKIND_LABEL",
    ()=>SUBKIND_LABEL,
    "WIND_FROM",
    ()=>WIND_FROM,
    "bboxOf",
    ()=>bboxOf,
    "compass",
    ()=>compass,
    "haversine",
    ()=>haversine,
    "inGeometry",
    ()=>inGeometry,
    "islandOf",
    ()=>islandOf,
    "lineLength",
    ()=>lineLength,
    "linesOf",
    ()=>linesOf,
    "nearestOnGeometry",
    ()=>nearestOnGeometry,
    "ringArea",
    ()=>ringArea,
    "simplify",
    ()=>simplify
]);
const R = 6371008.8;
const rad = Math.PI / 180;
const ISLANDS = {
    madeira: {
        name: "Мадейра",
        lat: 32.751,
        lon: -16.982
    },
    "porto-santo": {
        name: "Порту-Санту",
        lat: 33.068,
        lon: -16.341
    },
    desertas: {
        name: "Дезерташ",
        lat: 32.511,
        lon: -16.506
    },
    selvagens: {
        name: "Селваженш",
        lat: 30.143,
        lon: -15.866
    }
};
const ARCHIPELAGO = {
    kind: "archipelago",
    id: "archipelago",
    name: "Архипелаг Мадейра",
    lat: 32.75,
    lon: -16.85
};
function haversine(lat1, lon1, lat2, lon2) {
    const a = Math.sin((lat2 - lat1) * rad / 2) ** 2 + Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin((lon2 - lon1) * rad / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(a));
}
function islandOf(lat, lon) {
    if (lat < 31) return "selvagens";
    if (lat > 32.95 && lon > -16.6) return "porto-santo";
    if (lat < 32.62 && lon > -16.62) return "desertas";
    return "madeira";
}
/** Дистанция от точки до отрезка в метрах и ближайшая точка (локальная плоская проекция). */ function toSegment(lat, lon, a, b) {
    const kx = Math.cos(lat * rad) * R * rad;
    const ky = R * rad;
    const ax = (a[0] - lon) * kx;
    const ay = (a[1] - lat) * ky;
    const dx = (b[0] - a[0]) * kx;
    const dy = (b[1] - a[1]) * ky;
    const len = dx * dx + dy * dy;
    const t = len ? Math.max(0, Math.min(1, -(ax * dx + ay * dy) / len)) : 0;
    const x = ax + t * dx;
    const y = ay + t * dy;
    return {
        d: Math.hypot(x, y),
        lon: lon + x / kx,
        lat: lat + y / ky
    };
}
function linesOf(g) {
    switch(g.type){
        case "LineString":
            return [
                g.coordinates
            ];
        case "MultiLineString":
        case "Polygon":
            return g.coordinates;
        case "MultiPolygon":
            return g.coordinates.flat();
        case "Point":
            return [
                [
                    g.coordinates
                ]
            ];
        default:
            return [];
    }
}
function nearestOnGeometry(lat, lon, g) {
    let best = {
        d: Infinity,
        lat,
        lon
    };
    for (const line of linesOf(g)){
        if (line.length === 1) {
            const d = haversine(lat, lon, line[0][1], line[0][0]);
            if (d < best.d) best = {
                d,
                lon: line[0][0],
                lat: line[0][1]
            };
        }
        for(let i = 1; i < line.length; i++){
            const s = toSegment(lat, lon, line[i - 1], line[i]);
            if (s.d < best.d) best = s;
        }
    }
    return best;
}
function inRing(lon, lat, ring) {
    let inside = false;
    for(let i = 0, j = ring.length - 1; i < ring.length; j = i++){
        const [xi, yi] = ring[i];
        const [xj, yj] = ring[j];
        if (yi > lat !== yj > lat && lon < (xj - xi) * (lat - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
}
function inGeometry(lon, lat, g) {
    const polys = g.type === "Polygon" ? [
        g.coordinates
    ] : g.type === "MultiPolygon" ? g.coordinates : [];
    return polys.some((p)=>inRing(lon, lat, p[0]) && !p.slice(1).some((h)=>inRing(lon, lat, h)));
}
function lineLength(line) {
    let s = 0;
    for(let i = 1; i < line.length; i++)s += haversine(line[i - 1][1], line[i - 1][0], line[i][1], line[i][0]);
    return s;
}
function ringArea(ring) {
    let s = 0;
    const k = Math.cos((ring[0]?.[1] ?? 0) * rad);
    for(let i = 0, j = ring.length - 1; i < ring.length; j = i++){
        s += ring[j][0] * k * ring[i][1] - ring[i][0] * k * ring[j][1];
    }
    return Math.abs(s / 2) * (R * rad) ** 2;
}
function simplify(line, tol = 0.00003) {
    if (line.length < 3) return line;
    const keep = new Uint8Array(line.length);
    keep[0] = keep[line.length - 1] = 1;
    const stack = [
        [
            0,
            line.length - 1
        ]
    ];
    while(stack.length){
        const [a, b] = stack.pop();
        let max = 0;
        let at = -1;
        const [ax, ay] = line[a];
        const dx = line[b][0] - ax;
        const dy = line[b][1] - ay;
        const len = Math.hypot(dx, dy);
        for(let i = a + 1; i < b; i++){
            const px = line[i][0] - ax;
            const py = line[i][1] - ay;
            const d = len ? Math.abs(px * dy - py * dx) / len : Math.hypot(px, py);
            if (d > max) {
                max = d;
                at = i;
            }
        }
        if (max > tol && at > 0) {
            keep[at] = 1;
            stack.push([
                a,
                at
            ], [
                at,
                b
            ]);
        }
    }
    return line.filter((_, i)=>keep[i]).map(([x, y])=>[
            +x.toFixed(6),
            +y.toFixed(6)
        ]);
}
function bboxOf(g) {
    let [a, b, c, d] = [
        Infinity,
        Infinity,
        -Infinity,
        -Infinity
    ];
    for (const l of linesOf(g))for (const [x, y] of l){
        a = Math.min(a, x);
        b = Math.min(b, y);
        c = Math.max(c, x);
        d = Math.max(d, y);
    }
    return {
        minLon: a,
        minLat: b,
        maxLon: c,
        maxLat: d
    };
}
const COMPASS = [
    "С",
    "СВ",
    "В",
    "ЮВ",
    "Ю",
    "ЮЗ",
    "З",
    "СЗ"
];
const compass = (deg)=>COMPASS[Math.round((deg % 360 + 360) % 360 / 45) % 8];
const DIR_FULL = {
    С: "север",
    СВ: "северо-восток",
    В: "восток",
    ЮВ: "юго-восток",
    Ю: "юг",
    ЮЗ: "юго-запад",
    З: "запад",
    СЗ: "северо-запад"
};
const WIND_FROM = {
    С: "северный",
    СВ: "северо-восточный",
    В: "восточный",
    ЮВ: "юго-восточный",
    Ю: "южный",
    ЮЗ: "юго-западный",
    З: "западный",
    СЗ: "северо-западный"
};
const KIND_LABEL = {
    place: "Населённые места",
    peak: "Вершины",
    road: "Дороги",
    stream: "Ручьи и реки",
    levada: "Левады",
    channel: "Прочие каналы",
    water: "Водоёмы",
    beach: "Пляжи",
    viewpoint: "Смотровые точки",
    protected: "Охраняемые территории",
    airport: "Аэропорты и вертодромы",
    port: "Порты и марины",
    lighthouse: "Маяки",
    hospital: "Больницы",
    power: "Электростанции",
    aerialway: "Канатные дороги",
    coastline: "Береговая линия",
    station: "Метеостанции IPMA",
    parish: "Приходы",
    municipality: "Муниципалитеты"
};
const SUBKIND_LABEL = {
    city: "город",
    town: "городок",
    village: "посёлок",
    hamlet: "деревня",
    suburb: "район",
    neighbourhood: "квартал",
    locality: "урочище",
    island: "остров",
    islet: "островок",
    trunk: "скоростная дорога",
    primary: "дорога первой категории",
    secondary: "дорога второй категории",
    tertiary: "местная дорога",
    aerodrome: "аэропорт",
    helipad: "вертодром",
    ferry_terminal: "паромный терминал",
    marina: "марина",
    harbour: "гавань"
};
}),
"[project]/temp_madeira/src/lib/knowledge/graph.ts [instrumentation] (ecmascript)", ((__turbopack_context__) => {
"use strict";

return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {
__turbopack_context__.s([
    "addEdges",
    ()=>addEdges,
    "addFacts",
    ()=>addFacts,
    "changesSince",
    ()=>changesSince,
    "discoveriesSince",
    ()=>discoveriesSince,
    "graphStats",
    ()=>graphStats,
    "hashOf",
    ()=>hashOf,
    "lastBriefed",
    ()=>lastBriefed,
    "markBriefed",
    ()=>markBriefed,
    "neighborhood",
    ()=>neighborhood,
    "searchFacts",
    ()=>searchFacts,
    "upsertNodes",
    ()=>upsertNodes
]);
var __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/node:crypto [external] (node:crypto, cjs)");
var __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/temp_madeira/node_modules/drizzle-orm/sql/expressions/conditions.js [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$functions$2f$aggregate$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/temp_madeira/node_modules/drizzle-orm/sql/functions/aggregate.js [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$select$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/temp_madeira/node_modules/drizzle-orm/sql/expressions/select.js [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/temp_madeira/node_modules/drizzle-orm/sql/sql.js [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/temp_madeira/src/db/index.ts [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/temp_madeira/src/db/schema.ts [instrumentation] (ecmascript)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__
]);
[__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
;
;
;
;
const hashOf = (...parts)=>(0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__["createHash"])("sha256").update(parts.join("\u241f")).digest("hex").slice(0, 40);
const chunks = (list, n)=>Array.from({
        length: Math.ceil(list.length / n)
    }, (_, i)=>list.slice(i * n, i * n + n));
async function upsertNodes(list) {
    const unique = [
        ...new Map(list.map((n)=>[
                n.id,
                n
            ])).values()
    ];
    for (const part of chunks(unique, 300))await __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].insert(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["knowledgeNodes"]).values(part.map((n)=>({
            id: n.id,
            kind: n.kind,
            label: n.label.slice(0, 200),
            props: n.props ?? {},
            updatedAt: new Date()
        }))).onConflictDoUpdate({
        target: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["knowledgeNodes"].id,
        set: {
            label: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["sql"]`excluded.label`,
            props: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["sql"]`excluded.props`,
            updatedAt: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["sql"]`excluded.updated_at`
        }
    });
}
async function addFacts(list) {
    const subjects = [
        ...new Set(list.map((f)=>f.subjectId))
    ];
    const known = new Set();
    for (const part of chunks(subjects, 300))(await __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].selectDistinct({
        s: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["knowledgeFacts"].subjectId
    }).from(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["knowledgeFacts"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["inArray"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["knowledgeFacts"].subjectId, part))).forEach((r)=>known.add(r.s));
    const rows = list.map((f)=>({
            ...f,
            hash: hashOf(f.subjectId, f.lang, f.text),
            status: known.has(f.subjectId) ? "changed" : "baseline"
        }));
    let added = 0;
    const fresh = [];
    for (const part of chunks(rows, 200)){
        const ins = await __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].insert(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["knowledgeFacts"]).values(part.map((r)=>({
                hash: r.hash,
                subjectId: r.subjectId,
                text: r.text.slice(0, 1000),
                lang: r.lang,
                sourceId: r.sourceId,
                sourceName: r.sourceName,
                sourceUrl: r.sourceUrl,
                observedAt: r.observedAt,
                runId: r.runId ?? null,
                status: r.status
            }))).onConflictDoNothing({
            target: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["knowledgeFacts"].hash
        }).returning({
            hash: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["knowledgeFacts"].hash
        });
        const got = new Set(ins.map((i)=>i.hash));
        added += ins.length;
        fresh.push(...part.filter((r)=>got.has(r.hash)));
    }
    return {
        added,
        fresh
    };
}
async function addEdges(list) {
    for (const part of chunks(list, 300))await __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].insert(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["knowledgeEdges"]).values(part.map((e)=>({
            ...e,
            discoveredAt: new Date()
        }))).onConflictDoNothing();
}
async function discoveriesSince(since, limit = 8) {
    const where = (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["gte"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["knowledgeFacts"].discoveredAt, since);
    const rows = await __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].select().from(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["knowledgeFacts"]).where(where).orderBy(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["sql"]`case when ${__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["knowledgeFacts"].status} = 'baseline' then 1 else 0 end`, (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$select$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["desc"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["knowledgeFacts"].discoveredAt), (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$select$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["desc"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["knowledgeFacts"].id)).limit(limit);
    const [{ n }] = await __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].select({
        n: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$functions$2f$aggregate$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["count"])()
    }).from(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["knowledgeFacts"]).where(where);
    return {
        rows,
        total: Number(n)
    };
}
async function changesSince(since, limit = 2) {
    return __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].select().from(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["changeEvents"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["and"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["gte"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["changeEvents"].detectedAt, since), (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["inArray"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["changeEvents"].kind, [
        "earthquake",
        "warning",
        "weather-shift",
        "geo-added",
        "geo-modified",
        "geo-removed"
    ]))).orderBy((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$select$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["desc"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["changeEvents"].detectedAt)).limit(limit);
}
async function lastBriefed(workspace) {
    const [row] = await __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].select({
        t: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["workspacePrefs"].lastBriefedAt
    }).from(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["workspacePrefs"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["workspacePrefs"].workspaceId, workspace));
    return row?.t ?? null;
}
async function markBriefed(workspace) {
    const now = new Date();
    await __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].insert(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["workspacePrefs"]).values({
        workspaceId: workspace,
        disabledSources: [],
        lastBriefedAt: now
    }).onConflictDoUpdate({
        target: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["workspacePrefs"].workspaceId,
        set: {
            lastBriefedAt: now
        }
    });
}
async function searchFacts(q, limit = 40) {
    const term = q.trim().replace(/[%_\\]/g, "").slice(0, 80);
    return __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].select().from(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["knowledgeFacts"]).where(term ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["ilike"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["knowledgeFacts"].text, `%${term}%`) : undefined).orderBy((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$select$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["desc"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["knowledgeFacts"].discoveredAt), (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$select$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["desc"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["knowledgeFacts"].id)).limit(limit);
}
async function neighborhood(nodeId) {
    const edges = await __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].select().from(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["knowledgeEdges"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["or"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["knowledgeEdges"].fromId, nodeId), (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["knowledgeEdges"].toId, nodeId))).limit(200);
    const ids = [
        ...new Set([
            nodeId,
            ...edges.flatMap((e)=>[
                    e.fromId,
                    e.toId
                ])
        ])
    ];
    const nodes = await __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].select().from(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["knowledgeNodes"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["inArray"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["knowledgeNodes"].id, ids));
    const facts = await __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].select().from(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["knowledgeFacts"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["knowledgeFacts"].subjectId, nodeId)).orderBy((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$select$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["desc"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["knowledgeFacts"].discoveredAt)).limit(40);
    return {
        nodes,
        edges,
        facts
    };
}
async function graphStats() {
    const [n] = await __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].select({
        n: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$functions$2f$aggregate$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["count"])()
    }).from(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["knowledgeNodes"]);
    const [e] = await __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].select({
        n: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$functions$2f$aggregate$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["count"])()
    }).from(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["knowledgeEdges"]);
    const [f] = await __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].select({
        n: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$functions$2f$aggregate$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["count"])()
    }).from(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["knowledgeFacts"]);
    const byStatus = await __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].select({
        status: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["knowledgeFacts"].status,
        n: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$functions$2f$aggregate$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["count"])()
    }).from(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["knowledgeFacts"]).groupBy(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["knowledgeFacts"].status);
    return {
        nodes: Number(n.n),
        edges: Number(e.n),
        facts: Number(f.n),
        byStatus: Object.fromEntries(byStatus.map((r)=>[
                r.status,
                Number(r.n)
            ]))
    };
}
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);}),
"[project]/temp_madeira/src/lib/research/log.ts [instrumentation] (ecmascript)", ((__turbopack_context__) => {
"use strict";

return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {
__turbopack_context__.s([
    "log",
    ()=>log
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/temp_madeira/src/db/index.ts [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/temp_madeira/src/db/schema.ts [instrumentation] (ecmascript)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__
]);
[__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
;
;
async function log(level, area, message, data) {
    await __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].insert(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["researchLog"]).values({
        level,
        area,
        message: message.slice(0, 500),
        data: data ?? null
    }).catch((e)=>console.error("[research] журнал", e));
}
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);}),
"[project]/temp_madeira/src/lib/research/sources.ts [instrumentation] (ecmascript)", ((__turbopack_context__) => {
"use strict";

return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {
__turbopack_context__.s([
    "WIKI_TOPICS",
    ()=>WIKI_TOPICS,
    "buildGeoGraph",
    ()=>buildGeoGraph,
    "splitSentences",
    ()=>splitSentences,
    "sweepWikidata",
    ()=>sweepWikidata,
    "sweepWikipedia",
    ()=>sweepWikipedia
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$functions$2f$aggregate$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/temp_madeira/node_modules/drizzle-orm/sql/functions/aggregate.js [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/temp_madeira/node_modules/drizzle-orm/sql/expressions/conditions.js [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/temp_madeira/src/db/index.ts [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/temp_madeira/src/db/schema.ts [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$connectors$2f$runtime$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/temp_madeira/src/lib/connectors/runtime.ts [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$knowledge$2f$graph$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/temp_madeira/src/lib/knowledge/graph.ts [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$geo$2f$util$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/temp_madeira/src/lib/geo/util.ts [instrumentation] (ecmascript)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$connectors$2f$runtime$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$knowledge$2f$graph$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__
]);
[__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$connectors$2f$runtime$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$knowledge$2f$graph$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
;
;
;
;
;
;
const UA = {
    "user-agent": "MadeiraAI-DigitalTwin/1.0 (research; open data)"
};
const sleep = (ms)=>new Promise((r)=>setTimeout(r, ms));
const WIKI_TOPICS = [
    ...[
        "Madeira",
        "Ilha da Madeira",
        "Funchal",
        "Porto Santo",
        "Ilhas Desertas",
        "Ilhas Selvagens",
        "Pico Ruivo",
        "Laurissilva da Madeira",
        "Levada",
        "Vinho da Madeira",
        "Cabo Girão",
        "Aeroporto da Madeira",
        "Pico do Arieiro",
        "Porto Moniz",
        "Câmara de Lobos",
        "Ponta de São Lourenço",
        "Santana (Madeira)",
        "Ribeira Brava",
        "Calheta (Madeira)",
        "Machico",
        "Seixal (Madeira)",
        "Ponta do Pargo"
    ].map((title)=>({
            lang: "pt",
            title
        })),
    ...[
        "Madeira",
        "Porto Santo Island",
        "Desertas Islands",
        "Selvagens Islands",
        "Pico Ruivo",
        "Laurisilva of Madeira",
        "Levada",
        "Madeira wine",
        "Cabo Girão",
        "Madeira International Airport",
        "Funchal",
        "Pico do Arieiro"
    ].map((title)=>({
            lang: "en",
            title
        })),
    ...[
        "Мадейра",
        "Фуншал",
        "Порту-Санту",
        "Дезерташ",
        "Селваженш"
    ].map((title)=>({
            lang: "ru",
            title
        }))
];
/** Предложение годится как утверждение, только если говорит о Мадейре или её островах. */ const RELEVANT = /madeira|mader|funchal|porto santo|porto-santo|desertas|selvagens|ilha|island|levada|laurissilva|laurisilva|лаурис|левад|фуншал|порту|дезерт|селваж|остров/i;
function splitSentences(text) {
    return text.replace(/\s+/g, " ").split(/(?<=[.!?])\s+(?=\p{Lu})/u).map((s)=>s.trim()).filter((s)=>s.length >= 45 && s.length <= 300 && !/[=|{}]/.test(s) && /\p{L}{3,}/u.test(s) && (s.match(/\(/g) ?? []).length === (s.match(/\)/g) ?? []).length);
}
async function fetchPage(lang, title, signal) {
    const q = new URLSearchParams({
        action: "query",
        format: "json",
        formatversion: "2",
        redirects: "1",
        prop: "extracts|info|revisions",
        explaintext: "1",
        exlimit: "1",
        inprop: "url",
        rvprop: "ids|timestamp",
        rvlimit: "1",
        titles: title
    });
    // Википедия ограничивает частоту запросов: при 429 и 5xx ждём дольше и повторяем, а не теряем статью.
    let res = null;
    for(let attempt = 0; attempt < 4; attempt++){
        res = await fetch(`https://${lang}.wikipedia.org/w/api.php?${q}`, {
            headers: UA,
            signal: AbortSignal.any([
                signal,
                AbortSignal.timeout(20000)
            ]),
            cache: "no-store"
        });
        if (res.status !== 429 && res.status < 500) break;
        await sleep(3000 * 2 ** attempt);
    }
    if (!res?.ok) throw new Error(`Википедия (${lang}): HTTP ${res?.status}`);
    const json = await res.json();
    const p = json.query?.pages?.[0];
    if (!p || p.missing || !p.extract || !p.revisions?.[0]) return null;
    return {
        title: p.title,
        extract: p.extract,
        url: p.fullurl ?? `https://${lang}.wikipedia.org/wiki/${encodeURIComponent(p.title)}`,
        revid: p.revisions[0].revid,
        revisedAt: new Date(p.revisions[0].timestamp)
    };
}
async function sweepWikipedia(runId, signal, log) {
    const seeded = (await __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].select({
        n: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$functions$2f$aggregate$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["count"])()
    }).from(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["knowledgeDocs"]))[0].n > 0;
    const totals = {
        topics: 0,
        facts: 0,
        revised: 0,
        unchanged: 0,
        failed: 0
    };
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$connectors$2f$runtime$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["reportStatus"])("wikipedia", async ()=>{
        for (const t of WIKI_TOPICS){
            if (signal.aborted) throw new DOMException("Остановлено", "AbortError");
            const docId = `${t.lang}:${t.title}`;
            try {
                const page = await fetchPage(t.lang, t.title, signal);
                totals.topics++;
                if (!page) {
                    await log("warn", "wikipedia", `Статьи нет: ${docId}`);
                } else {
                    const [doc] = await __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].select().from(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["knowledgeDocs"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["knowledgeDocs"].id, docId));
                    if (doc?.revid === page.revid) {
                        totals.unchanged++;
                        await __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].update(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["knowledgeDocs"]).set({
                            checkedAt: new Date()
                        }).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["knowledgeDocs"].id, docId));
                    } else {
                        const sentences = splitSentences(page.extract).filter((s)=>RELEVANT.test(s)).slice(0, 60);
                        const facts = sentences.map((text)=>({
                                subjectId: `wiki:${docId}`,
                                text,
                                lang: t.lang,
                                sourceId: "wikipedia",
                                sourceName: `Википедия (${t.lang}): ${page.title}`,
                                sourceUrl: page.url,
                                observedAt: page.revisedAt,
                                runId
                            }));
                        const { added } = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$knowledge$2f$graph$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["addFacts"])(facts);
                        totals.facts += added;
                        if (doc) totals.revised++;
                        await __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].insert(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["knowledgeDocs"]).values({
                            id: docId,
                            title: page.title,
                            lang: t.lang,
                            revid: page.revid,
                            revisedAt: page.revisedAt,
                            url: page.url,
                            checkedAt: new Date(),
                            sentences: sentences.length
                        }).onConflictDoUpdate({
                            target: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["knowledgeDocs"].id,
                            set: {
                                revid: page.revid,
                                revisedAt: page.revisedAt,
                                url: page.url,
                                checkedAt: new Date(),
                                sentences: sentences.length
                            }
                        });
                        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$knowledge$2f$graph$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["upsertNodes"])([
                            {
                                id: `wiki:${docId}`,
                                kind: "article",
                                label: page.title,
                                props: {
                                    lang: t.lang,
                                    url: page.url
                                }
                            }
                        ]);
                        if (added) await log("ok", "wikipedia", `${page.title} (${t.lang}): ${added} ${doc ? "изменённых" : "новых"} утверждений`, {
                            revid: page.revid,
                            seeded
                        });
                    }
                }
            } catch (e) {
                if (signal.aborted) throw e;
                totals.failed++;
                await log("warn", "wikipedia", `${docId}: ${e instanceof Error ? e.message : String(e)}`);
            }
            await sleep(600);
        }
        return {
            records: totals.facts
        };
    });
    return totals;
}
/** Связи и цифры из Wikidata: всё, что located in Região Autónoma da Madeira (Q26253), с датой правки записи. */ const SPARQL = `SELECT ?item ?itemLabel ?parent ?parentLabel ?pop ?popYear ?mod WHERE {
  ?item wdt:P131+ wd:Q26253 .
  OPTIONAL { ?item wdt:P131 ?parent . ?parent wdt:P131* wd:Q26253 . }
  OPTIONAL { ?item p:P1082 ?ps . ?ps ps:P1082 ?pop . OPTIONAL { ?ps pq:P585 ?d . BIND(YEAR(?d) AS ?popYear) } }
  OPTIONAL { ?item schema:dateModified ?mod . }
  SERVICE wikibase:label { bd:serviceParam wikibase:language "pt,en,ru". }
} LIMIT 500`;
async function sweepWikidata(runId, signal) {
    const url = `https://query.wikidata.org/sparql?format=json&query=${encodeURIComponent(SPARQL)}`;
    const res = await fetch(url, {
        headers: {
            ...UA,
            accept: "application/sparql-results+json"
        },
        signal: AbortSignal.any([
            signal,
            AbortSignal.timeout(45000)
        ]),
        cache: "no-store"
    });
    if (!res.ok) throw new Error(`Wikidata: HTTP ${res.status}`);
    const bindings = (await res.json()).results.bindings;
    if (bindings.length < 5) throw new Error(`Wikidata вернула ${bindings.length} строк, это слишком мало для проверки`);
    const qid = (v)=>v?.value.split("/").pop();
    const nodes = [];
    const edges = [];
    const facts = [];
    for (const b of bindings){
        const id = qid(b.item);
        const label = b.itemLabel?.value;
        if (!id || !label || label === id) continue;
        const observedAt = b.mod ? new Date(b.mod.value) : new Date();
        const page = `https://www.wikidata.org/wiki/${id}`;
        nodes.push({
            id: `wd:${id}`,
            kind: "place",
            label,
            props: {
                wikidata: id
            }
        });
        const pid = qid(b.parent);
        const plabel = b.parentLabel?.value;
        if (pid && plabel && plabel !== pid) {
            nodes.push({
                id: `wd:${pid}`,
                kind: "place",
                label: plabel,
                props: {
                    wikidata: pid
                }
            });
            edges.push({
                fromId: `wd:${id}`,
                toId: `wd:${pid}`,
                relation: "located_in",
                sourceId: "wikidata",
                sourceUrl: page,
                observedAt
            });
        }
        if (b.pop) {
            const year = b.popYear?.value;
            facts.push({
                subjectId: `wd:${id}`,
                text: `Население: ${label}, ${Number(b.pop.value).toLocaleString("ru-RU")} человек${year ? `, данные за ${year} год` : ""}.`,
                lang: "ru",
                sourceId: "wikidata",
                sourceName: "Wikidata",
                sourceUrl: page,
                observedAt,
                runId
            });
        }
    }
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$knowledge$2f$graph$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["upsertNodes"])(nodes);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$knowledge$2f$graph$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["addEdges"])(edges);
    const { added } = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$knowledge$2f$graph$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["addFacts"])(facts);
    return {
        records: bindings.length,
        facts: added,
        edges: edges.length
    };
}
async function buildGeoGraph(runId) {
    const rows = await __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].select({
        id: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].id,
        kind: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].kind,
        subkind: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].subkind,
        name: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].name,
        island: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].island,
        municipality: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].municipality,
        parish: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].parish,
        elevation: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].elevation,
        tags: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].tags,
        updatedAt: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].updatedAt
    }).from(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["inArray"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["geoFeatures"].kind, [
        "parish",
        "municipality",
        "peak",
        "place"
    ]));
    const nodes = [];
    const edges = [];
    const facts = [];
    const BARAM = new Date("2020-12-31T00:00:00Z");
    const IRIG = "https://irig.madeira.gov.pt/";
    for (const [id, i] of Object.entries(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$geo$2f$util$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["ISLANDS"]))nodes.push({
        id: `island:${id}`,
        kind: "island",
        label: i.name
    });
    const parishes = rows.filter((r)=>r.kind === "parish" && r.name);
    const parishByName = new Map();
    for (const p of parishes)if (!parishByName.has(p.name)) parishByName.set(p.name, `par:${p.id}`);
    const munIsland = new Map();
    for (const p of parishes){
        if (!p.municipality) continue;
        const m = munIsland.get(p.municipality) ?? new Map();
        m.set(p.island, (m.get(p.island) ?? 0) + 1);
        munIsland.set(p.municipality, m);
    }
    for (const [mun, m] of munIsland){
        const island = [
            ...m.entries()
        ].sort((a, b)=>b[1] - a[1])[0][0];
        nodes.push({
            id: `mun:${mun}`,
            kind: "municipality",
            label: mun
        });
        edges.push({
            fromId: `mun:${mun}`,
            toId: `island:${island}`,
            relation: "located_in",
            sourceId: "irig-admin",
            sourceUrl: IRIG,
            observedAt: BARAM
        });
    }
    for (const p of parishes){
        nodes.push({
            id: `par:${p.id}`,
            kind: "parish",
            label: p.name,
            props: {
                municipality: p.municipality ?? ""
            }
        });
        if (p.municipality) edges.push({
            fromId: `par:${p.id}`,
            toId: `mun:${p.municipality}`,
            relation: "located_in",
            sourceId: "irig-admin",
            sourceUrl: IRIG,
            observedAt: BARAM
        });
    }
    const peaks = rows.filter((r)=>r.kind === "peak" && r.name).map((r)=>({
            r,
            h: Number.parseFloat(String(r.tags?.ele ?? "")) || r.elevation || 0
        })).filter((x)=>x.h > 0).sort((a, b)=>b.h - a.h).slice(0, 80);
    for (const { r, h } of peaks){
        const page = r.id.startsWith("osm:") ? `https://www.openstreetmap.org/${r.id.slice(4)}` : IRIG;
        nodes.push({
            id: `peak:${r.id}`,
            kind: "peak",
            label: r.name,
            props: {
                elevation: Math.round(h)
            }
        });
        const parish = r.parish ? parishByName.get(r.parish) : undefined;
        if (parish) edges.push({
            fromId: `peak:${r.id}`,
            toId: parish,
            relation: "located_in",
            sourceId: "osm-geodata",
            sourceUrl: page,
            observedAt: r.updatedAt
        });
        else edges.push({
            fromId: `peak:${r.id}`,
            toId: `island:${r.island}`,
            relation: "located_in",
            sourceId: "osm-geodata",
            sourceUrl: page,
            observedAt: r.updatedAt
        });
        facts.push({
            subjectId: `peak:${r.id}`,
            text: `Вершина ${r.name}: ${Math.round(h)} м. ${r.parish ? `Приход ${r.parish}, муниципалитет ${r.municipality ?? "не указан"}.` : `Остров ${__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$geo$2f$util$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["ISLANDS"][r.island]?.name ?? r.island}.`}`,
            lang: "ru",
            sourceId: "osm-geodata",
            sourceName: "OpenStreetMap (геобаза двойника)",
            sourceUrl: page,
            observedAt: r.updatedAt,
            runId
        });
    }
    const SETTLED = new Set([
        "city",
        "town",
        "village"
    ]);
    for (const r of rows.filter((x)=>x.kind === "place" && x.name && x.subkind && SETTLED.has(x.subkind)).slice(0, 160)){
        nodes.push({
            id: `place:${r.id}`,
            kind: "settlement",
            label: r.name,
            props: {
                subkind: r.subkind
            }
        });
        const parish = r.parish ? parishByName.get(r.parish) : undefined;
        if (parish) edges.push({
            fromId: `place:${r.id}`,
            toId: parish,
            relation: "located_in",
            sourceId: "osm-geodata",
            sourceUrl: "https://www.openstreetmap.org/",
            observedAt: r.updatedAt
        });
        facts.push({
            subjectId: `place:${r.id}`,
            text: `${__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$geo$2f$util$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["SUBKIND_LABEL"][r.subkind] ?? "Населённое место"} ${r.name}${r.parish ? `, приход ${r.parish}` : ""}${r.municipality ? `, муниципалитет ${r.municipality}` : ""}.`,
            lang: "ru",
            sourceId: "osm-geodata",
            sourceName: "OpenStreetMap (геобаза двойника)",
            sourceUrl: "https://www.openstreetmap.org/",
            observedAt: r.updatedAt,
            runId
        });
    }
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$knowledge$2f$graph$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["upsertNodes"])(nodes);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$knowledge$2f$graph$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["addEdges"])(edges);
    const { added } = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$knowledge$2f$graph$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["addFacts"])(facts);
    return {
        nodes: nodes.length,
        edges: edges.length,
        facts: added
    };
}
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);}),
"[project]/temp_madeira/src/lib/research/worker.ts [instrumentation] (ecmascript)", ((__turbopack_context__) => {
"use strict";

return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {
__turbopack_context__.s([
    "autonomyStatus",
    ()=>autonomyStatus,
    "kick",
    ()=>kick,
    "recordQuality",
    ()=>recordQuality,
    "startAutonomy",
    ()=>startAutonomy,
    "startAutonomyNow",
    ()=>startAutonomyNow,
    "stopAutonomy",
    ()=>stopAutonomy,
    "sweepNow",
    ()=>sweepNow
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/temp_madeira/node_modules/drizzle-orm/sql/expressions/conditions.js [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$select$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/temp_madeira/node_modules/drizzle-orm/sql/expressions/select.js [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$functions$2f$aggregate$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/temp_madeira/node_modules/drizzle-orm/sql/functions/aggregate.js [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/temp_madeira/node_modules/drizzle-orm/sql/sql.js [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/temp_madeira/src/db/index.ts [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/temp_madeira/src/db/schema.ts [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$knowledge$2f$graph$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/temp_madeira/src/lib/knowledge/graph.ts [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$connectors$2f$runtime$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/temp_madeira/src/lib/connectors/runtime.ts [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$research$2f$sources$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/temp_madeira/src/lib/research/sources.ts [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$research$2f$log$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/temp_madeira/src/lib/research/log.ts [instrumentation] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$discovery$2f$engine$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/temp_madeira/src/lib/discovery/engine.ts [instrumentation] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$geo$2f$util$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/temp_madeira/src/lib/geo/util.ts [instrumentation] (ecmascript)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$knowledge$2f$graph$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$connectors$2f$runtime$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$research$2f$sources$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$research$2f$log$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__,
    __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$discovery$2f$engine$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__$3c$locals$3e$__
]);
[__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$knowledge$2f$graph$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$connectors$2f$runtime$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$research$2f$sources$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$research$2f$log$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$discovery$2f$engine$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__$3c$locals$3e$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
;
;
;
;
;
;
;
;
;
/**
 * Фоновый цикл исследований. Работает в процессе сервера, пока он включён.
 * Очередь в базе: задачи переживают перезапуск, ошибки повторяются с нарастающей паузой, журнал виден в интерфейсе.
 * Остановка отменяет очередь и прерывает текущую задачу.
 */ const SWEEP = [
    "sweep:wiki",
    "sweep:wikidata",
    "graph:geo",
    "refresh:ipma-observations",
    "refresh:ipma-warnings",
    "refresh:ipma-seismic",
    "refresh:osm-changesets",
    "refresh:openmeteo-marine",
    "selfcheck"
];
const LABEL = {
    discover: "исследование территории",
    "sweep:wiki": "Википедия",
    "sweep:wikidata": "Wikidata",
    "graph:geo": "граф территории",
    selfcheck: "самопроверка"
};
const label = (k)=>LABEL[k] ?? `обновление ${k.replace("refresh:", "")}`;
const area = (k)=>k.startsWith("refresh:") ? k.slice(8) : k.split(":")[1] ?? k;
/** Плановый обход и заказанное человеком исследование территории не ждут друг друга. */ const family = (kind)=>kind === "discover" ? "discover" : "sweep";
const g = globalThis;
const S = g.__madeiraResearch ??= {
    running: []
};
async function state() {
    await __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].insert(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["researchState"]).values({
        id: 1,
        enabled: true,
        intervalMin: 60,
        nextSweepAt: new Date(),
        startedAt: new Date()
    }).onConflictDoNothing();
    const [row] = await __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].select().from(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["researchState"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["researchState"].id, 1));
    return row;
}
async function queued() {
    const [{ n }] = await __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].select({
        n: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$functions$2f$aggregate$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["count"])()
    }).from(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["researchJobs"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["inArray"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["researchJobs"].status, [
        "queued",
        "running"
    ]));
    return Number(n);
}
async function enqueueSweep(intervalMin) {
    // В каждый обход добавляем исследование одного острова: они сменяются по кругу.
    const ids = Object.keys(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$geo$2f$util$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["ISLANDS"]);
    const island = ids[Math.floor(Date.now() / 3600000) % ids.length];
    await __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].insert(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["researchJobs"]).values([
        ...SWEEP.map((kind)=>({
                kind
            })),
        {
            kind: "discover",
            params: {
                territory: {
                    kind: "island",
                    id: island,
                    ...__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$geo$2f$util$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["ISLANDS"][island]
                },
                trigger: "schedule"
            }
        }
    ]);
    await __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].update(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["researchState"]).set({
        nextSweepAt: new Date(Date.now() + intervalMin * 60000),
        lastSweepAt: new Date()
    }).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["researchState"].id, 1));
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$research$2f$log$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["log"])("info", "loop", `Новый обход: ${SWEEP.length} задач в очереди`);
}
function ensureTimer() {
    if (S.timer) return;
    S.timer = setInterval(()=>void tick(), 15000);
    S.timer.unref?.();
    setTimeout(()=>void tick(), 1500).unref?.();
}
async function startAutonomy() {
    // Задачи, которые шли при остановке сервера, возвращаем в очередь.
    await __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].update(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["researchJobs"]).set({
        status: "queued",
        lastError: "прервано перезапуском сервера"
    }).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["researchJobs"].status, "running"));
    const s = await state();
    if (s.enabled) {
        ensureTimer();
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$research$2f$log$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["log"])("info", "loop", "Цикл исследований запущен вместе с сервером");
    }
    return s;
}
async function tick() {
    try {
        const s = await state();
        if (!s.enabled) return;
        const busy = new Set(S.running.map((r)=>family(r.kind)));
        if (busy.has("sweep") && busy.has("discover")) return;
        if (!await queued() && (!s.nextSweepAt || s.nextSweepAt.getTime() <= Date.now())) await enqueueSweep(s.intervalMin);
        const jobs = await __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].select().from(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["researchJobs"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["and"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["researchJobs"].status, "queued"), (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["lt"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["researchJobs"].runAfter, new Date())))// Исследование территории, заказанное человеком, идёт раньше планового обхода.
        .orderBy(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$sql$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["sql"]`case when ${__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["researchJobs"].kind} = 'discover' then 0 else 1 end`, (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$select$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["asc"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["researchJobs"].id)).limit(6);
        // Занимаем свободный поток; второй tick может выбрать ту же задачу, но заявить её сможет только один.
        const job = jobs.find((j)=>!busy.has(family(j.kind)));
        if (job) await runJob(job);
    } catch (e) {
        console.error("[research]", e);
    }
}
async function execute(kind, signal, jobId, params) {
    if (kind === "discover") {
        const p = params ?? {};
        if (!p.territory) throw new Error("В задаче исследования нет территории");
        const r = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$discovery$2f$engine$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__$3c$locals$3e$__["researchTerritory"])({
            territory: {
                ...p.territory,
                kind: p.territory.kind
            },
            trigger: "schedule",
            jobId,
            signal
        });
        return {
            total: r.counts.total,
            confirmed: r.counts.confirmed,
            hypothesis: r.counts.hypothesis,
            gaps: r.gaps.length
        };
    }
    if (kind === "sweep:wiki") return {
        ...await (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$research$2f$sources$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["sweepWikipedia"])(jobId, signal, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$research$2f$log$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["log"])
    };
    if (kind === "sweep:wikidata") return (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$research$2f$sources$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["sweepWikidata"])(jobId, signal);
    if (kind === "graph:geo") return (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$research$2f$sources$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["buildGeoGraph"])(jobId);
    if (kind === "selfcheck") return selfCheck();
    if (kind.startsWith("refresh:")) {
        const id = kind.slice(8);
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$connectors$2f$runtime$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["refresh"])(id);
        return {
            refreshed: id
        };
    }
    throw new Error(`Неизвестная задача ${kind}`);
}
async function runJob(job) {
    const claimed = await __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].update(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["researchJobs"]).set({
        status: "running",
        startedAt: new Date(),
        attempts: job.attempts + 1
    }).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["and"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["researchJobs"].id, job.id), (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["researchJobs"].status, "queued"))).returning({
        id: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["researchJobs"].id
    });
    if (!claimed.length) return;
    const ctl = new AbortController();
    const item = {
        id: job.id,
        kind: job.kind,
        ctl
    };
    S.running.push(item);
    const started = Date.now();
    try {
        const result = await execute(job.kind, ctl.signal, job.id, job.params);
        await __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].update(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["researchJobs"]).set({
            status: "done",
            finishedAt: new Date(),
            result,
            lastError: null
        }).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["researchJobs"].id, job.id));
        const summary = Object.entries(result).filter(([, v])=>typeof v === "number").map(([k, v])=>`${k} ${v}`).join(", ");
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$research$2f$log$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["log"])("ok", area(job.kind), `${label(job.kind)}: ${summary || "готово"} (${Math.round((Date.now() - started) / 1000)} с)`, {
            job: job.id
        });
    } catch (e) {
        const msg = e instanceof Error ? e.message : String(e);
        if (ctl.signal.aborted) {
            await __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].update(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["researchJobs"]).set({
                status: "cancelled",
                finishedAt: new Date(),
                lastError: "остановлено"
            }).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["researchJobs"].id, job.id));
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$research$2f$log$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["log"])("warn", area(job.kind), `Остановлено: ${label(job.kind)}`);
        } else {
            const attempts = job.attempts + 1;
            const retry = attempts < 4;
            const pause = attempts * attempts;
            await __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].update(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["researchJobs"]).set({
                status: retry ? "queued" : "failed",
                runAfter: new Date(Date.now() + pause * 60000),
                lastError: msg.slice(0, 300),
                finishedAt: new Date()
            }).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["researchJobs"].id, job.id));
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$research$2f$log$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["log"])(retry ? "warn" : "error", area(job.kind), `${label(job.kind)}: ${msg}${retry ? `, повтор через ${pause} мин` : ", попытки кончились"}`, {
                job: job.id,
                attempts
            });
        }
    } finally{
        S.running = S.running.filter((r)=>r !== item);
    }
}
/** Проверка качества собственных данных и ответов. Найденные нарушения попадают в журнал. */ async function selfCheck() {
    const [{ facts }] = await __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].select({
        facts: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$functions$2f$aggregate$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["count"])()
    }).from(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["knowledgeFacts"]);
    const [{ bad }] = await __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].select({
        bad: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$functions$2f$aggregate$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["count"])()
    }).from(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["knowledgeFacts"]).where(sqlEmpty());
    const since = new Date(Date.now() - 86400e3);
    const quality = await __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].select({
        data: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["researchLog"].data
    }).from(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["researchLog"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["and"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["researchLog"].level, "quality"), (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["gte"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["researchLog"].at, since)));
    const answers = quality.length;
    const unverified = quality.filter((r)=>Number(r.data?.unverified ?? 0) > 0).length;
    const [{ failed }] = await __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].select({
        failed: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$functions$2f$aggregate$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["count"])()
    }).from(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["researchJobs"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["and"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["researchJobs"].status, "failed"), (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["gte"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["researchJobs"].finishedAt, since)));
    await __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].delete(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["researchLog"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["and"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["lt"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["researchLog"].at, new Date(Date.now() - 14 * 864e5)), (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["ne"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["researchLog"].level, "error")));
    const warnings = [];
    if (Number(bad)) warnings.push(`${bad} утверждений без текста или источника`);
    if (answers && unverified / answers > 0.2) warnings.push(`${unverified} из ${answers} ответов за сутки содержали число, которого нет в фактах`);
    if (Number(failed)) warnings.push(`${failed} задач провалились окончательно`);
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$research$2f$log$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["log"])(warnings.length ? "warn" : "ok", "selfcheck", warnings.length ? warnings.join("; ") : `Проверка пройдена: ${facts} утверждений, у всех есть источник и дата; ответов за сутки ${answers}`, {
        facts: Number(facts),
        bad: Number(bad),
        answers,
        unverified,
        failed: Number(failed)
    });
    return {
        facts: Number(facts),
        bad: Number(bad),
        answers,
        unverified,
        failed: Number(failed)
    };
}
function sqlEmpty() {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["or"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["knowledgeFacts"].sourceUrl, ""), (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["knowledgeFacts"].text, ""), (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["knowledgeFacts"].sourceName, ""));
}
async function recordQuality(meta) {
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$research$2f$log$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["log"])("quality", "answer", `Ответ: ${meta.engine}`, {
        engine: meta.engine,
        total: meta.check?.total ?? 0,
        unverified: meta.check?.unverified.length ?? 0,
        voice: !!meta.voice,
        composed: meta.composed ?? 0,
        note: meta.note ?? null
    });
}
async function startAutonomyNow() {
    await __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].update(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["researchState"]).set({
        enabled: true,
        startedAt: new Date(),
        stoppedAt: null,
        nextSweepAt: new Date()
    }).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["researchState"].id, 1));
    ensureTimer();
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$research$2f$log$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["log"])("info", "loop", "Цикл исследований запущен");
}
async function stopAutonomy() {
    await __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].update(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["researchState"]).set({
        enabled: false,
        stoppedAt: new Date()
    }).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["researchState"].id, 1));
    for (const r of S.running)r.ctl.abort();
    await __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].update(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["researchJobs"]).set({
        status: "cancelled",
        finishedAt: new Date(),
        lastError: "остановлено пользователем"
    }).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["researchJobs"].status, "queued"));
    if (S.timer) clearInterval(S.timer);
    S.timer = undefined;
    await (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$research$2f$log$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["log"])("warn", "loop", "Цикл исследований остановлен пользователем");
}
async function sweepNow() {
    if (await queued()) return false;
    await enqueueSweep((await state()).intervalMin);
    return true;
}
async function autonomyStatus() {
    const s = await state();
    const [jobs, logs, queue, knowledge, last] = await Promise.all([
        __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].select({
            status: __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["researchJobs"].status,
            n: (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$functions$2f$aggregate$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["count"])()
        }).from(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["researchJobs"]).groupBy(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["researchJobs"].status),
        __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].select().from(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["researchLog"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["ne"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["researchLog"].level, "quality")).orderBy((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$select$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["desc"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["researchLog"].id)).limit(60),
        __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].select().from(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["researchJobs"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["inArray"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["researchJobs"].status, [
            "queued",
            "running"
        ])).orderBy((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$select$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["asc"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["researchJobs"].id)).limit(20),
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$lib$2f$knowledge$2f$graph$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["graphStats"])(),
        __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$index$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["db"].select().from(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["researchLog"]).where((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$conditions$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["eq"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["researchLog"].area, "selfcheck")).orderBy((0, __TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$node_modules$2f$drizzle$2d$orm$2f$sql$2f$expressions$2f$select$2e$js__$5b$instrumentation$5d$__$28$ecmascript$29$__["desc"])(__TURBOPACK__imported__module__$5b$project$5d2f$temp_madeira$2f$src$2f$db$2f$schema$2e$ts__$5b$instrumentation$5d$__$28$ecmascript$29$__["researchLog"].id)).limit(1)
    ]);
    return {
        enabled: s.enabled,
        alive: !!S.timer,
        running: !!S.timer && s.enabled,
        currentJob: S.running.map((r)=>label(r.kind)).join(", ") || null,
        intervalMin: s.intervalMin,
        startedAt: s.startedAt,
        stoppedAt: s.stoppedAt,
        lastSweepAt: s.lastSweepAt,
        nextSweepAt: s.nextSweepAt,
        jobs: Object.fromEntries(jobs.map((j)=>[
                j.status,
                Number(j.n)
            ])),
        queue,
        log: logs,
        knowledge,
        selfcheck: last[0] ?? null
    };
}
const kick = ()=>void tick();
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);}),
"[project]/temp_madeira/src/lib/voice/server.ts [instrumentation] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "VoiceUnavailable",
    ()=>VoiceUnavailable,
    "checkVoice",
    ()=>checkVoice,
    "prepareVoice",
    ()=>prepareVoice,
    "speak",
    ()=>speak,
    "transcribe",
    ()=>transcribe,
    "voiceStatus",
    ()=>voiceStatus,
    "wakeVoice",
    ()=>wakeVoice
]);
var __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$child_process__$5b$external$5d$__$28$node$3a$child_process$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/node:child_process [external] (node:child_process, cjs)");
var __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/node:crypto [external] (node:crypto, cjs)");
var __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$events__$5b$external$5d$__$28$node$3a$events$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/node:events [external] (node:events, cjs)");
var __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$fs__$5b$external$5d$__$28$node$3a$fs$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/node:fs [external] (node:fs, cjs)");
var __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$fs$2f$promises__$5b$external$5d$__$28$node$3a$fs$2f$promises$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/node:fs/promises [external] (node:fs/promises, cjs)");
var __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$os__$5b$external$5d$__$28$node$3a$os$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/node:os [external] (node:os, cjs)");
var __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$path__$5b$external$5d$__$28$node$3a$path$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/node:path [external] (node:path, cjs)");
var __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$util__$5b$external$5d$__$28$node$3a$util$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/node:util [external] (node:util, cjs)");
;
;
;
;
;
;
;
;
/**
 * Голос и слух MADEIRA AI на собственном сервере: без внешних API и без ключей.
 * Слух: NVIDIA Parakeet TDT 0.6B v3, сам определяет язык. Голос: Supertonic 3 (ru, en) и Piper Miro и Dii (pt-PT).
 * Miro и Dii: CC BY-NC-ND 4.0, только некоммерческое использование. Для коммерческого запуска задайте VOICE_PT=tugao,
 * тогда португальский прозвучит голосом tugão с лицензией CC0.
 */ const DIR = process.env.VOICE_DIR || __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$path__$5b$external$5d$__$28$node$3a$path$2c$__cjs$29$__["default"].join(__TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$os__$5b$external$5d$__$28$node$3a$os$2c$__cjs$29$__["default"].homedir(), ".cache", "madeira-voice");
const RELEASES = "https://github.com/k2-fsa/sherpa-onnx/releases/download";
const COMMERCIAL = process.env.VOICE_PT === "tugao";
const piper = (name, dir, sha256, bytes)=>({
        name,
        dir,
        group: "tts-models",
        sha256,
        bytes,
        proof: "tokens.txt"
    });
const PT_M = COMMERCIAL ? piper("португальский голос", "vits-piper-pt_PT-tugao-medium", "6b4f0a7bfc957bef26d6ac0703a8fa1ba659c8ab2df8b294f20206551859070c", 67195014) : piper("португальский мужской голос", "vits-piper-pt_PT-miro-high", "4b6d115b184104eb234cc8c955354f3c4af2db04faf18a48862d3dc199c2de31", 67208098);
const PT_F = COMMERCIAL ? PT_M : piper("португальский женский голос", "vits-piper-pt_PT-dii-high", "d0859dd3e4fac69aac33a3e58958d56cd4a8721446d597e21734a7048b977225", 67243408);
const TTS = {
    name: "русский и английский голос",
    dir: "sherpa-onnx-supertonic-3-tts-int8-2026-05-11",
    group: "tts-models",
    sha256: "82fa96f91c4ef8abaae3a14a3f4153facf88bed821d1f7331cec2700f432c427",
    bytes: 128774318,
    proof: "voice.bin"
};
const STT = {
    name: "распознавание речи",
    dir: "sherpa-onnx-nemo-parakeet-tdt-0.6b-v3-int8",
    group: "asr-models",
    sha256: "a2bc508667e1016024d4a335627c1f3d866a0b9e70a2279fed299b18e756e3d1",
    bytes: 488251891,
    proof: "tokens.txt"
};
const PACKS = [
    ...new Set([
        TTS,
        PT_M,
        PT_F,
        STT
    ])
];
const TOTAL = PACKS.reduce((s, p)=>s + p.bytes, 0);
const NEED_MB = 2300;
const IDLE_MS = 20 * 60 * 1000;
const g = globalThis;
const S = g.__madeiraVoice ??= {
    phase: "waiting",
    bytes: 0,
    detail: "",
    error: null,
    rssMb: null,
    child: null,
    jobs: new Map(),
    seq: 0,
    preparing: null,
    waking: null,
    idle: null,
    crashes: [],
    cache: new Map()
};
class VoiceUnavailable extends Error {
}
/** Сборщик принимает fork(путь) за импорт модуля, поэтому вызываем его через обёртку. */ const launch = (...args)=>(0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$child_process__$5b$external$5d$__$28$node$3a$child_process$2c$__cjs$29$__["fork"])(...args);
const text = (e)=>e instanceof Error ? e.message : String(e);
const installed = (p)=>(0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$fs__$5b$external$5d$__$28$node$3a$fs$2c$__cjs$29$__["existsSync"])(__TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$path__$5b$external$5d$__$28$node$3a$path$2c$__cjs$29$__["default"].join(DIR, p.dir, p.proof));
function voiceStatus() {
    return {
        phase: S.phase,
        progress: S.phase === "downloading" ? Math.min(0.99, S.bytes / TOTAL) : S.phase === "ready" || S.phase === "asleep" ? 1 : 0,
        detail: S.detail,
        error: S.error,
        rssMb: S.phase === "ready" ? S.rssMb : null,
        sizeMb: Math.round(TOTAL / 1e6)
    };
}
function refuse(reason) {
    S.phase = "off";
    S.error = reason;
    throw new VoiceUnavailable(reason);
}
async function fetchPack(p) {
    const archive = __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$path__$5b$external$5d$__$28$node$3a$path$2c$__cjs$29$__["default"].join(DIR, `${p.dir}.part`);
    const box = __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$path__$5b$external$5d$__$28$node$3a$path$2c$__cjs$29$__["default"].join(DIR, `${p.dir}.new`);
    const res = await fetch(`${RELEASES}/${p.group}/${p.dir}.tar.bz2`, {
        cache: "no-store",
        signal: AbortSignal.timeout(40 * 60000)
    });
    if (!res.ok || !res.body) throw new Error(`Не удалось скачать «${p.name}»: HTTP ${res.status}`);
    const hash = (0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__["createHash"])("sha256");
    const out = (0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$fs__$5b$external$5d$__$28$node$3a$fs$2c$__cjs$29$__["createWriteStream"])(archive);
    for await (const chunk of res.body){
        hash.update(chunk);
        S.bytes += chunk.length;
        if (!out.write(chunk)) await (0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$events__$5b$external$5d$__$28$node$3a$events$2c$__cjs$29$__["once"])(out, "drain");
    }
    out.end();
    await (0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$events__$5b$external$5d$__$28$node$3a$events$2c$__cjs$29$__["once"])(out, "finish");
    if (hash.digest("hex") !== p.sha256) {
        await (0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$fs$2f$promises__$5b$external$5d$__$28$node$3a$fs$2f$promises$2c$__cjs$29$__["rm"])(archive, {
            force: true
        });
        throw new Error(`Контрольная сумма «${p.name}» не совпала, файл удалён`);
    }
    await (0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$fs$2f$promises__$5b$external$5d$__$28$node$3a$fs$2f$promises$2c$__cjs$29$__["rm"])(box, {
        recursive: true,
        force: true
    });
    await (0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$fs$2f$promises__$5b$external$5d$__$28$node$3a$fs$2f$promises$2c$__cjs$29$__["mkdir"])(box, {
        recursive: true
    });
    await (0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$util__$5b$external$5d$__$28$node$3a$util$2c$__cjs$29$__["promisify"])(__TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$child_process__$5b$external$5d$__$28$node$3a$child_process$2c$__cjs$29$__["execFile"])("tar", [
        "xjf",
        archive,
        "-C",
        box
    ]);
    await (0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$fs$2f$promises__$5b$external$5d$__$28$node$3a$fs$2f$promises$2c$__cjs$29$__["rm"])(__TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$path__$5b$external$5d$__$28$node$3a$path$2c$__cjs$29$__["default"].join(DIR, p.dir), {
        recursive: true,
        force: true
    });
    await (0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$fs$2f$promises__$5b$external$5d$__$28$node$3a$fs$2f$promises$2c$__cjs$29$__["rename"])(__TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$path__$5b$external$5d$__$28$node$3a$path$2c$__cjs$29$__["default"].join(box, p.dir), __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$path__$5b$external$5d$__$28$node$3a$path$2c$__cjs$29$__["default"].join(DIR, p.dir));
    await (0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$fs$2f$promises__$5b$external$5d$__$28$node$3a$fs$2f$promises$2c$__cjs$29$__["rm"])(box, {
        recursive: true,
        force: true
    });
    await (0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$fs$2f$promises__$5b$external$5d$__$28$node$3a$fs$2f$promises$2c$__cjs$29$__["rm"])(archive, {
        force: true
    });
}
function prepareVoice() {
    if (S.phase === "ready" || S.phase === "asleep") return Promise.resolve();
    S.preparing ??= (async ()=>{
        if (process.env.VOICE_ENGINE === "off") refuse("Серверный голос выключен настройкой VOICE_ENGINE");
        const limit = process.constrainedMemory?.() ?? 0;
        const memory = Math.min(__TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$os__$5b$external$5d$__$28$node$3a$os$2c$__cjs$29$__["default"].totalmem(), limit > 0 ? limit : Infinity) / 1e6;
        if (memory < NEED_MB) refuse(`Серверу не хватает памяти: есть ${Math.round(memory)} МБ, нужно ${NEED_MB} МБ`);
        await (0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$fs$2f$promises__$5b$external$5d$__$28$node$3a$fs$2f$promises$2c$__cjs$29$__["mkdir"])(DIR, {
            recursive: true
        });
        S.bytes = PACKS.filter(installed).reduce((s, p)=>s + p.bytes, 0);
        for (const p of PACKS){
            if (installed(p)) continue;
            S.phase = "downloading";
            S.detail = p.name;
            await fetchPack(p);
        }
        S.phase = "asleep";
        S.detail = "";
        S.error = null;
    })().catch((e)=>{
        if (!(e instanceof VoiceUnavailable)) {
            S.phase = "error";
            S.error = text(e);
            console.error("[voice]", S.error);
        }
        throw e;
    }).finally(()=>{
        S.preparing = null;
    });
    return S.preparing;
}
function send(msg, timeoutMs, signal) {
    const child = S.child;
    if (!child?.connected) return Promise.reject(new VoiceUnavailable("Голосовой процесс не запущен"));
    const id = ++S.seq;
    return new Promise((resolve, reject)=>{
        const drop = (e)=>{
            const job = S.jobs.get(id);
            if (!job) return;
            clearTimeout(job.timer);
            S.jobs.delete(id);
            if (child.connected) child.send({
                type: "cancel",
                id
            });
            reject(e);
        };
        const timer = setTimeout(()=>drop(new VoiceUnavailable("Голосовой процесс не ответил вовремя")), timeoutMs);
        S.jobs.set(id, {
            resolve: resolve,
            reject,
            timer
        });
        signal?.addEventListener("abort", ()=>drop(new DOMException("Отменено", "AbortError")), {
            once: true
        });
        child.send({
            id,
            ...msg
        });
    });
}
function touch() {
    if (S.idle) clearTimeout(S.idle);
    S.idle = setTimeout(()=>{
        // Долгая тишина: освобождаем память, следующий разговор разбудит процесс за несколько секунд.
        if (S.phase === "ready") {
            S.phase = "asleep";
            S.child?.kill();
        }
    }, IDLE_MS);
    S.idle.unref?.();
}
function wakeVoice() {
    if (S.phase === "ready" && S.child?.connected) {
        touch();
        return Promise.resolve();
    }
    S.waking ??= (async ()=>{
        await prepareVoice();
        S.crashes = S.crashes.filter((t)=>Date.now() - t < 10 * 60000);
        if (S.crashes.length >= 3) {
            S.phase = "error";
            S.error = "Голосовой процесс несколько раз завершился сам, вероятно, не хватило памяти. Попробуйте через 10 минут.";
            throw new VoiceUnavailable(S.error);
        }
        S.phase = "loading";
        const child = launch(__TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$path__$5b$external$5d$__$28$node$3a$path$2c$__cjs$29$__["default"].join(process.cwd(), "voice", "engine.mjs"), [], {
            serialization: "advanced",
            execArgv: [
                "--max-old-space-size=256"
            ],
            stdio: [
                "ignore",
                "ignore",
                "pipe",
                "ipc"
            ],
            env: {
                ...process.env,
                VOICE_DIR: DIR,
                STT_DIR: STT.dir,
                TTS_DIR: TTS.dir,
                PT_M_DIR: PT_M.dir,
                PT_F_DIR: PT_F.dir,
                VOICE_THREADS: process.env.VOICE_THREADS || String(Math.min(4, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$os__$5b$external$5d$__$28$node$3a$os$2c$__cjs$29$__["default"].availableParallelism()))
            }
        });
        let tail = "";
        child.stderr?.on("data", (d)=>tail = (tail + d.toString()).slice(-600));
        child.on("message", (m)=>{
            const job = S.jobs.get(m.id);
            if (!job) return;
            clearTimeout(job.timer);
            S.jobs.delete(m.id);
            if (m.ok) job.resolve(m);
            else job.reject(new Error(m.error ?? "Ошибка голосового процесса"));
        });
        child.on("exit", (code, sig)=>{
            if (S.child !== child) return;
            S.child = null;
            for (const job of S.jobs.values()){
                clearTimeout(job.timer);
                job.reject(new VoiceUnavailable("Голосовой процесс перезапускается"));
            }
            S.jobs.clear();
            if (S.phase === "asleep") return;
            S.crashes.push(Date.now());
            S.phase = "asleep";
            console.error("[voice] процесс завершился", code ?? sig, tail.split("\n").slice(-3).join(" | "));
        });
        S.child = child;
        const { rssMb } = await send({
            type: "load"
        }, 90000);
        S.rssMb = rssMb;
        S.phase = "ready";
        S.error = null;
        touch();
    })().catch((e)=>{
        if (S.phase === "loading") {
            S.phase = "error";
            S.error = text(e);
            S.child?.kill();
        }
        throw e;
    }).finally(()=>{
        S.waking = null;
    });
    return S.waking;
}
async function transcribe(samples, signal) {
    await wakeVoice();
    return send({
        type: "stt",
        samples
    }, 30000, signal);
}
/** Номера голосов Supertonic: по разборчивости лучшие среди мужских и женских. */ const SPEAKER = {
    m: 8,
    f: 2
};
function wav(pcm, rate) {
    const body = Buffer.from(pcm.buffer, pcm.byteOffset, pcm.byteLength);
    const h = Buffer.alloc(44);
    h.write("RIFF", 0);
    h.writeUInt32LE(36 + body.length, 4);
    h.write("WAVEfmt ", 8);
    h.writeUInt32LE(16, 16);
    h.writeUInt16LE(1, 20);
    h.writeUInt16LE(1, 22);
    h.writeUInt32LE(rate, 24);
    h.writeUInt32LE(rate * 2, 28);
    h.writeUInt16LE(2, 32);
    h.writeUInt16LE(16, 34);
    h.write("data", 36);
    h.writeUInt32LE(body.length, 40);
    return Buffer.concat([
        h,
        body
    ]);
}
async function speak(o, signal) {
    const key = JSON.stringify([
        o.text,
        o.lang,
        o.voice,
        o.speed
    ]);
    const hit = S.cache.get(key);
    if (hit) return hit;
    await wakeVoice();
    const r = await send({
        type: "tts",
        text: o.text,
        lang: o.lang,
        voice: o.voice,
        sid: SPEAKER[o.voice],
        speed: o.speed,
        steps: o.quick ? 5 : 8
    }, 45000, signal);
    const out = wav(r.pcm, r.sampleRate);
    S.cache.set(key, out);
    if (S.cache.size > 48) S.cache.delete(S.cache.keys().next().value);
    return out;
}
function checkVoice() {
    const s = voiceStatus();
    if (s.phase === "downloading") throw new Error(`Модели загружаются: ${Math.round(s.progress * 100)} %`);
    if (s.phase === "off" || s.phase === "error") throw new Error(s.error ?? "Недоступен");
    return s;
}
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__0ca305ec7h0di._.js.map