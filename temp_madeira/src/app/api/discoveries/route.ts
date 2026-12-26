import { ensureReady } from "@/lib/connectors/runtime";
import { route } from "@/lib/http";
import { getDiscovery, latestDiscoveryRun, listDiscoveries, runsFor } from "@/lib/discovery/engine";

export const dynamic = "force-dynamic";

/** GET /api/discoveries: ?id= — отчёт об открытии; ?map=1 — точки для карты; ?category=&confidence= — отбор; иначе полный список. */
export const GET = route(async (req) => {
  await ensureReady();
  const q = new URL(req.url).searchParams;
  const id = q.get("id");
  if (id) {
    const row = await getDiscovery(id.slice(0, 160));
    return row ? Response.json(row) : Response.json({ error: "Открытие не найдено" }, { status: 404 });
  }
  if (q.get("map")) {
    const rows = await listDiscoveries({ limit: 300 });
    return Response.json(rows.map((r) => ({ id: r.id, category: r.category, confidence: r.confidence, lat: r.lat, lon: r.lon, title: r.title })));
  }
  const rows = await listDiscoveries({ category: q.get("category"), confidence: q.get("confidence"), limit: 300 });
  return Response.json({ discoveries: rows, lastRun: await latestDiscoveryRun(), runs: q.get("runs") ? await runsFor(8) : [] });
});
