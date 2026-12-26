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

//# sourceMappingURL=%5Broot-of-the-server%5D__0ug5iwo7vfhwu._.js.map