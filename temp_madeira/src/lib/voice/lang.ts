export type Lang = "ru" | "pt" | "en";
export type LangMode = "auto" | Lang;
export type VoiceGender = "m" | "f";

export const LANGS: { id: Lang; name: string; bcp47: string }[] = [
  { id: "ru", name: "Русский", bcp47: "ru-RU" },
  { id: "pt", name: "Português", bcp47: "pt-PT" },
  { id: "en", name: "English", bcp47: "en-GB" },
];
export const isLang = (v: unknown): v is Lang => v === "ru" || v === "pt" || v === "en";

const words = (s: string) => new Set(s.split(" "));
const PT = words(
  "o os as um uma de da dos das em na nos nas que é e não com para por como onde quando qual quais quanto está estão agora hoje amanhã ilha mar tempo vento diz fala conta mostra porque porquê há ondas temperatura sobre isto aqui mais muito olá obrigado obrigada bom boa dia tarde noite você eu ele ela nós eles já só tem têm ser foi era bem sim quase vou pode meu seu",
);
const EN = words(
  "we i'm i you he she they it be going does did will would could with for from at my your all well right the an is are was of in on to and or how where when what which why who me tell show now today tomorrow island sea weather wind about this here there more can you please hello hi thanks good what's it's there's i",
);

/** Язык фразы. Кириллица однозначна, португальский и английский различаем по служебным словам и диакритике. */
export function detectLang(text: string, fallback: Lang): Lang {
  const cyr = (text.match(/[а-яё]/gi) ?? []).length;
  const lat = (text.match(/[a-zà-ÿ]/gi) ?? []).length;
  if (cyr + lat < 2) return fallback;
  if (cyr >= lat) return "ru";
  let pt = (text.match(/[ãõçêô]/gi) ?? []).length;
  let en = 0;
  for (const w of text.toLowerCase().match(/[a-zà-ÿ']+/g) ?? []) {
    if (PT.has(w)) pt++;
    if (EN.has(w)) en++;
    // В короткой фразе служебных слов может не быть, помогает облик слова.
    if (/ção|ões|nh|lh|[aeo]$|[aei]r$/.test(w)) pt += 0.3;
    if (/th|sh|ck|wh|gh|ee|oo|k|w|y$/.test(w)) en += 0.4;
  }
  return Math.abs(pt - en) < 0.25 ? fallback : pt > en ? "pt" : "en";
}

/** Режет поток текста на предложения и не рвёт «S. Jorge», «5.5» и номера источников после точки. */
export function sentences(emit: (sentence: string) => void) {
  let buf = "";
  const short = /(?:^|[\s(«"])(?:\p{Lu}|св|ул|г|т|е|д|др|им|р|Sr|Sra|Dr|St|Sta|Sto|e\.g|i\.e|n|p)\.$/u;
  const drain = (final: boolean) => {
    for (;;) {
      const re = /[.!?…]+["»”)]*(?:\s*\[\d+(?:\s*,\s*\d+)*\])*[.]?/gu;
      let cut = -1;
      for (let m = re.exec(buf); m; m = re.exec(buf)) {
        const end = m.index + m[0].length;
        const rest = buf.slice(end);
        if (!final && !/^\s+\S/.test(rest)) break; // ждём, что придёт дальше
        if (/^\s*\[/.test(rest) && !final) break;
        if (rest && !/^\s/.test(rest)) continue;
        if (m[0] === "." && short.test(buf.slice(0, m.index + 1))) continue;
        cut = end;
        break;
      }
      const line = buf.indexOf("\n");
      if (line >= 0 && (cut < 0 || line < cut)) cut = line + 1;
      if (cut < 0) break;
      const s = buf.slice(0, cut).trim();
      buf = buf.slice(cut);
      if (s) emit(s);
    }
    if (final && buf.trim()) emit(buf.trim());
    if (final) buf = "";
  };
  return {
    push(delta: string) {
      buf += delta;
      drain(false);
    },
    end: () => drain(true),
  };
}

/** Фонетический ключ: «Пику-Руйву», «Пико Руиво» и «Pico Ruivo» дают одно и то же. */
const CYR: Record<string, string> = {
  а: "a", б: "b", в: "v", г: "g", д: "d", е: "i", ё: "o", ж: "s", з: "s", и: "i", й: "i", к: "k", л: "l", м: "m", н: "n", о: "o", п: "p",
  р: "r", с: "s", т: "t", у: "o", ф: "f", х: "", ц: "s", ч: "s", ш: "s", щ: "s", ъ: "", ы: "i", ь: "", э: "i", ю: "o", я: "a",
};
export function phonetic(word: string) {
  let s = word.toLowerCase();
  if (/[а-яё]/.test(s)) s = [...s].map((c) => CYR[c] ?? "").join("");
  else
    s = s
      .replace(/ão/g, "an").replace(/õe/g, "oin").replace(/[ãâáàä]/g, "a").replace(/[õôóòö]/g, "o").replace(/[êéèë]/g, "e").replace(/[íì]/g, "i").replace(/[úùü]/g, "u")
      .replace(/ç/g, "s").replace(/ch|sh/g, "s").replace(/lh/g, "l").replace(/nh/g, "n").replace(/qu(?=[ei])/g, "k").replace(/gu(?=[ei])/g, "g").replace(/[gc](?=[ei])/g, "s")
      .replace(/[cq]/g, "k").replace(/[jxz]/g, "s").replace(/h/g, "").replace(/w/g, "v").replace(/[ey]/g, "i").replace(/u/g, "o").replace(/[^a-z]/g, "");
  return s.replace(/(.)\1+/g, "$1").replace(/m(?=[^aio]|$)/g, "n");
}
