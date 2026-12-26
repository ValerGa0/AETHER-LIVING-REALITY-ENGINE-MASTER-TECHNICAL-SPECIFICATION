module.exports = [
"[project]/temp_madeira/src/instrumentation.ts [instrumentation] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/** Запускается один раз вместе с сервером: готовит базу и планировщик источников. */ __turbopack_context__.s([
    "register",
    ()=>register
]);
async function register() {
    if (("TURBOPACK compile-time value", "nodejs") !== "nodejs" || process.env.NEXT_PHASE === "phase-production-build") return;
    const { ensureReady } = await __turbopack_context__.A("[project]/temp_madeira/src/lib/connectors/runtime.ts [instrumentation] (ecmascript, async loader)");
    ensureReady().catch((e)=>console.error("[boot]", e));
}
}),
];

//# sourceMappingURL=temp_madeira_src_instrumentation_ts_07lw6lobek0xs._.js.map