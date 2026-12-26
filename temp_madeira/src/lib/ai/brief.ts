import { haversine, islandOf } from "@/lib/geo/util";
import type { StationReading } from "@/lib/types";
import type { Lang } from "@/lib/voice/lang";
import type { Evidence } from "./evidence";
import type { Topic } from "./insights";
import { clock, dateLong, day, fmt, km, many, placeName, stationName, tri, weatherWord, WIND, type Tri } from "./phrases";
import { changesSince, discoveriesSince, lastBriefed } from "@/lib/knowledge/graph";

/**
 * Прямые вопросы об измерениях не требуют языковой модели: ответ составляется из данных сразу, на трёх языках.
 * Для остальных вопросов отсюда берутся первые предложения, пока модель готовит продолжение.
 */
export type Intent =
  | "hello" | "thanks" | "who" | "hear" | "overview" | "weather" | "forecast" | "sea" | "warnings" | "quakes" | "flights" | "air" | "height" | "why" | "place" | "changes" | "knowledge" | "learned" | "explore" | "findings" | "sim";

const at = (s: string) => new RegExp(`(?<!\\p{L})(?:${s})`, "iu");
const RULES: [Intent, RegExp][] = [
  ["hello", /^\s*(?:привет|здравствуй|добр(?:ый|ое|ого)\s+(?:день|вечер|утро)|ол[аá]|olá|bom dia|boa (?:tarde|noite)|hello|hi|hey|good (?:morning|evening|afternoon))/iu],
  ["thanks", /^\s*(?:спасибо|благодарю|obrigad|thank)/iu],
  ["who", at("кто ты|ты кто|как тебя зовут|что ты умеешь|расскажи о себе|quem és|como te chamas|o que sabes fazer|fala de ti|who are you|what(?:'s| is) your name|what can you do|about yourself")],
  ["hear", at("слышишь|меня слышно|ouves-me|estás a ouvir|me ouves|can you hear|do you hear")],
  ["overview", at("(?:что|чего)\\s+(?:\\p{L}+\\s+){0,2}(?:происходит|творится|нового|интересного|делается)|обстановк|какие новости|o que (?:é que )?(?:se passa|está a acontecer|acontece|há de novo)|novidades|como (?:está a ilha|estão as coisas)|what(?:'s| is) (?:\\p{L}+ )?(?:happening|going on|new)|overview")],
  ["weather", at("погод|температур|тепл|холод|жарк|градус|вет(?:ер|р)|дожд|осадк|влажн|солн|облак|облач|пасмурн|weather|temperatur|warm|cold|hot|wind|rain|humid|sunn|cloud|tempo|vento|chuva|chove|chover|calor|frio|húmid|nuve|nublad")],
  ["forecast", at("завтра|послезавтра|прогноз|выходн|amanhã|previs|fim de semana|tomorrow|forecast|weekend")],
  ["sea", at("мор[еяюё](?!\\p{L})|океан|волн|купа|прибо|с[её]рф|sea(?!\\p{L})|ocean|wave|swim|surf|swell|mar(?!\\p{L})|ondas?(?!\\p{L})|ondulação|nadar|banho")],
  ["warnings", at("предупрежд|опасн|безопасн|угроз|warning|danger|alert|safe|aviso|perig|segur")],
  ["quakes", at("землетр|сейсм|толчк|earthquake|seism|quake|tremor|sismo|terramoto|sísm")],
  ["flights", at("самол[её]т|рейс|полёт|plane|flight|aircraft|avi(?:ão|ões)|voos?(?!\\p{L})")],
  ["air", at("качеств\\p{L}* воздух|пыл[ьи]|воздух|air quality|dust|pollut|qualidade do ar|poeira")],
  ["height", at("высот|высок|height|elevation|how high|how tall|altitude|altura")],
  ["why", at("почему|отчего|зачем|как так|из-за чего|объясни|why|how come|explain|what causes|porqu[eê]|por que|explica")],
  ["changes", at("измени|поменял|правк|change|mudou|mudança|alteraç")],
  ["sim", at("что будет,? если|что будет при|что произойд[её]т|сценари|смоделир|симулир|просчита|посчитай|если закро|перекро|закроют|паводок|затопит|подтоп|сильн\\p{L}* осадк|ливн\\p{L}*|засух|солнечн\\p{L}* (?:энерг|электрост|панел|площад|электр)|пожарн\\p{L}* (?:опасн|риск)|what if|scenario|simulate|model (?:a |the )?(?:flood|drought|scenario)|flood risk|drought risk|road closure|close the road|solar potential|fire risk|cenário|simula|cheia|inunda|seca|energia solar|encerramento|risco de incêndio")],
  ["explore", at("исследуй|исследовать|исследуйте|проведи исследование|изучи|разведай|explore|survey|investigate|investiga|explora|pesquisa")],
  ["findings", at("какие (?:у тебя |ты )?(?:открыти|находк)|что (?:ты )?(?:открыл|наш[её]л|обнаружил)|(?:твои|ваши|последние|все) (?:открытия|находки)|discoveries|findings|descobertas|achados")],
  ["learned", at("что нового|что (?:ты )?(?:уже )?(?:узнал|выяснил|открыл)|чему (?:ты )?научил|новое о |новости о |what(?:'s| is) new|what have you (?:learned|found)|what did you (?:learn|find)|o que (?:há de )?novo|o que (?:é que )?(?:aprendeste|descobriste)|novidades (?:sobre|d[aeo])")],
  ["knowledge", at("истори|открыл|открыт|когда|кто|назва|легенд|левад|лаурисилв|лес|вин[оау](?!\\p{L})|птиц|растен|животн|вулкан|люд|жител|history|discover|who|when|named|legend|levada|forest|laurisilva|wine|bird|plant|animal|volcan|people|históri|descobri|quem|quando|lenda|floresta|vinho|aves|vulc|pessoas")],
  ["place", at("что это|где (?:я|мы|это|находится)|расскажи|опиши|покажи|what is this|where|tell me about|describe|show me|o que é|onde|fala|conta|mostra|descreve")],
];
export function intentsOf(q: string): Set<Intent> {
  return new Set(RULES.filter(([, re]) => re.test(q)).map(([i]) => i));
}
const DATA: Intent[] = ["weather", "forecast", "sea", "warnings", "quakes", "flights", "air"];
const OPEN: Intent[] = ["why", "overview", "knowledge", "changes"];

/** Фраза с языком: факт из статьи на португальском произносится португальским голосом. */
export interface Seg {
  text: string;
  lang: Lang;
}

export interface Brief {
  /** Произносится сразу. */
  opening: (string | Seg)[];
  /** Что ещё можно сказать по данным, если модель недоступна. */
  rest: (string | Seg)[];
  /** Вопрос закрыт измерениями, модель не нужна. */
  complete: boolean;
}

const pick = (t: Tri, l: Lang) => t[l];

/** Вопрос «что нового»: отвечаем только тем, что сохранено при обходах, с датами и источниками. Модель не нужна. */
async function learnedBrief(e: Evidence, lang: Lang): Promise<Brief> {
  const L = (ru: string, pt: string, en: string) => tri(ru, pt, en)[lang];
  const before = await lastBriefed(e.workspace);
  const since = before ?? new Date(Date.now() - 14 * 864e5);
  const { rows, total } = await discoveriesSince(since, 6);
  const changes = await changesSince(since, 2);
  const segs: (string | Seg)[] = [];
  if (total) {
    segs.push(
      before
        ? L(`С вашего последнего вопроса я узнал ${total} ${many(total, "новое сведение", "новых сведения", "новых сведений")}.`, `Desde a sua última pergunta descobri ${total} ${total === 1 ? "dado novo" : "dados novos"}.`, `Since your last question I learned ${total} new ${total === 1 ? "fact" : "facts"}.`)
        : L(`Обходы за последние две недели принесли ${total} ${many(total, "сведение", "сведения", "сведений")}.`, `Nas últimas duas semanas de pesquisa descobri ${total} ${total === 1 ? "dado novo" : "dados novos"}.`, `In the last two weeks of research I learned ${total} new ${total === 1 ? "fact" : "facts"}.`),
    );
    for (const f of rows) {
      const c = e.cite(f.sourceId, f.observedAt.toISOString(), { name: f.sourceName, url: f.sourceUrl });
      const how = f.status === "baseline" ? L("впервые", "pela primeira vez", "for the first time") : L("обновлено", "atualizado", "updated");
      segs.push({ text: `${f.text} (${dateLong(f.observedAt, lang)}, ${how}) [${c}].`, lang: f.lang as Lang });
    }
  } else segs.push(L("С вашего последнего вопроса новых сведений от обходов не было.", "Desde a sua última pergunta os percursos de pesquisa não trouxeram dados novos.", "Since your last question the research rounds brought no new facts."));
  for (const ch of changes) segs.push({ text: `${ch.title}. [${e.cite(ch.sourceId, ch.occurredAt.toISOString())}].`, lang: "ru" });
  return { opening: segs.slice(0, 1), rest: segs.slice(1), complete: true };
}

export async function compose(e: Evidence, question: string, lang: Lang, want: Set<Intent>): Promise<Brief> {
  if (want.has("learned")) return learnedBrief(e, lang);
  const live = await e.liveData();
  const t = e.territory;
  const wide = t.kind === "archipelago" || t.kind === "island";
  const f = (v: number, d = 0) => fmt(v, d, lang);
  const L = (ru: string, pt: string, en: string) => tri(ru, pt, en)[lang];

  // ---------- отдельные предложения ----------

  const stations = live["ipma-observations"].data ?? [];
  const co = () => e.cite("ipma-observations", live["ipma-observations"].dataTime);
  const base = t.kind === "archipelago" ? { lat: 32.648, lon: -16.888 } : t;
  const near = stations
    .filter((s) => s.temperature != null && (t.kind !== "island" || islandOf(s.lat, s.lon) === t.id))
    .map((s) => ({ s, d: haversine(base.lat, base.lon, s.lat, s.lon) }))
    .sort((a, b) => a.d - b.d)[0];

  const wind = (s: StationReading) =>
    s.windSpeed == null ? null : s.windSpeed < 1 ? L("почти безветренно", "quase sem vento", "almost no wind") : L(`${s.windDir ? `${WIND[s.windDir].ru} ` : ""}ветер ${f(s.windSpeed)} м/с`, `vento ${s.windDir ? `${WIND[s.windDir].pt} ` : ""}a ${f(s.windSpeed)} m/s`, `a ${s.windDir ? `${WIND[s.windDir].en} ` : ""}wind of ${f(s.windSpeed)} m/s`);
  const rain = (s: StationReading) =>
    s.rain == null ? null : s.rain < 0.1 ? L("без дождя", "sem chuva", "no rain") : L(`за час выпало ${f(s.rain, 1)} мм дождя`, `${f(s.rain, 1)} mm de chuva na última hora`, `${f(s.rain, 1)} mm of rain in the last hour`);
  const station = () => {
    if (!near) return L("Метеостанции IPMA сейчас не отвечают, погоду сказать не могу.", "As estações do IPMA não respondem agora, por isso não sei dizer o tempo.", "The IPMA stations are not responding, so I cannot tell you the weather.");
    const { s, d } = near;
    const far = !wide && d > 2500 ? L(`, в ${km(d, lang)} отсюда,`, `, a ${km(d, lang)} daqui,`, `, ${km(d, lang)} from here,`) : "";
    const more = [wind(s), rain(s)].filter(Boolean).join(", ");
    const stale = Date.now() - +new Date(s.observedAt) > 3 * 3600e3 ? L(` Измерение старое, от ${clock(new Date(s.observedAt))}.`, ` A medição é antiga, das ${clock(new Date(s.observedAt))}.`, ` That reading is old, from ${clock(new Date(s.observedAt))}.`) : "";
    return L(`На станции ${stationName(s.name, lang)}${far} ${f(s.temperature!)} °C${more && `, ${more}`} [${co()}].`, `Na estação ${stationName(s.name, lang)}${far} estão ${f(s.temperature!)} °C${more && `, ${more}`} [${co()}].`, `The ${stationName(s.name, lang)} station${far} reads ${f(s.temperature!)} °C${more && `, with ${more}`} [${co()}].`) + stale;
  };
  const strongest = () => {
    const s = stations.filter((x) => x.windSpeed != null && (t.kind !== "island" || islandOf(x.lat, x.lon) === t.id)).sort((a, b) => b.windSpeed! - a.windSpeed!)[0];
    if (!s || s.id === near?.s.id) return null;
    const w = `${f(s.windSpeed!)} ${lang === "ru" ? "м/с" : "m/s"}`;
    return L(`Сильнее всего дует на станции ${stationName(s.name, lang)}: ${w} [${co()}].`, `O vento mais forte sopra na estação ${stationName(s.name, lang)}: ${w} [${co()}].`, `The strongest wind is at ${stationName(s.name, lang)}: ${w} [${co()}].`);
  };
  const extremes = () => {
    const s = stations.filter((x) => x.temperature != null).sort((a, b) => b.temperature! - a.temperature!);
    if (s.length < 3) return null;
    const [hot, cold] = [s[0], s[s.length - 1]];
    return L(`Теплее всего на станции ${stationName(hot.name, lang)}, ${f(hot.temperature!)} °C, холоднее всего на ${stationName(cold.name, lang)}, ${f(cold.temperature!)} °C [${co()}].`, `O sítio mais quente é ${stationName(hot.name, lang)}, com ${f(hot.temperature!)} °C, e o mais frio ${stationName(cold.name, lang)}, com ${f(cold.temperature!)} °C [${co()}].`, `The warmest station is ${stationName(hot.name, lang)} at ${f(hot.temperature!)} °C, the coldest ${stationName(cold.name, lang)} at ${f(cold.temperature!)} °C [${co()}].`);
  };
  const sea = () => {
    const d = live["openmeteo-marine"].data;
    if (!d?.length) return L("Данные о море сейчас недоступны.", "Os dados do mar não estão disponíveis agora.", "Sea data is unavailable right now.");
    const c = e.cite("openmeteo-marine", live["openmeteo-marine"].dataTime);
    const model = L("Это расчёт модели, а не измерение.", "É um cálculo de modelo, não uma medição.", "That is a model estimate, not a measurement.");
    if (t.kind === "archipelago" || (t.kind === "island" && t.id === "madeira")) {
      const north = d.find((m) => m.lat > 32.85 && m.lat < 32.95);
      const south = d.find((m) => m.lat > 32.55 && m.lat < 32.65 && m.lon < -16.8);
      if (north?.waveHeight != null && south?.waveHeight != null) {
        const water = south.sst == null ? "" : L(`, вода ${f(south.sst)} °C`, `, com a água a ${f(south.sst)} °C`, `, with water at ${f(south.sst)} °C`);
        return `${L(`Волна у северного берега ${f(north.waveHeight, 1)} м, у южного ${f(south.waveHeight, 1)} м${water}`, `As ondas têm ${f(north.waveHeight, 1)} m na costa norte e ${f(south.waveHeight, 1)} m na costa sul${water}`, `Waves are ${f(north.waveHeight, 1)} m off the north coast and ${f(south.waveHeight, 1)} m off the south${water}`)} [${c}]. ${model}`;
      }
    }
    const m = [...d].sort((a, b) => haversine(t.lat, t.lon, a.lat, a.lon) - haversine(t.lat, t.lon, b.lat, b.lon))[0];
    if (m.waveHeight == null) return L("Для этого места модель моря не даёт значений.", "Para este sítio o modelo do mar não dá valores.", "The sea model has no value for this spot.");
    const water = m.sst == null ? "" : L(`, вода ${f(m.sst)} °C`, `, com a água a ${f(m.sst)} °C`, `, with water at ${f(m.sst)} °C`);
    return `${L(`Волна поблизости ${f(m.waveHeight, 1)} м${water}`, `As ondas aqui perto têm ${f(m.waveHeight, 1)} m${water}`, `Waves nearby are ${f(m.waveHeight, 1)} m${water}`)} [${c}]. ${model}`;
  };
  const warnings = () => {
    const d = live["ipma-warnings"].data;
    if (!d) return L("Предупреждения IPMA сейчас недоступны, проверьте их на сайте службы.", "Os avisos do IPMA não estão disponíveis agora; confirme-os no site do instituto.", "IPMA warnings are unavailable right now; please check their site.");
    const c = e.cite("ipma-warnings");
    if (!d.length) return L(`Предупреждений IPMA для архипелага сейчас нет [${c}].`, `Não há avisos do IPMA para o arquipélago [${c}].`, `There are no IPMA warnings for the archipelago [${c}].`);
    return e.found.filter((x) => x.topics[0] === "warnings").slice(0, 3).map((x) => `${pick(x.fact, lang).replace(/\.$/, "")} [${c}].`).join(" ");
  };
  const forecast = () => {
    const d = live["ipma-forecast"].data;
    if (!d?.length) return L("Прогноз IPMA сейчас недоступен.", "A previsão do IPMA não está disponível agora.", "The IPMA forecast is unavailable right now.");
    const c = e.cite("ipma-forecast", live["ipma-forecast"].dataTime);
    const ps = islandOf(t.lat, t.lon) === "porto-santo";
    const mine = d.filter((x) => x.place === (ps ? "Порту-Санту" : "Фуншал"));
    const q = question.toLowerCase();
    const list = /послезавтра|depois de amanhã|day after tomorrow/.test(q) ? mine.slice(2, 3) : /завтра|amanhã|tomorrow/.test(q) ? mine.slice(1, 2) : mine.slice(1, 3);
    const where = ps ? tri("Порту-Санту", "Porto Santo", "Porto Santo")[lang] : tri("Фуншале", "Funchal", "Funchal")[lang];
    return list
      .map((x) => L(`${day(`${x.date}T12:00:00Z`, lang)} в ${where}, по прогнозу IPMA, от ${f(x.tMin)} до ${f(x.tMax)} °C, ${weatherWord(x.weather, lang)}, вероятность дождя ${f(x.rainProb)} % [${c}].`, `Para ${day(`${x.date}T12:00:00Z`, lang)}, o IPMA prevê em ${where} entre ${f(x.tMin)} e ${f(x.tMax)} °C, ${weatherWord(x.weather, lang)}, com ${f(x.rainProb)} % de probabilidade de chuva [${c}].`, `For ${day(`${x.date}T12:00:00Z`, lang)} IPMA forecasts ${f(x.tMin)} to ${f(x.tMax)} °C in ${where}, ${weatherWord(x.weather, lang)}, with a ${f(x.rainProb)} % chance of rain [${c}].`))
      .join(" ");
  };
  const quakes = () => {
    const d = live["ipma-seismic"].data;
    if (!d) return L("Каталог землетрясений сейчас недоступен.", "O catálogo sísmico não está disponível agora.", "The earthquake catalogue is unavailable right now.");
    const c = e.cite("ipma-seismic", live["ipma-seismic"].dataTime);
    if (!d.length) return L(`За 30 дней рядом с островами землетрясений не записано [${c}].`, `Não há sismos registados perto das ilhas nos últimos 30 dias [${c}].`, `No earthquakes were recorded near the islands in the last 30 days [${c}].`);
    const q = d[0];
    const m = q.magnitude == null ? "" : L(`, магнитуда ${f(q.magnitude, 1)}`, `, de magnitude ${f(q.magnitude, 1)}`, `, magnitude ${f(q.magnitude, 1)}`);
    return L(`За 30 дней рядом с островами ${many(d.length, "записано", "записаны", "записано")} ${d.length} ${many(d.length, "землетрясение", "землетрясения", "землетрясений")}. Последнее ${day(q.time, lang)}${m}, на глубине ${f(q.depthKm)} км [${c}].`, `Em 30 dias foram registados ${d.length} sismos perto das ilhas. O último foi a ${day(q.time, lang)}${m}, a ${f(q.depthKm)} km de profundidade [${c}].`, `${d.length} earthquakes were recorded near the islands in 30 days. The latest was on ${day(q.time, lang)}${m}, ${f(q.depthKm)} km deep [${c}].`);
  };
  const flights = () => {
    const d = live["adsb-flights"].data;
    if (!d) return L("Данные о самолётах сейчас недоступны.", "Os dados dos aviões não estão disponíveis agora.", "Aircraft data is unavailable right now.");
    const c = e.cite("adsb-flights", live["adsb-flights"].dataTime);
    return d.length
      ? L(`Приёмники видят ${d.length} ${many(d.length, "самолёт", "самолёта", "самолётов")} в радиусе 300 км [${c}].`, `Os recetores veem ${d.length} ${d.length === 1 ? "avião" : "aviões"} num raio de 300 km [${c}].`, `Receivers see ${d.length} aircraft within 300 km [${c}].`)
      : L(`Сейчас приёмники не видят самолётов рядом [${c}].`, `De momento os recetores não veem aviões por perto [${c}].`, `Receivers see no aircraft nearby right now [${c}].`);
  };
  const air = () => {
    const a = [...(live["openmeteo-air"].data ?? [])].sort((x, y) => haversine(t.lat, t.lon, x.lat, x.lon) - haversine(t.lat, t.lon, y.lat, y.lon))[0];
    if (a?.aqi == null) return L("Данные о воздухе сейчас недоступны.", "Os dados do ar não estão disponíveis agora.", "Air data is unavailable right now.");
    const c = e.cite("openmeteo-air", live["openmeteo-air"].dataTime);
    const grade = a.aqi <= 20 ? tri("хороший", "bom", "good") : a.aqi <= 40 ? tri("неплохой", "razoável", "fair") : a.aqi <= 60 ? tri("средний", "moderado", "moderate") : tri("плохой", "mau", "poor");
    return L(`Воздух ${grade.ru}: европейский индекс ${f(a.aqi)}, пыли ${f(a.dust ?? 0)} мкг/м³. Это расчёт модели [${c}].`, `O ar está ${grade.pt}: índice europeu ${f(a.aqi)}, com ${f(a.dust ?? 0)} µg/m³ de poeira. É um cálculo de modelo [${c}].`, `The air is ${grade.en}: European index ${f(a.aqi)}, dust ${f(a.dust ?? 0)} µg/m³. That is a model estimate [${c}].`);
  };
  const place = () => {
    const nm = placeName(t, lang);
    if (t.kind === "archipelago") return null;
    if (t.kind === "island" || t.kind === "municipality") {
      const s = e.area;
      if (!s?.areaKm2) return null;
      const c = e.cite("irig-admin");
      const p = s.peaks[0];
      const top = p ? L(`, самая высокая названная вершина ${p.name}, ${f(p.elevation)} м`, `, com o ponto mais alto em ${p.name}, a ${f(p.elevation)} m`, `, with its highest named peak at ${p.name}, ${f(p.elevation)} m`) : "";
      return L(`${nm}: площадь ${f(s.areaKm2, s.areaKm2 < 20 ? 1 : 0)} км²${top} [${c}${p ? `, ${e.cite("osm-geodata")}` : ""}].`, `${nm} tem ${f(s.areaKm2, s.areaKm2 < 20 ? 1 : 0)} km²${top} [${c}${p ? `, ${e.cite("osm-geodata")}` : ""}].`, `${nm} covers ${f(s.areaKm2, s.areaKm2 < 20 ? 1 : 0)} km²${top} [${c}${p ? `, ${e.cite("osm-geodata")}` : ""}].`);
    }
    const p = e.spot;
    if (!p || p.elevation == null) return null;
    if (!p.onLand) {
      const c = e.cite("terrain");
      return L(`Здесь океан, глубина около ${f(Math.max(0, -p.elevation))} м [${c}].`, `Aqui é oceano, com cerca de ${f(Math.max(0, -p.elevation))} m de profundidade [${c}].`, `This is open ocean, about ${f(Math.max(0, -p.elevation))} m deep [${c}].`);
    }
    const summit = p.nearest.peak?.id === t.id ? p.nearest.peak.elevation : null;
    const h = summit ?? p.elevation;
    const c = summit ? e.cite("osm-geodata") : e.cite("terrain");
    const adm = p.parish ? L(`, приход ${p.parish}, муниципалитет ${p.municipality}`, `, na freguesia de ${p.parish}, concelho de ${p.municipality}`, `, in the parish of ${p.parish}, municipality of ${p.municipality}`) : "";
    return L(`${nm}: ${f(h)} м над морем${adm} [${c}${p.parish ? `, ${e.cite("irig-admin")}` : ""}].`, `${nm} fica a ${f(h)} m de altitude${adm} [${c}${p.parish ? `, ${e.cite("irig-admin")}` : ""}].`, `${nm} lies ${f(h)} m above the sea${adm} [${c}${p.parish ? `, ${e.cite("irig-admin")}` : ""}].`);
  };
  const around = () => {
    const p = e.spot;
    const s = p?.nearest.settlement;
    const coast = p?.nearest.coastline;
    if (!p?.onLand || !s?.name || s.id === t.id) return null;
    const c = e.cite("osm-geodata");
    const sea = coast ? L(`, до берега ${km(coast.distanceM, lang)}`, `, e a costa a ${km(coast.distanceM, lang)}`, `, and the coast is ${km(coast.distanceM, lang)} away`) : "";
    return L(`Ближайшее селение ${s.name}, в ${km(s.distanceM, lang)}${sea} [${c}].`, `A povoação mais próxima é ${s.name}, a ${km(s.distanceM, lang)}${sea} [${c}].`, `The nearest settlement is ${s.name}, ${km(s.distanceM, lang)} off${sea} [${c}].`);
  };
  const finding = (topics: Topic[] | null, withFact = true) => {
    const here = t.kind === "archipelago" ? null : islandOf(t.lat, t.lon);
    const x = e.found.find((y) => y.topics[0] !== "warnings" && (!here || (y.lat != null && y.lon != null && islandOf(y.lat, y.lon) === here)) && (!topics || y.topics.some((k) => topics.includes(k))));
    if (!x) return [];
    const c = x.sources.map((s) => e.cite(s)).join(", ");
    return [withFact && `${pick(x.fact, lang).replace(/\.$/, "")} [${c}].`, x.why && pick(x.why, lang), x.tip && pick(x.tip, lang)].filter((s): s is string => !!s);
  };
  const article = () => {
    const a = e.articles[0];
    if (!a) return null;
    const c = e.citations.find((x) => x.url === a.url)?.n;
    const text = a.quote.replace(/\s*\([^)]*\)/g, "").split(/(?<=[.!?])\s+(?=\p{Lu})/u).reduce((t, x) => (t.length + x.length < 420 ? `${t} ${x}` : t), "").trim();
    if (!text) return null;
    return a.lang === lang ? `${L("В энциклопедии сказано так.", "A enciclopédia diz o seguinte.", "The encyclopedia puts it this way.")} ${text.replace(/[.\s]*$/, "")} [${c}].` : null;
  };

  // ---------- сборка ответа ----------

  const talk: Partial<Record<Intent, Tri>> = {
    who: tri("Я Мадейра, голос и разум цифрового двойника архипелага. Слежу за станциями, морем и картой, сопоставляю данные и объясняю, что из них следует. Чего не знаю, о том говорю прямо.", "Sou a Madeira, a voz e a mente do gémeo digital do arquipélago. Acompanho as estações, o mar e o mapa, cruzo os dados e explico o que significam. Quando não sei, digo-o.", "I am Madeira, the voice and mind of the archipelago's digital twin. I watch the stations, the sea and the map, compare the data and explain what it means. When I don't know, I say so."),
    hear: tri("Слышу хорошо.", "Ouço bem.", "I hear you well."),
    thanks: tri("Пожалуйста.", "De nada.", "You're welcome."),
    hello: tri("Здравствуйте. Я Мадейра. Назовите место или спросите, что сейчас происходит.", "Olá. Sou a Madeira. Diga um lugar ou pergunte o que está a acontecer.", "Hello. I am Madeira. Name a place, or ask what is happening right now."),
  };
  const data = DATA.filter((i) => want.has(i));
  const open = OPEN.some((i) => want.has(i));
  if (!data.length && !want.has("overview") && !want.has("why"))
    for (const k of ["who", "hear", "thanks", "hello"] as const) if (want.has(k) && question.split(/\s+/).length <= (k === "who" ? 9 : 5)) return { opening: [pick(talk[k]!, lang)], rest: [], complete: true };

  const keep = (list: (string | null | undefined)[]) => list.filter((s): s is string => !!s);
  if (want.has("overview")) {
    const now = L(`Сейчас ${clock(new Date())}.`, `São ${clock(new Date())}.`, `It is ${clock(new Date())}.`);
    return { opening: keep([`${now} ${station()}`, wide ? strongest() : around()]), rest: keep([...finding(null), sea(), warnings(), wide ? quakes() : null]), complete: false };
  }
  if (want.has("why")) {
    const topics: Topic[] = [...(want.has("sea") ? (["sea"] as const) : []), ...(want.has("weather") ? (["weather"] as const) : []), ...(want.has("quakes") ? (["quakes"] as const) : []), ...(want.has("air") ? (["air"] as const) : [])];
    const all = topics.length ? finding(topics) : [];
    return { opening: all.slice(0, 1), rest: keep([...all.slice(1), all.length ? null : article()]), complete: false };
  }
  if (data.length && !open) {
    const parts: (string | null)[] = [];
    // «Какая погода и что будет завтра» просит и измерение, и прогноз.
    const both = /сейчас|сегодня|\sи\s.*завтра|now|today|and .*tomorrow|agora|hoje|\se\s.*amanhã/i.test(question);
    if (want.has("weather") && (both || !want.has("forecast"))) {
      parts.push(station());
      if (t.kind === "archipelago") parts.push(strongest(), extremes());
      else parts.push(...finding(["weather"]).slice(0, 2));
    }
    if (want.has("forecast")) parts.push(forecast());
    if (want.has("sea")) parts.push(sea(), ...finding(["sea"], false));
    if (want.has("warnings")) parts.push(warnings());
    if (want.has("quakes")) parts.push(quakes(), ...finding(["quakes"], false));
    if (want.has("flights")) parts.push(flights());
    if (want.has("air")) parts.push(air());
    const list = keep(parts);
    return { opening: list.slice(0, 1), rest: list.slice(1), complete: true };
  }
  if (want.has("height") && !wide) {
    const p = place();
    if (p) return { opening: [p], rest: keep([around()]), complete: true };
  }
  if (!wide || (want.has("place") && t.kind === "island")) return { opening: want.has("knowledge") ? [] : keep([place()]), rest: keep([article(), around(), station()]), complete: false };
  return { opening: [], rest: keep([article()]), complete: false };
}
