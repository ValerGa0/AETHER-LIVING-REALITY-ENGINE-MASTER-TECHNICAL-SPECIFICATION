import { ensureReady } from "@/lib/connectors/runtime";
import { BadRequest, requireWorkspace, route } from "@/lib/http";
import { autonomyStatus, startAutonomyNow, stopAutonomy, sweepNow } from "@/lib/research/worker";

export const dynamic = "force-dynamic";

/** GET /api/autonomy: состояние цикла, очередь, журнал, сведения о знаниях. */
export const GET = route(async () => {
  await ensureReady();
  return Response.json(await autonomyStatus());
});

/** POST {action: start | stop | sweep}. Управляет фоновым циклом этого сервера. */
export const POST = route(async (req) => {
  await ensureReady();
  requireWorkspace(req);
  const { action } = (await req.json()) as { action?: string };
  if (action === "start") await startAutonomyNow();
  else if (action === "stop") await stopAutonomy();
  else if (action === "sweep") {
    const status = await autonomyStatus();
    if (!status.enabled) throw new BadRequest("Сначала запустите цикл исследований");
    if (!(await sweepNow())) throw new BadRequest("Обход уже стоит в очереди");
  } else throw new BadRequest("Неизвестное действие");
  return Response.json(await autonomyStatus());
});
