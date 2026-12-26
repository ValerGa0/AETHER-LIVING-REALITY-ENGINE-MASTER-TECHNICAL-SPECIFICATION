import { ensureReady } from "@/lib/connectors/runtime";
import { discoveriesSince, graphStats, lastBriefed, neighborhood, searchFacts } from "@/lib/knowledge/graph";
import { route, workspaceOf } from "@/lib/http";

export const dynamic = "force-dynamic";

/**
 * GET /api/knowledge: ?node=<id> — окрестность узла графа с источниками и датами;
 * ?new=1 — что узнано с последнего вопроса этого пользователя; ?q=… — поиск по утверждениям.
 */
export const GET = route(async (req) => {
  await ensureReady();
  const q = new URL(req.url).searchParams;
  const node = q.get("node");
  if (node) return Response.json(await neighborhood(node.slice(0, 160)));
  if (q.get("new")) {
    const since = (await lastBriefed(workspaceOf(req) ?? "00000000-0000-0000-0000-000000000000")) ?? new Date(Date.now() - 14 * 864e5);
    const { rows, total } = await discoveriesSince(since, 12);
    return Response.json({ since, total, facts: rows, stats: await graphStats() });
  }
  return Response.json({ facts: await searchFacts(q.get("q") ?? "", 40), stats: await graphStats() });
});
