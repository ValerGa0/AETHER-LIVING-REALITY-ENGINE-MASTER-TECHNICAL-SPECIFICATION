import type { IslandId, Territory } from "@/lib/types";
import type { Lang } from "@/lib/voice/lang";

/** Слова на трёх языках для ответов, которые собирает код. */
export type Tri = Record<Lang, string>;
export const tri = (ru: string, pt: string, en: string): Tri => ({ ru, pt, en });

const LOCALE = tri("ru-RU", "pt-PT", "en-GB");
export const MADEIRA_TZ = "Atlantic/Madeira";
export const fmt = (v: number, d: number, lang: Lang) => new Intl.NumberFormat(LOCALE[lang], { maximumFractionDigits: d, useGrouping: false }).format(v).replace("-", "−");
export const clock = (d: Date) => new Intl.DateTimeFormat("ru-RU", { hour: "2-digit", minute: "2-digit", timeZone: MADEIRA_TZ }).format(d);
export const day = (iso: string, lang: Lang) => new Intl.DateTimeFormat(LOCALE[lang], { day: "numeric", month: "long", timeZone: MADEIRA_TZ }).format(new Date(iso));
export const many = (n: number, one: string, few: string, lots: string) => {
  const a = n % 100;
  const b = a % 10;
  return a > 10 && a < 20 ? lots : b === 1 ? one : b >= 2 && b <= 4 ? few : lots;
};
export const km = (m: number, lang: Lang) => (m < 950 ? `${fmt(Math.round(m / 10) * 10, 0, lang)} ${lang === "ru" ? "м" : "m"}` : `${fmt(m / 1000, m < 9500 ? 1 : 0, lang)} ${lang === "ru" ? "км" : "km"}`);

export const WIND: Record<string, Tri> = {
  С: tri("северный", "de norte", "northerly"), СВ: tri("северо-восточный", "de nordeste", "north-easterly"), В: tri("восточный", "de leste", "easterly"), ЮВ: tri("юго-восточный", "de sueste", "south-easterly"),
  Ю: tri("южный", "de sul", "southerly"), ЮЗ: tri("юго-западный", "de sudoeste", "south-westerly"), З: tri("западный", "de oeste", "westerly"), СЗ: tri("северо-западный", "de noroeste", "north-westerly"),
};
export const FROM: Record<string, Tri> = {
  С: tri("с севера", "de norte", "from the north"), СВ: tri("с северо-востока", "de nordeste", "from the north-east"), СЗ: tri("с северо-запада", "de noroeste", "from the north-west"),
};

const W = (ru: string, pt: string, en: string): [string, Tri] => [ru, tri(ru, pt, en)];
const WEATHER = Object.fromEntries([
  W("ясно", "céu limpo", "clear sky"), W("малооблачно", "céu pouco nublado", "mostly clear"), W("переменная облачность", "nuvens dispersas", "partly cloudy"), W("облачно", "céu muito nublado", "cloudy"),
  W("облачно, высокие облака", "nuvens altas", "high cloud"), W("ливни", "aguaceiros", "showers"), W("слабые ливни", "aguaceiros fracos", "light showers"), W("сильные ливни", "aguaceiros fortes", "heavy showers"),
  W("дождь", "chuva", "rain"), W("слабый дождь", "chuva fraca", "light rain"), W("сильный дождь", "chuva forte", "heavy rain"), W("временами дождь", "períodos de chuva", "rain at times"),
  W("временами слабый дождь", "períodos de chuva fraca", "light rain at times"), W("временами сильный дождь", "períodos de chuva forte", "heavy rain at times"), W("морось", "chuvisco", "drizzle"), W("дымка", "neblina", "mist"),
  W("туман", "nevoeiro", "fog"), W("снег", "neve", "snow"), W("гроза", "trovoada", "thunderstorms"), W("ливни и гроза", "aguaceiros e trovoada", "showers and thunder"), W("град", "granizo", "hail"), W("заморозки", "geada", "frost"),
  W("дождь и гроза", "chuva e trovoada", "rain and thunder"), W("конвективная облачность", "nebulosidade convectiva", "convective cloud"), W("периоды облачности", "períodos nublados", "cloudy spells"),
  W("снегопад", "queda de neve", "snowfall"), W("дождь со снегом", "chuva e neve", "sleet"),
]);
export const weatherWord = (ru: string, lang: Lang) => WEATHER[ru]?.[lang] ?? ru;

const WARNING = Object.fromEntries([
  W("Волнение на море", "agitação marítima", "rough sea"), W("Туман", "nevoeiro", "fog"), W("Жара", "tempo quente", "heat"), W("Холод", "tempo frio", "cold"), W("Осадки", "precipitação", "heavy rain"), W("Снег", "neve", "snow"),
  W("Гроза", "trovoada", "thunderstorms"), W("Ветер", "vento forte", "strong wind"),
]);
export const warningWord = (ru: string, lang: Lang) => (lang === "ru" ? ru.toLowerCase() : (WARNING[ru]?.[lang] ?? ru));
export const AREA: Record<string, Tri> = {
  MCN: tri("северное побережье", "costa norte", "north coast"), MCS: tri("южное побережье", "costa sul", "south coast"), MRM: tri("горы", "regiões montanhosas", "mountains"), MPS: tri("Порту-Санту", "Porto Santo", "Porto Santo"),
};
export const LEVEL: Record<string, Tri> = { yellow: tri("жёлтый", "amarelo", "yellow"), orange: tri("оранжевый", "laranja", "orange"), red: tri("красный", "vermelho", "red") };

export const ISLAND: Record<IslandId, Tri> = {
  madeira: tri("Мадейра", "Madeira", "Madeira"), "porto-santo": tri("Порту-Санту", "Porto Santo", "Porto Santo"), desertas: tri("Дезерташ", "Desertas", "Desertas"), selvagens: tri("Селваженш", "Selvagens", "Selvagens"),
};
export function placeName(t: Territory, lang: Lang) {
  if (t.kind === "archipelago") return tri("Архипелаг Мадейра", "Arquipélago da Madeira", "The Madeira archipelago")[lang];
  if (t.kind === "island") return ISLAND[t.id as IslandId]?.[lang] ?? t.name;
  if (t.kind === "point") return tri("Это место", "Este lugar", "This place")[lang];
  return t.name;
}

/** Названия станций IPMA в виде, который можно произнести. */
export const stationName = (raw: string, lang: Lang) =>
  raw
    .replace(/^Ilhas selvagens$/i, ISLAND.selvagens[lang])
    .replace(/\s*\(Aeródromo\)/i, { ru: ", аэропорт", pt: ", aeroporto", en: ", airport" }[lang])
    .replace(/\s*\/\s*/g, ", ")
    .replace(/\s*\(([^)]*)\)/g, ", $1")
    .replace(/\bS\.\s/g, "São ");

export const dateLong = (d: Date, lang: Lang) => new Intl.DateTimeFormat(LOCALE[lang], { day: "numeric", month: "long", year: "numeric", timeZone: MADEIRA_TZ }).format(d);
