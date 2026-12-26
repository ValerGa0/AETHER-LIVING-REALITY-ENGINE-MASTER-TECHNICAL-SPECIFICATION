import { ensureReady } from "@/lib/connectors/runtime";
import { enqueueDiscovery } from "@/lib/discovery/engine";
import { BadRequest, clientIp, limited, parseTerritory, requireWorkspace, route } from "@/lib/http";
import { autonomyStatus, kick } from "@/lib/research/worker";

export const dynamic = "force-dynamic";

/** POST {territory}: ставит самостоятельное исследование территории в очередь и сразу будит её. */
export const POST = route(async (req) => {
  await ensureReady();
  requireWorkspace(req);
  const territory = parseTerritory(((await req.json()) as { territory?: unknown }).territory);
  if (limited(`discover:${clientIp(req)}`, 6, 60000)) return Response.json({ error: "Слишком много запусков подряд. Подождите минуту." }, { status: 429 });
  const status = await autonomyStatus();
  if (!status.enabled) throw new BadRequest("Цикл исследований остановлен. Включите его в разделе «Данные» или заговорите с Мадейрой вслух.");
  const jobId = await enqueueDiscovery(territory, "ui");
  kick();
  return Response.json({ queued: true, jobId, territory }, { status: 202 });
});
