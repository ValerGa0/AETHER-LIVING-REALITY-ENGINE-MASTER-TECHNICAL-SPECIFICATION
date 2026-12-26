import { count, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { geoFeatures, knowledgeDocs } from "@/db/schema";
import { getJson } from "@/lib/connectors/live";
import { reportStatus } from "@/lib/connectors/runtime";
import { addEdges, addFacts, upsertNodes, type EdgeIn, type FactIn, type NodeIn } from "@/lib/knowledge/graph";
import { ISLANDS, SUBKIND_LABEL } from "@/lib/geo/util";
import type { Lang } from "@/lib/voice/lang";

/** Источники автономного поиска. Все открытые, без ключей. Каждый вызов проверяет ответ и не выдумывает данных. */
export type Log = (level: "info" | "ok" | "warn" | "error", area: string, message: string, data?: Record<string, unknown>) => Promise<void>;

const UA = { "user-agent": "MadeiraAI-DigitalTwin/1.0 (research; open data)" };
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Статьи о Мадейре и её островах на трёх языках. Список фиксированный и открытый для правки. */
export const WIKI_TOPICS: { lang: Lang; title: string }[] = [
  ...["Madeira", "Ilha da Madeira", "Funchal", "Porto Santo", "Ilhas Desertas", "Ilhas Selvagens", "Pico Ruivo", "Laurissilva da Madeira", "Levada", "Vinho da Madeira", "Cabo Girão", "Aeroporto da Madeira", "Pico do Arieiro", "Porto Moniz", "Câmara de Lobos", "Ponta de São Lourenço", "Santana (Madeira)", "Ribeira Brava", "Calheta (Madeira)", "Machico", "Seixal (Madeira)", "Ponta do Pargo"].map((title) => ({ lang: "pt" as const, title })),
  ...["Madeira", "Porto Santo Island", "Desertas Islands", "Selvagens Islands", "Pico Ruivo", "Laurisilva of Madeira", "Levada", "Madeira wine", "Cabo Girão", "Madeira International Airport", "Funchal", "Pico do Arieiro"].map((title) => ({ lang: "en" as const, title })),
  ...["Мадейра", "Фуншал", "Порту-Санту", "Дезерташ", "Селваженш"].map((title) => ({ lang: "ru" as const, title })),
];

/** Предложение годится как утверждение, только если говорит о Мадейре или её островах. */
const RELEVANT = /madeira|mader|funchal|porto santo|porto-santo|desertas|selvagens|ilha|island|levada|laurissilva|laurisilva|лаурис|левад|фуншал|порту|дезерт|селваж|остров/i;
export function splitSentences(text: string) {
  return text
    .replace(/\s+/g, " ")
    .split(/(?<=[.!?])\s+(?=\p{Lu})/u)
    .map((s) => s.trim())
    .filter((s) => s.length >= 45 && s.length <= 300 && !/[=|{}]/.test(s) && /\p{L}{3,}/u.test(s) && (s.match(/\(/g) ?? []).length === (s.match(/\)/g) ?? []).length);
}

interface WikiPage {
  title: string;
  extract: string;
  url: string;
  revid: number;
  revisedAt: Date;
}
async function fetchPage(lang: Lang, title: string, signal: AbortSignal): Promise<WikiPage | null> {
  const q = new URLSearchParams({ action: "query", format: "json", formatversion: "2", redirects: "1", prop: "extracts|info|revisions", explaintext: "1", exlimit: "1", inprop: "url", rvprop: "ids|timestamp", rvlimit: "1", titles: title });
  // Википедия ограничивает частоту запросов: при 429 и 5xx ждём дольше и повторяем, а не теряем статью.
  let res: Response | null = null;
  for (let attempt = 0; attempt < 4; attempt++) {
    res = await fetch(`https://${lang}.wikipedia.org/w/api.php?${q}`, { headers: UA, signal: AbortSignal.any([signal, AbortSignal.timeout(20000)]), cache: "no-store" });
    if (res.status !== 429 && res.status < 500) break;
    await sleep(3000 * 2 ** attempt);
  }
  if (!res?.ok) throw new Error(`Википедия (${lang}): HTTP ${res?.status}`);
  const json = (await res.json()) as { query?: { pages?: { title: string; missing?: boolean; extract?: string; fullurl?: string; revisions?: { revid: number; timestamp: string }[] }[] } };
  const p = json.query?.pages?.[0];
  if (!p || p.missing || !p.extract || !p.revisions?.[0]) return null;
  return { title: p.title, extract: p.extract, url: p.fullurl ?? `https://${lang}.wikipedia.org/wiki/${encodeURIComponent(p.title)}`, revid: p.revisions[0].revid, revisedAt: new Date(p.revisions[0].timestamp) };
}

/**
 * Обход Википедии. Если ревизия статьи не изменилась, ничего не делаем.
 * Если изменилась, добавляем только новые предложения: их дата — дата ревизии, источник — сама статья.
 */
export async function sweepWikipedia(runId: number, signal: AbortSignal, log: Log) {
  const seeded = (await db.select({ n: count() }).from(knowledgeDocs))[0].n > 0;
  const totals = { topics: 0, facts: 0, revised: 0, unchanged: 0, failed: 0 };
  await reportStatus("wikipedia", async () => {
    for (const t of WIKI_TOPICS) {
      if (signal.aborted) throw new DOMException("Остановлено", "AbortError");
      const docId = `${t.lang}:${t.title}`;
      try {
        const page = await fetchPage(t.lang, t.title, signal);
        totals.topics++;
        if (!page) {
          await log("warn", "wikipedia", `Статьи нет: ${docId}`);
        } else {
          const [doc] = await db.select().from(knowledgeDocs).where(eq(knowledgeDocs.id, docId));
          if (doc?.revid === page.revid) {
            totals.unchanged++;
            await db.update(knowledgeDocs).set({ checkedAt: new Date() }).where(eq(knowledgeDocs.id, docId));
          } else {
            const sentences = splitSentences(page.extract).filter((s) => RELEVANT.test(s)).slice(0, 60);
            const facts: FactIn[] = sentences.map((text) => ({ subjectId: `wiki:${docId}`, text, lang: t.lang, sourceId: "wikipedia", sourceName: `Википедия (${t.lang}): ${page.title}`, sourceUrl: page.url, observedAt: page.revisedAt, runId }));
            const { added } = await addFacts(facts);
            totals.facts += added;
            if (doc) totals.revised++;
            await db
              .insert(knowledgeDocs)
              .values({ id: docId, title: page.title, lang: t.lang, revid: page.revid, revisedAt: page.revisedAt, url: page.url, checkedAt: new Date(), sentences: sentences.length })
              .onConflictDoUpdate({ target: knowledgeDocs.id, set: { revid: page.revid, revisedAt: page.revisedAt, url: page.url, checkedAt: new Date(), sentences: sentences.length } });
            await upsertNodes([{ id: `wiki:${docId}`, kind: "article", label: page.title, props: { lang: t.lang, url: page.url } }]);
            if (added) await log("ok", "wikipedia", `${page.title} (${t.lang}): ${added} ${doc ? "изменённых" : "новых"} утверждений`, { revid: page.revid, seeded });
          }
        }
      } catch (e) {
        if (signal.aborted) throw e;
        totals.failed++;
        await log("warn", "wikipedia", `${docId}: ${e instanceof Error ? e.message : String(e)}`);
      }
      await sleep(600);
    }
    return { records: totals.facts };
  });
  return totals;
}

/** Связи и цифры из Wikidata: всё, что located in Região Autónoma da Madeira (Q26253), с датой правки записи. */
const SPARQL = `SELECT ?item ?itemLabel ?parent ?parentLabel ?pop ?popYear ?mod WHERE {
  ?item wdt:P131+ wd:Q26253 .
  OPTIONAL { ?item wdt:P131 ?parent . ?parent wdt:P131* wd:Q26253 . }
  OPTIONAL { ?item p:P1082 ?ps . ?ps ps:P1082 ?pop . OPTIONAL { ?ps pq:P585 ?d . BIND(YEAR(?d) AS ?popYear) } }
  OPTIONAL { ?item schema:dateModified ?mod . }
  SERVICE wikibase:label { bd:serviceParam wikibase:language "pt,en,ru". }
} LIMIT 500`;

export async function sweepWikidata(runId: number, signal: AbortSignal) {
  const url = `https://query.wikidata.org/sparql?format=json&query=${encodeURIComponent(SPARQL)}`;
  const res = await fetch(url, { headers: { ...UA, accept: "application/sparql-results+json" }, signal: AbortSignal.any([signal, AbortSignal.timeout(45000)]), cache: "no-store" });
  if (!res.ok) throw new Error(`Wikidata: HTTP ${res.status}`);
  type V = { value: string };
  type Row = Record<string, V | undefined>;
  const bindings = ((await res.json()) as { results: { bindings: Row[] } }).results.bindings;
  if (bindings.length < 5) throw new Error(`Wikidata вернула ${bindings.length} строк, это слишком мало для проверки`);
  const qid = (v?: V) => v?.value.split("/").pop();
  const nodes: NodeIn[] = [];
  const edges: EdgeIn[] = [];
  const facts: FactIn[] = [];
  for (const b of bindings) {
    const id = qid(b.item);
    const label = b.itemLabel?.value;
    if (!id || !label || label === id) continue;
    const observedAt = b.mod ? new Date(b.mod.value) : new Date();
    const page = `https://www.wikidata.org/wiki/${id}`;
    nodes.push({ id: `wd:${id}`, kind: "place", label, props: { wikidata: id } });
    const pid = qid(b.parent);
    const plabel = b.parentLabel?.value;
    if (pid && plabel && plabel !== pid) {
      nodes.push({ id: `wd:${pid}`, kind: "place", label: plabel, props: { wikidata: pid } });
      edges.push({ fromId: `wd:${id}`, toId: `wd:${pid}`, relation: "located_in", sourceId: "wikidata", sourceUrl: page, observedAt });
    }
    if (b.pop) {
      const year = b.popYear?.value;
      facts.push({ subjectId: `wd:${id}`, text: `Население: ${label}, ${Number(b.pop.value).toLocaleString("ru-RU")} человек${year ? `, данные за ${year} год` : ""}.`, lang: "ru", sourceId: "wikidata", sourceName: "Wikidata", sourceUrl: page, observedAt, runId });
    }
  }
  await upsertNodes(nodes);
  await addEdges(edges);
  const { added } = await addFacts(facts);
  return { records: bindings.length, facts: added, edges: edges.length };
}

/** Граф территории из геобазы: острова, муниципалитеты, приходы, вершины и населённые места, каждая связь с датой геобазы. */
export async function buildGeoGraph(runId: number) {
  const rows = await db
    .select({ id: geoFeatures.id, kind: geoFeatures.kind, subkind: geoFeatures.subkind, name: geoFeatures.name, island: geoFeatures.island, municipality: geoFeatures.municipality, parish: geoFeatures.parish, elevation: geoFeatures.elevation, tags: geoFeatures.tags, updatedAt: geoFeatures.updatedAt })
    .from(geoFeatures)
    .where(inArray(geoFeatures.kind, ["parish", "municipality", "peak", "place"]));
  const nodes: NodeIn[] = [];
  const edges: EdgeIn[] = [];
  const facts: FactIn[] = [];
  const BARAM = new Date("2020-12-31T00:00:00Z");
  const IRIG = "https://irig.madeira.gov.pt/";
  for (const [id, i] of Object.entries(ISLANDS)) nodes.push({ id: `island:${id}`, kind: "island", label: i.name });

  const parishes = rows.filter((r) => r.kind === "parish" && r.name);
  const parishByName = new Map<string, string>();
  for (const p of parishes) if (!parishByName.has(p.name!)) parishByName.set(p.name!, `par:${p.id}`);

  const munIsland = new Map<string, Map<string, number>>();
  for (const p of parishes) {
    if (!p.municipality) continue;
    const m = munIsland.get(p.municipality) ?? new Map<string, number>();
    m.set(p.island, (m.get(p.island) ?? 0) + 1);
    munIsland.set(p.municipality, m);
  }
  for (const [mun, m] of munIsland) {
    const island = [...m.entries()].sort((a, b) => b[1] - a[1])[0][0];
    nodes.push({ id: `mun:${mun}`, kind: "municipality", label: mun });
    edges.push({ fromId: `mun:${mun}`, toId: `island:${island}`, relation: "located_in", sourceId: "irig-admin", sourceUrl: IRIG, observedAt: BARAM });
  }
  for (const p of parishes) {
    nodes.push({ id: `par:${p.id}`, kind: "parish", label: p.name!, props: { municipality: p.municipality ?? "" } });
    if (p.municipality) edges.push({ fromId: `par:${p.id}`, toId: `mun:${p.municipality}`, relation: "located_in", sourceId: "irig-admin", sourceUrl: IRIG, observedAt: BARAM });
  }

  const peaks = rows
    .filter((r) => r.kind === "peak" && r.name)
    .map((r) => ({ r, h: Number.parseFloat(String(r.tags?.ele ?? "")) || r.elevation || 0 }))
    .filter((x) => x.h > 0)
    .sort((a, b) => b.h - a.h)
    .slice(0, 80);
  for (const { r, h } of peaks) {
    const page = r.id.startsWith("osm:") ? `https://www.openstreetmap.org/${r.id.slice(4)}` : IRIG;
    nodes.push({ id: `peak:${r.id}`, kind: "peak", label: r.name!, props: { elevation: Math.round(h) } });
    const parish = r.parish ? parishByName.get(r.parish) : undefined;
    if (parish) edges.push({ fromId: `peak:${r.id}`, toId: parish, relation: "located_in", sourceId: "osm-geodata", sourceUrl: page, observedAt: r.updatedAt });
    else edges.push({ fromId: `peak:${r.id}`, toId: `island:${r.island}`, relation: "located_in", sourceId: "osm-geodata", sourceUrl: page, observedAt: r.updatedAt });
    facts.push({
      subjectId: `peak:${r.id}`,
      text: `Вершина ${r.name}: ${Math.round(h)} м. ${r.parish ? `Приход ${r.parish}, муниципалитет ${r.municipality ?? "не указан"}.` : `Остров ${ISLANDS[r.island as keyof typeof ISLANDS]?.name ?? r.island}.`}`,
      lang: "ru",
      sourceId: "osm-geodata",
      sourceName: "OpenStreetMap (геобаза двойника)",
      sourceUrl: page,
      observedAt: r.updatedAt,
      runId,
    });
  }

  const SETTLED = new Set(["city", "town", "village"]);
  for (const r of rows.filter((x) => x.kind === "place" && x.name && x.subkind && SETTLED.has(x.subkind)).slice(0, 160)) {
    nodes.push({ id: `place:${r.id}`, kind: "settlement", label: r.name!, props: { subkind: r.subkind } });
    const parish = r.parish ? parishByName.get(r.parish) : undefined;
    if (parish) edges.push({ fromId: `place:${r.id}`, toId: parish, relation: "located_in", sourceId: "osm-geodata", sourceUrl: "https://www.openstreetmap.org/", observedAt: r.updatedAt });
    facts.push({
      subjectId: `place:${r.id}`,
      text: `${SUBKIND_LABEL[r.subkind!] ?? "Населённое место"} ${r.name}${r.parish ? `, приход ${r.parish}` : ""}${r.municipality ? `, муниципалитет ${r.municipality}` : ""}.`,
      lang: "ru",
      sourceId: "osm-geodata",
      sourceName: "OpenStreetMap (геобаза двойника)",
      sourceUrl: "https://www.openstreetmap.org/",
      observedAt: r.updatedAt,
      runId,
    });
  }
  await upsertNodes(nodes);
  await addEdges(edges);
  const { added } = await addFacts(facts);
  return { nodes: nodes.length, edges: edges.length, facts: added };
}
