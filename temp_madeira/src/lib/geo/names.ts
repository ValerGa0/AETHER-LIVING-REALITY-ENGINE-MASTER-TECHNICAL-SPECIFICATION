import { and, inArray, isNotNull } from "drizzle-orm";
import { db } from "@/db";
import { geoFeatures } from "@/db/schema";
import { ensureReady, geoVersion } from "@/lib/connectors/runtime";
import type { Territory } from "@/lib/types";
import { phonetic } from "@/lib/voice/lang";
import { islandOf, ISLANDS } from "./util";

/** Поиск географических названий в живой речи: «Пику Руйву», «Машику», «Camara de Lobos». */
interface Entry {
  key: string;
  words: number;
  rank: number;
  exact: boolean;
  t: Territory;
}
let index: { version: number; list: Entry[] } | null = null;

const RANK: Record<string, number> = { island: 0, city: 0, town: 1, municipality: 2, airport: 2, village: 3, peak: 3, parish: 4, suburb: 4, port: 5, hamlet: 5, protected: 5, water: 6, viewpoint: 6, levada: 6, beach: 6, lighthouse: 6, islet: 6, locality: 8 };
const FAMOUS = /^(ruivo|areeiro|arieiro)$/i;
const key = (s: string) => (s.match(/[\p{L}'’]+/gu) ?? []).map(phonetic).join("");

async function build(): Promise<Entry[]> {
  await ensureReady();
  if (index?.version === geoVersion()) return index.list;
  const rows = await db
    .select({ id: geoFeatures.id, kind: geoFeatures.kind, subkind: geoFeatures.subkind, name: geoFeatures.name, lat: geoFeatures.lat, lon: geoFeatures.lon, len: geoFeatures.lengthM })
    .from(geoFeatures)
    .where(and(isNotNull(geoFeatures.name), inArray(geoFeatures.kind, ["place", "peak", "municipality", "parish", "airport", "port", "beach", "water", "viewpoint", "levada", "protected", "lighthouse"])));
  const best = new Map<string, Entry & { len: number }>();
  const put = (name: string, r: (typeof rows)[number], rank: number, exact: boolean, shown = r.name!) => {
    const k = key(name);
    if (k.length < 4) return;
    const old = best.get(k);
    if (old && (old.rank < rank || (old.rank === rank && old.len >= (r.len ?? 0)))) return;
    const island = r.kind === "place" && r.subkind === "island" ? islandOf(r.lat, r.lon) : null;
    const t: Territory = island ? { kind: "island", id: island, ...ISLANDS[island] } : { kind: r.kind === "municipality" || r.kind === "parish" ? r.kind : "feature", id: r.id, name: shown, lat: r.lat, lon: r.lon };
    best.set(k, { key: k, words: name.split(/[\s-]+/).length, rank, exact, t, len: r.len ?? 0 });
  };
  for (const r of rows) {
    const sort = r.kind === "place" ? r.subkind! : r.kind;
    const rank = RANK[sort];
    if (rank == null || r.subkind === "helipad" || /^(ilha da )?madeira$/i.test(r.name!)) continue;
    const name = r.name!.replace(/\s*\(.*\)/, "");
    if (r.kind === "peak") {
      const bare = name.replace(/^Pico (d[aeo]s? )?/i, "");
      for (const p of ["Pico ", "Pico do ", "Pico da ", "Pico das ", "Pico dos "]) put(p + bare, r, rank, false, p + bare);
      if (FAMOUS.test(name) || /\s/.test(name)) put(name, r, rank, false, /ruivo/i.test(bare) ? `Pico ${bare}` : FAMOUS.test(bare) ? `Pico do ${bare}` : name);
    } else put(name, r, rank, sort === "locality" || sort === "viewpoint" || sort === "water");
  }
  for (const [id, i] of Object.entries(ISLANDS))
    if (id !== "madeira") best.set(key(i.name), { key: key(i.name), words: 1, rank: 0, exact: false, len: 0, t: { kind: "island", id, ...i } });
  index = { version: geoVersion(), list: [...best.values()] };
  return index.list;
}

function distance(a: string, b: string, max: number) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[b.length];
}

const PREP = /^(?:в|во|на|про|о|об|обо|у|около|над|к|до|из|от|и|или|чем|покажи|остров\S*|город\S*|посёлк\S*|станци\S*|in|at|on|about|near|to|of|from|and|or|than|show|em|no|na|nos|nas|do|da|das|dos|sobre|perto|para|até|e|ou|mostra)$/iu;
const COMMON = new Set("море морем гора горы горе порт порту порта берег берегу юге севере западе востоке центр солнце сегодня завтра погода ветер ветра волны станция самолёт дорога дороги лес вода океан porto pico monte ilha ponta norte costa praia serra fonte ribeira levada lugar terra vento hoje amanhã centro agora north south coast beach mountain".split(" ").map(phonetic));

/** Места, названные во фразе, в порядке упоминания. */
export async function resolvePlaces(phrase: string): Promise<Territory[]> {
  const list = await build();
  const tokens = [...phrase.matchAll(/[\p{L}'’]+/gu)].map((m) => ({ w: m[0], k: phonetic(m[0]), at: m.index, first: m.index === 0 || /[.!?]\s*$/.test(phrase.slice(0, m.index)) }));
  const used = new Array<boolean>(tokens.length).fill(false);
  const hits: { at: number; t: Territory }[] = [];
  for (let n = Math.min(5, tokens.length); n >= 1; n--)
    for (let i = 0; i + n <= tokens.length; i++) {
      if (used.slice(i, i + n).some(Boolean)) continue;
      const part = tokens.slice(i, i + n);
      const k = part.map((t) => t.k).join("");
      if (k.length < 4 || /^(мадейр|madeira|мадеир)/i.test(part[0].w)) continue;
      if (n === 1) {
        const proper = /^\p{Lu}/u.test(part[0].w) && !part[0].first;
        if (COMMON.has(k) || !(proper || (i > 0 && PREP.test(tokens[i - 1].w)) || tokens.length === 1) || k.length < 5) continue;
      }
      let best: { e: Entry; d: number } | null = null;
      for (const e of list) {
        if (Math.abs(e.words - n) > 1) continue;
        const allowed = e.exact || k.length < 6 ? 0 : k.length < 10 ? 1 : 2;
        if (e.key[0] !== k[0] || Math.abs(e.key.length - k.length) > allowed) continue;
        const d = e.key === k ? 0 : allowed ? distance(k, e.key, allowed) : 9;
        if (d <= allowed && (!best || d < best.d || (d === best.d && e.rank < best.e.rank))) best = { e, d };
      }
      if (!best) continue;
      used.fill(true, i, i + n);
      if (!hits.some((h) => h.t.id === best.e.t.id)) hits.push({ at: part[0].at, t: best.e.t });
    }
  return hits.sort((a, b) => a.at - b.at).map((h) => h.t);
}
