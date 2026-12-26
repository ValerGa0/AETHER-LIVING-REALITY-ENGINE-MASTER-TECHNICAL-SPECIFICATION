import { phonetic, type Lang } from "@/lib/voice/lang";
import { getJson } from "./live";
import { reportStatus } from "./runtime";

export interface Article {
  title: string;
  url: string;
  lang: Lang;
  /** Вступление и абзацы, ближайшие к вопросу. */
  text: string;
  /** Самый подходящий абзац: его код может процитировать без модели. */
  quote: string;
  score: number;
}

type Query<T> = { query?: T };
const call = <T,>(lang: Lang, params: Record<string, string>) =>
  getJson<Query<T>>(`https://${lang}.wikipedia.org/w/api.php?${new URLSearchParams({ action: "query", format: "json", formatversion: "2", ...params })}`, 4000);

const STOP = new Set(
  "расскажи скажи покажи объясни почему зачем когда какой какая какие какое сколько здесь сейчас мадейра мадейре мадейры мадейру остров острове острова островов архипелаг архипелага можно есть было были этот этом эта что кто где как про или мне меня это the what who why when where which how tell show explain about madeira island islands this that there here please with from does did was were the and for quem qual quais quando onde como porque porquê fala conta mostra explica sobre madeira ilha ilhas este esta isto aqui agora para uma com dos das que".split(" "),
);
const stems = (q: string) => [...new Set((q.toLowerCase().match(/[\p{L}]{3,}/gu) ?? []).filter((w) => !STOP.has(w)))].slice(0, 6);
/** Статья о самих островах: в ней ответы на общие вопросы об истории и природе. */
const HOME: Record<Lang, string[]> = { ru: ["Мадейра"], pt: ["História da Madeira", "Ilha da Madeira"], en: ["History of Madeira", "Madeira"] };
const LAND = /остров|архипелаг|фуншал|ilha|arquipélago|island|archipelago|funchal/i;
const ABOUT = /мадейр|мадер|фуншал|порту-санту|порто-санто|дезерташ|селваж|madeira|funchal|porto santo|desertas|selvagens|savage islands|macaron/i;

async function read(lang: Lang, title: string, keys: string[]): Promise<Article | null> {
  const r = await call<{ pages: { title: string; extract?: string; fullurl?: string }[] }>(lang, { prop: "extracts|info", inprop: "url", explaintext: "1", redirects: "1", titles: title });
  const page = r.query?.pages[0];
  if (!page?.extract) return null;
  const parts = page.extract
    .replace(/\u0301/g, "")
    .split(/\n+/)
    .map((p) => p.trim())
    .filter((p) => p.length > 60 && !/^=+/.test(p));
  // Однофамильцы и тёзки (футболист Луиш Мадейра Фигу) к островам не относятся.
  if (!parts.length || !ABOUT.test(page.title + parts.slice(0, 3).join(" ")) || !LAND.test(parts.slice(0, 2).join(" "))) return null;
  const score = (p: string) => keys.reduce((s, k) => s + (p.toLowerCase().includes(k.slice(0, Math.max(4, k.length - 2))) ? 1 : 0), 0);
  const ranked = parts.map((p, i) => ({ p, i, s: score(p) })).filter((x) => x.s > 0).sort((a, b) => b.s - a.s || a.i - b.i);
  const best = ranked.filter((x) => x.i > 0).slice(0, 2);
  return {
    title: page.title,
    url: page.fullurl ?? `https://${lang}.wikipedia.org/wiki/${encodeURIComponent(page.title)}`,
    lang,
    text: [parts[0].slice(0, 600), ...best.map((x) => x.p.slice(0, 560))].join(" "),
    quote: (ranked[0]?.p ?? parts[0]).slice(0, 700),
    score: ranked[0]?.s ?? 0,
  };
}

/** Самостоятельный поиск в энциклопедии: сначала на языке вопроса, затем на португальском и английском. */
export async function encyclopedia(o: { place?: { name: string; lat: number; lon: number } | null; question: string; lang: Lang }): Promise<Article[]> {
  const found: Article[] = [];
  await reportStatus("wikipedia", async () => {
    const keys = stems(o.question);
    for (const lang of [...new Set<Lang>([o.lang, "pt", "en"])]) {
      const titles: string[] = [];
      if (o.place) {
        const key = phonetic(o.place.name.replace(/\s*\(.*\)/, ""));
        const near = await call<{ geosearch: { title: string; dist: number }[] }>(lang, { list: "geosearch", gscoord: `${o.place.lat}|${o.place.lon}`, gsradius: "7000", gslimit: "30" });
        const hit = (near.query?.geosearch ?? []).find((g) => {
          const k = phonetic(g.title.replace(/\s*\(.*\)/, ""));
          return k === key || (key.length > 5 && (k.includes(key) || key.includes(k)) && k.length > 4);
        });
        if (hit) titles.push(hit.title);
      } else if (keys.length) {
        const s = await call<{ search: { title: string }[] }>(lang, { list: "search", srsearch: `${lang === "ru" ? "Мадейра" : "Madeira"} ${keys.join(" ")}`, srlimit: "3" });
        titles.push(...(s.query?.search ?? []).map((x) => x.title), ...HOME[lang]);
      }
      const pages = (await Promise.all([...new Set(titles)].slice(0, 5).map((t) => read(lang, t, keys)))).sort((a, b) => (b?.score ?? 0) - (a?.score ?? 0));
      found.push(...pages.filter((p): p is Article => !!p));
      if (found.length) break;
    }
    return {};
  });
  return found.slice(0, 2);
}
