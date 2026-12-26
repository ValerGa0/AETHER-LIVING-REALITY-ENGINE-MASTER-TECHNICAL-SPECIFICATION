/** Запускается один раз вместе с сервером: готовит базу и планировщик источников. */
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs" || process.env.NEXT_PHASE === "phase-production-build") return;
  const { ensureReady } = await import("@/lib/connectors/runtime");
  ensureReady().catch((e) => console.error("[boot]", e));
}
