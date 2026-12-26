import { ensureReady } from "@/lib/connectors/runtime";
import { BadRequest, clientIp, limited, parseTerritory, route } from "@/lib/http";
import { getSimulation, listSimulations, runScenario, SCENARIOS, type ScenarioId } from "@/lib/sim/engine";

export const dynamic = "force-dynamic";
export const maxDuration = 120;

/** GET /api/simulate: список сохранённых сценариев; ?id= — один сценарий с результатами. */
export const GET = route(async (req) => {
  await ensureReady();
  const id = new URL(req.url).searchParams.get("id");
  if (id) {
    const one = await getSimulation(id.slice(0, 80));
    return one ? Response.json(one) : Response.json({ error: "Сценарий не найден" }, { status: 404 });
  }
  return Response.json(await listSimulations(40));
});

/** POST {scenario, territory, params}: считает сценарий, сохраняет параметры, источники и результат. Это сценарий, а не прогноз. */
export const POST = route(async (req) => {
  await ensureReady();
  const body = (await req.json()) as { scenario?: string; territory?: unknown; params?: Record<string, unknown> };
  if (!SCENARIOS.includes(body.scenario as ScenarioId)) throw new BadRequest(`Сценарий должен быть одним из: ${SCENARIOS.join(", ")}`);
  const territory = parseTerritory(body.territory);
  if (limited(`sim:${clientIp(req)}`, 8, 60000)) return Response.json({ error: "Слишком много расчётов подряд. Подождите минуту." }, { status: 429 });
  const params = Object.fromEntries(Object.entries(body.params ?? {}).slice(0, 12).map(([k, v]) => [k.slice(0, 30), typeof v === "string" ? v.slice(0, 80) : typeof v === "number" ? v : null]));
  const t0 = Date.now();
  try {
    const result = await runScenario(body.scenario as ScenarioId, territory, params);
    return Response.json(result, { headers: { "x-elapsed-ms": String(Date.now() - t0) } });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    if (/бассейн|водоток|дорог|IPMA/.test(msg)) throw new BadRequest(msg);
    throw e;
  }
});
