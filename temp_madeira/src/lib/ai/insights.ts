import { and, gte, inArray } from "drizzle-orm";
import { db } from "@/db";
import { observations } from "@/db/schema";
import { elevationAt } from "@/lib/geo/dem";
import { compass, islandOf } from "@/lib/geo/util";
import type { FindingView, LiveBundle, StationReading } from "@/lib/types";
import type { Lang } from "@/lib/voice/lang";
import { AREA, day, fmt, FROM, LEVEL, many, stationName, tri, warningWord, type Tri } from "./phrases";

export type Topic = "weather" | "sea" | "quakes" | "air" | "warnings";
export interface Finding extends FindingView {
  topics: Topic[];
  weight: number;
  sources: string[];
  /** Что измерено. */
  fact: Tri;
  /** Объяснение простыми словами. Это вывод, а не измерение. */
  why: Tri | null;
  /** Обоснованное предложение. */
  tip: Tri | null;
}

const heights = new Map<string, number>();
/** Высота станции над морем по модели рельефа. */
export async function stationHeight(s: StationReading) {
  const hit = heights.get(s.id);
  if (hit != null) return hit;
  const h = await elevationAt(s.lat, s.lon).catch(() => null);
  if (h != null) heights.set(s.id, h);
  return h;
}

const LANGS: Lang[] = ["ru", "pt", "en"];
/** Собирает строку на трёх языках из функции: числа форматируются по правилам языка. */
const each = (f: (l: Lang, n: (v: number, d?: number) => string) => string): Tri =>
  Object.fromEntries(LANGS.map((l) => [l, f(l, (v, d = 0) => fmt(v, d, l))])) as Tri;
const mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length;

/**
 * Собственный анализ двойника: сопоставляет станции, модели и историю наблюдений.
 * Каждая находка опирается на числа, а пороги подобраны так, чтобы обычный шум не выдавался за открытие.
 */
export async function findings(live: LiveBundle): Promise<Finding[]> {
  const out: Finding[] = [];
  const all = live["ipma-observations"].data ?? [];
  const newest = Math.max(0, ...all.map((s) => +new Date(s.observedAt)));
  const now = all.filter((s) => newest - +new Date(s.observedAt) <= 2 * 3600e3);
  const st = (await Promise.all(now.map(async (s) => ({ ...s, h: await stationHeight(s) })))).filter((s): s is StationReading & { h: number } => s.h != null);
  const main = st.filter((s) => islandOf(s.lat, s.lon) === "madeira");
  const name = (s: StationReading, l: Lang) => stationName(s.name, l);
  const obs = ["ipma-observations"];

  for (const w of live["ipma-warnings"].data ?? []) {
    const text = each((l) => ({ ru: `Действует ${LEVEL[w.level]?.ru ?? ""} предупреждение IPMA: ${warningWord(w.type, "ru")}, ${AREA[w.areaId]?.ru ?? w.area}.`, pt: `Está em vigor um aviso ${LEVEL[w.level]?.pt ?? ""} do IPMA: ${warningWord(w.type, "pt")}, ${AREA[w.areaId]?.pt ?? w.area}.`, en: `An IPMA ${LEVEL[w.level]?.en ?? ""} warning is in force: ${warningWord(w.type, "en")}, ${AREA[w.areaId]?.en ?? w.area}.` })[l]);
    out.push({ id: `warning-${w.areaId}-${w.type}`, topics: ["warnings", "weather"], weight: { yellow: 80, orange: 95, red: 100 }[w.level], sources: ["ipma-warnings"], lat: null, lon: null, title: text, fact: text, why: null, tip: null, ask: tri("Что известно о предупреждении?", "O que se sabe sobre o aviso?", "What do we know about the warning?") });
  }

  // Сухие вершины над сырым слоем: признак инверсии пассатного воздуха.
  const high = main.filter((s) => s.h >= 1200 && s.humidity != null).sort((a, b) => a.humidity! - b.humidity!)[0];
  const mid = main.filter((s) => s.h >= 350 && s.h < 1150 && s.humidity != null).sort((a, b) => b.humidity! - a.humidity!)[0];
  if (high && mid && high.humidity! <= 60 && mid.humidity! >= 85)
    out.push({
      id: "dry-summits", topics: ["weather"], weight: 70, sources: obs, lat: high.lat, lon: high.lon,
      title: tri("Вершины, похоже, выше облаков", "Os cumes parecem estar acima das nuvens", "The summits seem to be above the cloud"),
      ask: tri("Почему на вершинах сухо, а ниже влажно?", "Porque é que os cumes estão secos e mais abaixo está húmido?", "Why are the summits dry while it is humid lower down?"),
      fact: each((l, n) => ({ ru: `На станции ${name(high, l)}, ${n(high.h)} м, влажность ${n(high.humidity!)} %, а ниже, на станции ${name(mid, l)}, ${n(mid.h)} м, уже ${n(mid.humidity!)} %.`, pt: `Na estação ${name(high, l)}, a ${n(high.h)} m, a humidade é de ${n(high.humidity!)} %, e mais abaixo, em ${name(mid, l)}, a ${n(mid.h)} m, já é de ${n(mid.humidity!)} %.`, en: `At ${name(high, l)}, ${n(high.h)} m up, humidity is ${n(high.humidity!)} %, while lower down at ${name(mid, l)}, ${n(mid.h)} m, it is ${n(mid.humidity!)} %.` })[l]),
      why: tri("Похоже, сырой воздух с океана и облака остались внизу, а вершины стоят в сухом воздухе над ними.", "Tudo indica que o ar húmido do oceano e as nuvens ficaram em baixo, e que os cumes estão no ar seco por cima.", "It looks as if the moist ocean air and the cloud have stayed below, leaving the summits in dry air above."),
      tip: tri("Если внизу пасмурно, солнце вероятнее искать наверху.", "Se em baixo estiver encoberto, é mais provável encontrar sol lá em cima.", "If it is overcast below, the sun is more likely higher up."),
    });

  // Юг против севера на небольшой высоте.
  const low = main.filter((s) => s.h < 420 && s.temperature != null);
  const north = low.filter((s) => s.lat > 32.79 && s.lon > -17.22);
  const south = low.filter((s) => s.lat < 32.7 && s.lon < -16.82);
  if (north.length >= 2 && south.length >= 2) {
    const tn = mean(north.map((s) => s.temperature!));
    const ts = mean(south.map((s) => s.temperature!));
    const trade = now.filter((s) => (s.windSpeed ?? 0) >= 2 && ["С", "СВ", "В"].includes(s.windDir ?? "")).length >= 3;
    if (ts - tn >= 1.5)
      out.push({
        id: "warm-south", topics: ["weather"], weight: 45 + (ts - tn) * 3, sources: obs, lat: 32.66, lon: -16.95,
        title: each((l, n) => ({ ru: `На юге теплее, чем на севере, на ${n(ts - tn, 0)} °C`, pt: `O sul está ${n(ts - tn, 0)} °C mais quente do que o norte`, en: `The south is ${n(ts - tn, 0)} °C warmer than the north` })[l]),
        ask: tri("Почему на юге теплее, чем на севере?", "Porque é que o sul está mais quente do que o norte?", "Why is the south warmer than the north?"),
        fact: each((l, n) => ({ ru: `На южном берегу в среднем ${n(ts, 1)} °C, на северном ${n(tn, 1)} °C.`, pt: `Na costa sul a média é de ${n(ts, 1)} °C, na costa norte de ${n(tn, 1)} °C.`, en: `The south coast averages ${n(ts, 1)} °C, the north coast ${n(tn, 1)} °C.` })[l]),
        why: trade ? tri("Ветер идёт с северо-востока, горы задерживают принесённые им облака, и югу достаётся больше солнца.", "O vento sopra de nordeste, as montanhas travam as nuvens que ele traz e o sul recebe mais sol.", "The wind comes from the north-east, the mountains hold back the cloud it carries, and the south gets more sun.") : null,
        tip: null,
      });
  }

  // Самое ветреное и самое тихое место.
  const windy = [...now].filter((s) => s.windSpeed != null).sort((a, b) => b.windSpeed! - a.windSpeed!);
  const top = windy[0];
  const calm = windy.filter((s) => islandOf(s.lat, s.lon) === "madeira").at(-1);
  if (top && calm && top.windSpeed! >= 7 && calm.windSpeed! <= 2.5)
    out.push({
      id: "wind-contrast", topics: ["weather"], weight: 40 + top.windSpeed!, sources: obs, lat: top.lat, lon: top.lon,
      title: each((l, n) => ({ ru: `${name(top, l)}: ветер ${n(top.windSpeed!)} м/с, а в ${name(calm, l)} тихо`, pt: `${name(top, l)}: vento a ${n(top.windSpeed!)} m/s, e em ${name(calm, l)} calma`, en: `${name(top, l)}: wind ${n(top.windSpeed!)} m/s, yet calm at ${name(calm, l)}` })[l]),
      ask: tri("Почему в одних местах ветрено, а в других тихо?", "Porque é que há vento nuns sítios e calma noutros?", "Why is it windy in some places and calm in others?"),
      fact: each((l, n) => ({ ru: `На станции ${name(top, l)} ветер ${n(top.windSpeed!)} м/с, а на станции ${name(calm, l)} всего ${n(calm.windSpeed!, 1)} м/с.`, pt: `Na estação ${name(top, l)} o vento é de ${n(top.windSpeed!)} m/s, e em ${name(calm, l)} de apenas ${n(calm.windSpeed!, 1)} m/s.`, en: `The wind is ${n(top.windSpeed!)} m/s at ${name(top, l)} and only ${n(calm.windSpeed!, 1)} m/s at ${name(calm, l)}.` })[l]),
      why: tri("Горы прикрывают подветренный берег, а открытые мысы и маленькие острова принимают ветер целиком.", "As montanhas abrigam a costa a sotavento, enquanto os cabos e as ilhas pequenas apanham o vento em cheio.", "The mountains shelter the leeward coast, while capes and small islands take the full wind."),
      tip: null,
    });

  // Волна на севере и на юге.
  const sea = live["openmeteo-marine"].data ?? [];
  const sn = sea.find((m) => m.lat > 32.85 && m.lat < 32.95);
  const ss = sea.find((m) => m.lat > 32.55 && m.lat < 32.65 && m.lon < -16.8);
  if (sn?.waveHeight && ss?.waveHeight && sn.waveHeight / ss.waveHeight >= 1.4 && sn.waveHeight >= 1) {
    const from = sn.waveDir == null ? null : FROM[compass(sn.waveDir)];
    out.push({
      id: "swell", topics: ["sea"], weight: 48, sources: ["openmeteo-marine"], lat: sn.lat, lon: sn.lon,
      title: each((l, n) => ({ ru: `На севере волна ${n(sn.waveHeight!, 1)} м, на юге ${n(ss.waveHeight!, 1)} м`, pt: `A norte ondas de ${n(sn.waveHeight!, 1)} m, a sul ${n(ss.waveHeight!, 1)} m`, en: `Waves of ${n(sn.waveHeight!, 1)} m in the north, ${n(ss.waveHeight!, 1)} m in the south` })[l]),
      ask: tri("Почему на севере волны выше?", "Porque é que as ondas são maiores a norte?", "Why are the waves higher in the north?"),
      fact: each((l, n) => ({ ru: `По расчёту модели, у северного берега волна ${n(sn.waveHeight!, 1)} м, у южного ${n(ss.waveHeight!, 1)} м.`, pt: `Segundo o modelo, a onda é de ${n(sn.waveHeight!, 1)} m na costa norte e de ${n(ss.waveHeight!, 1)} m na costa sul.`, en: `By the model, waves are ${n(sn.waveHeight!, 1)} m off the north coast and ${n(ss.waveHeight!, 1)} m off the south.` })[l]),
      why: from ? { ru: `Волны идут ${from.ru}, и остров закрывает от них южный берег.`, pt: `As ondas vêm ${from.pt}, e a ilha abriga a costa sul.`, en: `The swell comes ${from.en}, and the island shelters the south coast from it.` } : null,
      tip: tri("Для купания южный берег сейчас спокойнее, но проверьте предупреждения IPMA и флаги на пляже.", "Para nadar, a costa sul está agora mais calma, mas confirme os avisos do IPMA e as bandeiras na praia.", "For swimming the south coast is calmer now, but check the IPMA warnings and the beach flags."),
    });
  }

  // История наблюдений: давление за три часа и температура сутки назад.
  if (now.length) {
    const rows = await db
      .select()
      .from(observations)
      .where(and(inArray(observations.stationId, now.map((s) => s.id)), gte(observations.observedAt, new Date(newest - 26 * 3600e3))));
    const past = (id: string, hours: number) => rows.find((r) => r.stationId === id && Math.abs(newest - hours * 3600e3 - +r.observedAt) < 60000);
    const dp = now.flatMap((s) => {
      const p = past(s.id, 3)?.pressure;
      return s.pressure != null && p != null ? [s.pressure - p] : [];
    });
    if (dp.length >= 3) {
      const d = dp.sort((a, b) => a - b)[dp.length >> 1];
      // Суточный ход давления в этих широтах около 1,5 гПа, меньшие сдвиги ни о чём не говорят.
      if (Math.abs(d) >= 2.2)
        out.push({
          id: "pressure", topics: ["weather"], weight: 60, sources: obs, lat: null, lon: null,
          title: each((l, n) => ({ ru: `Давление ${d < 0 ? "упало" : "выросло"} на ${n(Math.abs(d), 1)} гПа за 3 часа`, pt: `A pressão ${d < 0 ? "desceu" : "subiu"} ${n(Math.abs(d), 1)} hPa em 3 horas`, en: `Pressure has ${d < 0 ? "fallen" : "risen"} ${n(Math.abs(d), 1)} hPa in 3 hours` })[l]),
          ask: tri("Что значит изменение давления?", "O que significa a mudança de pressão?", "What does the pressure change mean?"),
          fact: each((l, n) => ({ ru: `За 3 часа давление ${d < 0 ? "упало" : "выросло"} на ${n(Math.abs(d), 1)} гПа.`, pt: `Em 3 horas a pressão ${d < 0 ? "desceu" : "subiu"} ${n(Math.abs(d), 1)} hPa.`, en: `Over 3 hours the pressure has ${d < 0 ? "fallen" : "risen"} by ${n(Math.abs(d), 1)} hPa.` })[l]),
          why: d < 0 ? tri("Так часто приближается ненастье, но одного давления мало для прогноза.", "É muitas vezes sinal de mau tempo a chegar, mas a pressão sozinha não chega para prever.", "That often precedes bad weather, but pressure alone is not enough for a forecast.") : null,
          tip: null,
        });
    }
    const shift = now
      .flatMap((s) => {
        const p = past(s.id, 24)?.temperature;
        return s.temperature != null && p != null ? [{ s, d: s.temperature - p }] : [];
      })
      .sort((a, b) => Math.abs(b.d) - Math.abs(a.d))[0];
    if (shift && Math.abs(shift.d) >= 3)
      out.push({
        id: "day-shift", topics: ["weather"], weight: 42 + Math.abs(shift.d), sources: obs, lat: shift.s.lat, lon: shift.s.lon,
        title: each((l, n) => ({ ru: `${name(shift.s, l)}: на ${n(Math.abs(shift.d), 0)} °C ${shift.d < 0 ? "холоднее" : "теплее"}, чем вчера`, pt: `${name(shift.s, l)}: ${n(Math.abs(shift.d), 0)} °C mais ${shift.d < 0 ? "frio" : "quente"} do que ontem`, en: `${name(shift.s, l)}: ${n(Math.abs(shift.d), 0)} °C ${shift.d < 0 ? "colder" : "warmer"} than yesterday` })[l]),
        ask: tri("Что изменилось со вчерашнего дня?", "O que mudou desde ontem?", "What has changed since yesterday?"),
        fact: each((l, n) => ({ ru: `На станции ${name(shift.s, l)} сейчас ${n(shift.s.temperature!, 1)} °C, это на ${n(Math.abs(shift.d), 1)} °C ${shift.d < 0 ? "холоднее" : "теплее"}, чем в этот же час вчера.`, pt: `Na estação ${name(shift.s, l)} estão ${n(shift.s.temperature!, 1)} °C, ${n(Math.abs(shift.d), 1)} °C ${shift.d < 0 ? "abaixo" : "acima"} da mesma hora de ontem.`, en: `${name(shift.s, l)} reads ${n(shift.s.temperature!, 1)} °C, ${n(Math.abs(shift.d), 1)} °C ${shift.d < 0 ? "colder" : "warmer"} than at this hour yesterday.` })[l]),
        why: null, tip: null,
      });
  }

  const wet = now.filter((s) => (s.rain ?? 0) >= 0.2).sort((a, b) => b.rain! - a.rain!);
  if (wet.length)
    out.push({
      id: "rain", topics: ["weather"], weight: 55 + Math.min(20, wet[0].rain! * 3), sources: obs, lat: wet[0].lat, lon: wet[0].lon,
      title: each((l) => ({ ru: `Дождь: ${wet.slice(0, 2).map((s) => name(s, l)).join(", ")}`, pt: `Chuva: ${wet.slice(0, 2).map((s) => name(s, l)).join(", ")}`, en: `Rain: ${wet.slice(0, 2).map((s) => name(s, l)).join(", ")}` })[l]),
      ask: tri("Где сейчас идёт дождь?", "Onde está a chover agora?", "Where is it raining now?"),
      fact: each((l, n) => ({ ru: `За последний час дождь отмечен на ${wet.length} ${many(wet.length, "станции", "станциях", "станциях")}, больше всего на ${name(wet[0], l)}: ${n(wet[0].rain!, 1)} мм.`, pt: `Na última hora choveu em ${wet.length} ${wet.length === 1 ? "estação" : "estações"}, sobretudo em ${name(wet[0], l)}: ${n(wet[0].rain!, 1)} mm.`, en: `Rain was recorded at ${wet.length} ${wet.length === 1 ? "station" : "stations"} in the last hour, most at ${name(wet[0], l)}: ${n(wet[0].rain!, 1)} mm.` })[l]),
      why: null, tip: null,
    });

  const dust = Math.max(0, ...(live["openmeteo-air"].data ?? []).map((a) => a.dust ?? 0));
  if (dust >= 40)
    out.push({
      id: "dust", topics: ["air", "weather"], weight: 65, sources: ["openmeteo-air"], lat: null, lon: null,
      title: each((l, n) => ({ ru: `В воздухе много пыли: ${n(dust)} мкг/м³`, pt: `Muita poeira no ar: ${n(dust)} µg/m³`, en: `Dusty air: ${n(dust)} µg/m³` })[l]),
      ask: tri("Откуда в воздухе пыль?", "De onde vem a poeira no ar?", "Where is the dust coming from?"),
      fact: each((l, n) => ({ ru: `Модель показывает ${n(dust)} мкг/м³ пыли в воздухе.`, pt: `O modelo indica ${n(dust)} µg/m³ de poeira no ar.`, en: `The model shows ${n(dust)} µg/m³ of dust in the air.` })[l]),
      why: tri("Скорее всего, это пыль из Сахары, её приносит восточный ветер.", "É provável que seja poeira do Saara, trazida pelo vento de leste.", "It is probably Saharan dust carried by an easterly wind."), tip: null,
    });

  const quakes = live["ipma-seismic"].data ?? [];
  const strongest = [...quakes].filter((q) => q.magnitude != null).sort((a, b) => b.magnitude! - a.magnitude!)[0];
  if (strongest)
    out.push({
      id: "quakes", topics: ["quakes"], weight: strongest.magnitude! >= 3 ? 72 : 30, sources: ["ipma-seismic"], lat: strongest.lat, lon: strongest.lon,
      title: each((l) => ({ ru: `${quakes.length} ${many(quakes.length, "землетрясение", "землетрясения", "землетрясений")} за 30 дней`, pt: `${quakes.length} sismos em 30 dias`, en: `${quakes.length} earthquakes in 30 days` })[l]),
      ask: tri("Что известно о последних землетрясениях?", "O que se sabe sobre os últimos sismos?", "What do we know about the recent earthquakes?"),
      fact: each((l, n) => ({ ru: `За 30 дней рядом с островами ${many(quakes.length, "записано", "записаны", "записано")} ${quakes.length} ${many(quakes.length, "землетрясение", "землетрясения", "землетрясений")}, самое сильное ${day(strongest.time, l)}, магнитуда ${n(strongest.magnitude!, 1)}.`, pt: `Em 30 dias foram registados ${quakes.length} sismos perto das ilhas, o mais forte a ${day(strongest.time, l)}, de magnitude ${n(strongest.magnitude!, 1)}.`, en: `${quakes.length} earthquakes were recorded near the islands in 30 days, the strongest on ${day(strongest.time, l)}, magnitude ${n(strongest.magnitude!, 1)}.` })[l]),
      why: strongest.magnitude! < 3 ? tri("Такие слабые толчки люди обычно не чувствуют.", "Sismos tão fracos normalmente não são sentidos.", "Tremors this weak are not usually felt.") : null,
      tip: null,
    });

  return out.sort((a, b) => b.weight - a.weight);
}
