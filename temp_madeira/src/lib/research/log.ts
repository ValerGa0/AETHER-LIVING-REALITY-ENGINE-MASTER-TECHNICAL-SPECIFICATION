import { db } from "@/db";
import { researchLog } from "@/db/schema";

export type Level = "info" | "ok" | "warn" | "error" | "quality";
/** Запись в журнал цикла. Сбой журнала не должен ломать саму работу. */
export async function log(level: Level, area: string, message: string, data?: Record<string, unknown>) {
  await db
    .insert(researchLog)
    .values({ level, area, message: message.slice(0, 500), data: data ?? null })
    .catch((e) => console.error("[research] журнал", e));
}
