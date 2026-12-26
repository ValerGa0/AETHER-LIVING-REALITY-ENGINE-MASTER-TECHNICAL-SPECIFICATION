import type { Lang } from "./lang";

/**
 * Готовит текст к чтению вслух: числа, единицы, даты и португальские названия превращаются в слова.
 * Синтезатор читает «21,2 °C» и «Pico do Areeiro» внутри русской фразы неразборчиво, поэтому это делаем мы.
 */

type Gender = "m" | "f" | "n";
type Case = "nom" | "gen" | "loc";

const plural = <T>(n: number, f: readonly [T, T, T]): T => {
  const a = Math.abs(n) % 100;
  const b = a % 10;
  return a > 10 && a < 20 ? f[2] : b === 1 ? f[0] : b >= 2 && b <= 4 ? f[1] : f[2];
};

// ---------- русский ----------

const TEENS = ["десят", "одиннадцат", "двенадцат", "тринадцат", "четырнадцат", "пятнадцат", "шестнадцат", "семнадцат", "восемнадцат", "девятнадцат"];
const ONES = {
  nom: ["ноль", "один", "два", "три", "четыре", "пять", "шесть", "семь", "восемь", "девять", ...TEENS.map((t) => t + "ь")],
  gen: ["ноля", "одного", "двух", "трёх", "четырёх", "пяти", "шести", "семи", "восьми", "девяти", ...TEENS.map((t) => t + "и")],
};
const TENS = {
  nom: ["", "", "двадцать", "тридцать", "сорок", "пятьдесят", "шестьдесят", "семьдесят", "восемьдесят", "девяносто"],
  gen: ["", "", "двадцати", "тридцати", "сорока", "пятидесяти", "шестидесяти", "семидесяти", "восьмидесяти", "девяноста"],
};
const HUNDREDS = {
  nom: ["", "сто", "двести", "триста", "четыреста", "пятьсот", "шестьсот", "семьсот", "восемьсот", "девятьсот"],
  gen: ["", "ста", "двухсот", "трёхсот", "четырёхсот", "пятисот", "шестисот", "семисот", "восьмисот", "девятисот"],
  loc: ["", "ста", "двухстах", "трёхстах", "четырёхстах", "пятистах", "шестистах", "семистах", "восьмистах", "девятистах"],
};

function ruInt(value: number, g: Gender = "m", c: Case = "nom"): string {
  if (value < 0) return `минус ${ruInt(-value, g, c)}`;
  if (value === 0) return ONES[c === "nom" ? "nom" : "gen"][0];
  let n = Math.floor(value);
  const k = c === "nom" ? "nom" : "gen";
  const out: string[] = [];
  if (n >= 1e6) {
    const m = Math.floor(n / 1e6);
    out.push(ruInt(m, "m", c), plural(m, c === "nom" ? ["миллион", "миллиона", "миллионов"] : ["миллиона", "миллионов", "миллионов"]));
    n %= 1e6;
  }
  if (n >= 1000) {
    const t = Math.floor(n / 1000);
    if (t !== 1) out.push(ruInt(t, "f", c));
    out.push(plural(t, c === "nom" ? ["тысяча", "тысячи", "тысяч"] : c === "gen" ? ["тысячи", "тысяч", "тысяч"] : ["тысяче", "тысячах", "тысячах"]));
    n %= 1000;
  }
  if (n >= 100) {
    out.push(HUNDREDS[c][Math.floor(n / 100)]);
    n %= 100;
  }
  if (n >= 20) {
    out.push(TENS[k][Math.floor(n / 10)]);
    n %= 10;
  }
  if (n === 1) out.push(c === "nom" ? { m: "один", f: "одна", n: "одно" }[g] : c === "gen" ? (g === "f" ? "одной" : "одного") : g === "f" ? "одной" : "одном");
  else if (n === 2 && c === "nom") out.push(g === "f" ? "две" : "два");
  else if (n > 0) out.push(ONES[k][n]);
  return out.join(" ");
}

const ORD: Record<number, string> = {
  1: "перв", 2: "втор", 3: "трет", 4: "четвёрт", 5: "пят", 6: "шест", 7: "седьм", 8: "восьм", 9: "девят", 20: "двадцат", 30: "тридцат", 40: "сороков", 50: "пятидесят",
  60: "шестидесят", 70: "семидесят", 80: "восьмидесят", 90: "девяност", 100: "сот", 200: "двухсот", 300: "трёхсот", 400: "четырёхсот", 500: "пятисот", 600: "шестисот",
  700: "семисот", 800: "восьмисот", 900: "девятисот", 1000: "тысячн", 2000: "двухтысячн", ...Object.fromEntries(TEENS.map((t, i) => [10 + i, t])),
};
type OrdForm = "ый" | "ого" | "ом";
/** Порядковое: двадцать третьего, тысяча четыреста девятнадцатом. */
function ruOrd(n: number, form: OrdForm): string {
  const parts = [1000, 100, 10].reduce<{ rest: number; out: number[] }>(
    (a, p) => {
      if (p === 10 && a.rest < 20) return a;
      const d = Math.floor(a.rest / p) * p;
      return d ? { rest: a.rest - d, out: [...a.out, d] } : a;
    },
    { rest: n, out: [] },
  );
  const all = parts.rest ? [...parts.out, parts.rest] : parts.out;
  const last = all.pop()!;
  const stem = ORD[last] ?? "";
  const end = last === 3 ? { ый: "ий", ого: "ьего", ом: "ьем" }[form] : form === "ый" && [2, 6, 7, 8, 40].includes(last) ? "ой" : form;
  return [...all.map((v) => ruInt(v)), stem + end].join(" ");
}

function ruDecimal(i: number, frac: string, c: Case): { words: string; half: boolean } {
  const f = frac.replace(/0+$/, "");
  if (!f) return { words: ruInt(i, "m", c), half: false };
  const k = c === "nom" ? "nom" : "gen";
  if (f === "5" && i > 0) return { words: i === 1 ? (k === "nom" ? "полтора" : "полутора") : `${ruInt(i, "m", c)} с половиной`, half: true };
  const d = Number(f);
  const names = { 1: ["десятая", "десятых"], 2: ["сотая", "сотых"], 3: ["тысячная", "тысячных"] }[Math.min(f.length, 3) as 1 | 2 | 3];
  const one = d % 10 === 1 && d % 100 !== 11;
  return { words: `${ruInt(i, "m", c)} и ${ruInt(d, "f", c)} ${one && k === "nom" ? names[0] : names[1]}`, half: false };
}

/** Португальское название русскими буквами по правилам практической транскрипции. */
export function ptToCyrillic(word: string): string {
  let s = word.toLowerCase().replace(/['’]/g, "");
  if (/^(ai)$/.test(s)) return "Эй-Ай";
  const known: Record<string, string> = { ipma: "ИПМА", openstreetmap: "ОупенСтритМэп", wikipedia: "Википедия", madeira: "Мадейра", nasa: "НАСА", unesco: "ЮНЕСКО", ads: "А-Дэ-Эс" };
  if (known[s]) return known[s];
  const V = "aeiouáàâãéêíóôõú";
  s = s
    .replace(/ões$/, "ойнш").replace(/õe/g, "ойн").replace(/ães$/, "айнш").replace(/ãe/g, "айн").replace(/ãos$/, "анш").replace(/ão/g, "ан")
    .replace(/nho$/, "нью").replace(/nhos$/, "ньюш").replace(/lho$/, "лью").replace(/lhos$/, "льюш")
    .replace(/nha/g, "нья").replace(/lha/g, "лья").replace(/nho/g, "ньо").replace(/lho/g, "льо").replace(/nh/g, "нь").replace(/lh/g, "ль")
    .replace(/ch/g, "ш").replace(/qu(?=[eiéêí])/g, "к").replace(/qu/g, "ку").replace(/gu(?=[eiéêí])/g, "г")
    .replace(/ç/g, "с").replace(/c(?=[eiéêí])/g, "с").replace(/g(?=[eiéêí])/g, "ж").replace(/j/g, "ж").replace(/x/g, "ш");
  s = s.replace(new RegExp(`(?<=[${V}])s(?=[${V}])`, "g"), "з").replace(/ss/g, "с").replace(/s(?=[bcdfgklmnpqrtvк-тф-ш]|$)/g, "ш").replace(/z$/, "ш");
  s = s.replace(new RegExp(`(?<=[${V}])m(?=[bcdfglnpqrstvz]|$)`, "g"), "н").replace(/rr/g, "рр").replace(/h/g, "");
  s = s
    .replace(/^ei/, "эй").replace(/^[eéê]/, "э").replace(/ou/g, "о").replace(/([aeouáéêóôú])i(?![aeou])/g, "$1й").replace(/ia$/, "ия").replace(/o$/, "у").replace(/oш$/, "уш");
  const map: Record<string, string> = {
    a: "а", á: "а", à: "а", â: "а", ã: "ан", b: "б", c: "к", d: "д", e: "е", é: "е", ê: "е", f: "ф", g: "г", i: "и", í: "и", k: "к", l: "л", m: "м", n: "н", o: "о", ó: "о",
    ô: "о", õ: "он", p: "п", q: "к", r: "р", s: "с", t: "т", u: "у", ú: "у", ü: "у", v: "в", w: "в", y: "и", z: "з",
  };
  const out = [...s].map((c) => map[c] ?? c).join("");
  return /^\p{Lu}/u.test(word) ? out.charAt(0).toUpperCase() + out.slice(1) : out;
}

// ---------- португальский (европейский) и английский ----------

const PT1 = ["zero", "um", "dois", "três", "quatro", "cinco", "seis", "sete", "oito", "nove", "dez", "onze", "doze", "treze", "catorze", "quinze", "dezasseis", "dezassete", "dezoito", "dezanove"];
const PT10 = ["", "", "vinte", "trinta", "quarenta", "cinquenta", "sessenta", "setenta", "oitenta", "noventa"];
const PT100 = ["", "cento", "duzentos", "trezentos", "quatrocentos", "quinhentos", "seiscentos", "setecentos", "oitocentos", "novecentos"];
function ptInt(value: number, fem = false): string {
  if (value < 0) return `menos ${ptInt(-value, fem)}`;
  const n = Math.floor(value);
  if (n < 20) return fem && n === 1 ? "uma" : fem && n === 2 ? "duas" : PT1[n];
  if (n < 100) return PT10[Math.floor(n / 10)] + (n % 10 ? ` e ${ptInt(n % 10, fem)}` : "");
  if (n === 100) return "cem";
  if (n < 1000) return (fem ? PT100[Math.floor(n / 100)].replace(/os$/, "as") : PT100[Math.floor(n / 100)]) + (n % 100 ? ` e ${ptInt(n % 100, fem)}` : "");
  if (n < 1e6) {
    const t = Math.floor(n / 1000);
    const r = n % 1000;
    return (t === 1 ? "mil" : `${ptInt(t, fem)} mil`) + (r ? (r < 100 || r % 100 === 0 ? ` e ${ptInt(r, fem)}` : ` ${ptInt(r, fem)}`) : "");
  }
  const m = Math.floor(n / 1e6);
  return `${ptInt(m)} ${m === 1 ? "milhão" : "milhões"}${n % 1e6 ? ` ${ptInt(n % 1e6, fem)}` : ""}`;
}

const EN1 = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const EN10 = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
function enInt(value: number): string {
  if (value < 0) return `minus ${enInt(-value)}`;
  const n = Math.floor(value);
  if (n < 20) return EN1[n];
  if (n < 100) return EN10[Math.floor(n / 10)] + (n % 10 ? `-${EN1[n % 10]}` : "");
  if (n < 1000) return `${EN1[Math.floor(n / 100)]} hundred${n % 100 ? ` and ${enInt(n % 100)}` : ""}`;
  if (n < 1e6) return `${enInt(Math.floor(n / 1000))} thousand${n % 1000 ? (n % 1000 < 100 ? " and " : " ") + enInt(n % 1000) : ""}`;
  return `${enInt(Math.floor(n / 1e6))} million${n % 1e6 ? ` ${enInt(n % 1e6)}` : ""}`;
}
const enOrd = (n: number) => {
  const odd: Record<string, string> = { one: "first", two: "second", three: "third", five: "fifth", eight: "eighth", nine: "ninth", twelve: "twelfth" };
  return enInt(n).replace(/[a-z]+$/, (w) => odd[w] ?? (w.endsWith("y") ? w.slice(0, -1) + "ieth" : `${w}th`));
};
const enYear = (n: number) => (n % 100 === 0 ? `${enInt(n / 100)} hundred` : n >= 2000 && n < 2010 ? enInt(n) : `${enInt(Math.floor(n / 100))} ${n % 100 < 10 ? `oh ${enInt(n % 100)}` : enInt(n % 100)}`);

// ---------- единицы ----------

interface Unit {
  /** один, два, пять, половина (род. ед.), в скольких */
  ru: [string, string, string, string, string];
  pt: [string, string];
  en: [string, string];
}
const UNITS: [string, Unit][] = [
  ["мкг/м³|[µμ]g/m³", { ru: ["микрограмм на кубометр", "микрограмма на кубометр", "микрограммов на кубометр", "микрограмма на кубометр", "микрограммах на кубометр"], pt: ["micrograma por metro cúbico", "microgramas por metro cúbico"], en: ["microgram per cubic metre", "micrograms per cubic metre"] }],
  ["км/ч|km/h", { ru: ["километр в час", "километра в час", "километров в час", "километра в час", "километрах в час"], pt: ["quilómetro por hora", "quilómetros por hora"], en: ["kilometre per hour", "kilometres per hour"] }],
  ["м/с|m/s", { ru: ["метр в секунду", "метра в секунду", "метров в секунду", "метра в секунду", "метрах в секунду"], pt: ["metro por segundo", "metros por segundo"], en: ["metre per second", "metres per second"] }],
  ["км²|км2|km²|km2", { ru: ["квадратный километр", "квадратных километра", "квадратных километров", "квадратного километра", "квадратных километрах"], pt: ["quilómetro quadrado", "quilómetros quadrados"], en: ["square kilometre", "square kilometres"] }],
  ["км|km", { ru: ["километр", "километра", "километров", "километра", "километрах"], pt: ["quilómetro", "quilómetros"], en: ["kilometre", "kilometres"] }],
  ["мм|mm", { ru: ["миллиметр", "миллиметра", "миллиметров", "миллиметра", "миллиметрах"], pt: ["milímetro", "milímetros"], en: ["millimetre", "millimetres"] }],
  ["гПа|hPa", { ru: ["гектопаскаль", "гектопаскаля", "гектопаскалей", "гектопаскаля", "гектопаскалях"], pt: ["hectopascal", "hectopascais"], en: ["hectopascal", "hectopascals"] }],
  ["м|m", { ru: ["метр", "метра", "метров", "метра", "метрах"], pt: ["metro", "metros"], en: ["metre", "metres"] }],
  ["°\\s?C|°", { ru: ["градус", "градуса", "градусов", "градуса", "градусах"], pt: ["grau", "graus"], en: ["degree", "degrees"] }],
  ["%", { ru: ["процент", "процента", "процентов", "процента", "процентах"], pt: ["por cento", "por cento"], en: ["per cent", "per cent"] }],
];
const unitOf = (s: string | undefined) => s && UNITS.find(([re]) => new RegExp(`^(?:${re})$`, "i").test(s.trim()))?.[1];

const MONTHS = {
  ru: ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"],
  pt: ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"],
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
};
const sayDate = (d: number, m: number, lang: Lang) =>
  lang === "ru" ? `${ruOrd(d, "ого")} ${MONTHS.ru[m - 1]}` : lang === "pt" ? `${ptInt(d)} de ${MONTHS.pt[m - 1]}` : `the ${enOrd(d)} of ${MONTHS.en[m - 1]}`;

const FEM = /^\s*(?:станци|волн|вершин|левад|дорог|минут|секунд|недел|больниц|точ[еок]|част|остановк|рек[аи]?|групп)/iu;
const NEUT = /^\s*(?:землетрясени|предупреждени|изменени|мест|озер|озёр|облак|событи|селени)/iu;
const FEM_PT = /^\s*(?:hora|onda|ilha|estaç|levada|vez|pessoa|semana|freguesia|estrada|milha|praia)/iu;
const ROMAN: Record<string, number> = { I: 1, V: 5, X: 10 };
const roman = (s: string) => [...s].reduce((a, c, i, all) => a + (ROMAN[c] < (ROMAN[all[i + 1]] ?? 0) ? -ROMAN[c] : ROMAN[c]), 0);

export function toSpeech(input: string, lang: Lang): string {
  let s = input
    .replace(/\[\d+(?:\s*,\s*\d+)*\]/g, "") // номера источников видны на экране, вслух не читаются
    .replace(/\u0301/g, "")
    .replace(/https?:\/\/\S+/g, "")
    .replace(/^\s*(?:#{1,6}|[-*•]|\d+[.)])\s+/gm, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[*_`#]+/g, "")
    .replace(/[\u00a0\u202f]/g, " ")
    .replace(/\s*\(([^)]*)\)/g, ", $1,")
    .replace(/\s[—–]\s/g, ", ")
    .replace(/[«»„“”"]/g, "")
    .replace(/\bS\.\s(?=\p{Lu})/gu, "São ")
    .replace(/[≈~]\s?/g, { ru: "примерно ", pt: "cerca de ", en: "about " }[lang]);

  if (lang === "ru") {
    s = s.replace(/(?<![\p{L}\d])([IVX]{1,5})(?=\s+век)(\s+)(век[а-я]*)/gu, (_, r: string, sp: string, w: string) => `${ruOrd(roman(r), w === "веке" ? "ом" : w === "век" ? "ый" : "ого")}${sp}${w}`);
    s = s.replace(/(?<!\d)(1\d{3}|20\d{2})\s*(году|года|год|г\.)/g, (_, y: string, w: string) => `${ruOrd(+y, w === "году" ? "ом" : w === "год" ? "ый" : "ого")} ${w === "г." ? "года" : w}`);
    s = s.replace(new RegExp(`(?<!\\d)(\\d{1,2})\\s+(${MONTHS.ru.join("|")})`, "gi"), (_, d: string, m: string) => `${ruOrd(+d, "ого")} ${m}`);
  }
  if (lang === "en") {
    s = s.replace(/\b(in|since|from|by|until|around)\s+(1[1-9]\d{2}|20\d{2})\b/gi, (_, p: string, y: string) => `${p} ${enYear(+y)}`);
    s = s.replace(new RegExp(`\\b(\\d{1,2})\\s+(${MONTHS.en.join("|")})\\b`, "g"), (_, d: string, m: string) => `the ${enOrd(+d)} of ${m}`);
    s = s.replace(new RegExp(`\\b(${MONTHS.en.join("|")})\\s+(\\d{1,2})\\b`, "g"), (_, m: string, d: string) => `${m} ${enOrd(+d)}`);
  }
  s = s.replace(/(?<!\d)(\d{4})-(\d{2})-(\d{2})(?!\d)/g, (_, _y: string, m: string, d: string) => sayDate(+d, +m, lang));
  s = s.replace(/(?<!\d)(\d{1,2})\.(0[1-9]|1[0-2])(?:\.\d{4})?(?![\d%°]|\s?(?:м|м\/с|км|m|km|°))/g, (all, d: string, m: string) => (+d >= 1 && +d <= 31 && lang !== "en" ? sayDate(+d, +m, lang) : all));

  const PREP = "около|до|от|с|со|из|более|менее|больше|меньше|свыше|выше|ниже|порядка|после";
  s = s.replace(new RegExp(`(?<![\\p{L}\\d])(?:(${PREP})\\s+)?([01]?\\d|2[0-3]):([0-5]\\d)(?!\\d)`, "giu"), (_, prep: string | undefined, hh: string, mm: string) => {
    const h = +hh;
    const m = +mm;
    if (lang === "ru") {
      const c: Case = prep ? "gen" : "nom";
      const hours = m ? "" : ` ${c === "gen" ? (h % 10 === 1 && h !== 11 ? "часа" : "часов") : plural(h, ["час", "часа", "часов"])}`;
      return `${prep ? `${prep} ` : ""}${ruInt(h, "m", c)}${hours}${m ? ` ${m < 10 ? "ноль " : ""}${ruInt(m, "m", c)}` : ""}`;
    }
    if (lang === "pt") return `${ptInt(h, true)} ${h === 1 ? "hora" : "horas"}${m ? ` e ${ptInt(m)}` : ""}`;
    return `${enInt(h % 12 || 12)}${m ? ` ${m < 10 ? "oh " : ""}${enInt(m)}` : ""} ${h < 12 ? "a.m." : "p.m."}`;
  });

  const NUM = "\\d{1,3}(?:[ .,]\\d{3})+(?![\\d])|\\d+(?:[.,]\\d+)?";
  const parse = (raw: string) => {
    let t = raw.replace(/ /g, "");
    if (lang === "en") t = t.replace(/,(?=\d{3}(?!\d))/g, "");
    if (lang === "pt") t = t.replace(/\.(?=\d{3}(?!\d))/g, "");
    const [i, f = ""] = t.replace(",", ".").split(".");
    return { i: +i, f };
  };
  const unit = UNITS.map(([re]) => re).join("|");
  const re = new RegExp(`(?<![\\p{L}\\d])(?:(${PREP}|в)\\s+)?([−-](?=\\d))?(${NUM})(?:\\s?[–—-]\\s?(${NUM}))?(?:\\s?(${unit})(?![\\p{L}\\d]))?`, "giu");
  s = s.replace(re, (all, prep: string | undefined, minus: string | undefined, a: string, b: string | undefined, u: string | undefined, at: number, whole: string) => {
    const U = unitOf(u);
    const A = parse(a);
    const next = whole.slice(at + all.length);
    const lead = prep ? `${prep} ` : "";
    if (lang === "ru") {
      const distance = prep?.toLowerCase() === "в" && /^(?:км|м|km|m)$/i.test(u?.trim() ?? "");
      const c: Case = b || (prep && prep.toLowerCase() !== "в") ? "gen" : distance ? "loc" : "nom";
      const one = (x: { i: number; f: string }) => {
        if (!x.f.replace(/0+$/, "")) {
          const g: Gender = U ? "m" : FEM.test(next) ? "f" : NEUT.test(next) ? "n" : "m";
          const single = x.i % 10 === 1 && x.i % 100 !== 11;
          const form = !U ? "" : c === "gen" ? (single ? U.ru[3] : U.ru[2]) : c === "loc" ? (single ? U.ru[4].replace(/ах/, "е") : U.ru[4]) : plural(x.i, [U.ru[0], U.ru[1], U.ru[2]]);
          return { w: ruInt(x.i, g, c), form };
        }
        const d = ruDecimal(x.i, x.f, c);
        return { w: d.words, form: !U ? "" : d.half ? (c === "loc" ? U.ru[4] : x.i >= 5 || c === "gen" ? U.ru[2] : U.ru[1]) : U.ru[3] };
      };
      const first = one(A);
      const sign = minus ? "минус " : "";
      if (b) {
        const second = one(parse(b));
        return `${lead}${prep ? "" : "от "}${sign}${first.w} до ${second.w}${second.form && ` ${second.form}`}`;
      }
      return `${lead}${sign}${first.w}${first.form && ` ${first.form}`}`;
    }
    const say = (x: { i: number; f: string }) => {
      const f = x.f.replace(/0+$/, "");
      if (lang === "pt") return ptInt(x.i, !U && FEM_PT.test(next)) + (f ? ` vírgula ${f.startsWith("0") ? [...f].map((d) => PT1[+d]).join(" ") : ptInt(+f)}` : "");
      return enInt(x.i) + (f ? ` point ${[...f].map((d) => EN1[+d]).join(" ")}` : "");
    };
    const B = b ? parse(b) : null;
    const last = B ?? A;
    const form = U ? ` ${last.i === 1 && !last.f.replace(/0+$/, "") ? U[lang][0] : U[lang][1]}` : "";
    const sign = minus ? { pt: "menos ", en: "minus " }[lang] : "";
    if (B) return lang === "pt" ? `${lead}de ${sign}${say(A)} a ${say(B)}${form}` : `${lead}${sign}${say(A)} to ${say(B)}${form}`;
    return `${lead}${sign}${say(A)}${form}`;
  });

  if (lang === "pt") s = s.replace(/\bde de\b/g, "de");
  s = s.replace(/\bUTC\b/g, { ru: "по Гринвичу", pt: "hora de Greenwich", en: "Greenwich time" }[lang]);
  if (lang === "ru") s = s.replace(/[A-Za-zÀ-ÿ][A-Za-zÀ-ÿ'’]*/g, (w) => ptToCyrillic(w));
  return s.replace(/\s+([,.!?;:])/g, "$1").replace(/,\s*,/g, ",").replace(/,\s*([.!?])/g, "$1").replace(/\s{2,}/g, " ").trim();
}
