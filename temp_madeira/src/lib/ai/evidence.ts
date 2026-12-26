import { and, asc, desc, eq, gte, sql } from "drizzle-orm";
import { db } from "@/db";
import { changeEvents, observations } from "@/db/schema";
import { listSources, liveBundle } from "@/lib/connectors/runtime";
import { encyclopedia, type Article } from "@/lib/connectors/wiki";
import { profile } from "@/lib/geo/dem";
import { areaStats, inspect, scopeOf, searchFeatures } from "@/lib/geo/service";
import { compass, DIR_FULL, haversine, islandOf, ISLANDS, KIND_LABEL, lineLength, SUBKIND_LABEL, WIND_FROM } from "@/lib/geo/util";
import type { AreaStats, Citation, EvidenceBlock, Inspection, LiveBundle, LiveId, SourceView, Territory } from "@/lib/types";
import type { Lang } from "@/lib/voice/lang";
import { findings, stationHeight, type Finding } from "./insights";
import { searchFacts } from "@/lib/knowledge/graph";
import { MADEIRA_TZ } from "./phrases";

const n = (v: number | null | undefined, d = 0) => (v == null ? "нет данных" : String(+v.toFixed(d)));
const km = (m: number) => (m < 1000 ? `${Math.round(m)} м` : `${(m / 1000).toFixed(1)} км`);
/** Время в фактах местное: на Мадейре, а не по Гринвичу. */
const when = (iso: string) => new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", timeZone: MADEIRA_TZ }).format(new Date(iso));

const KIND_WORDS: [RegExp, string][] = [
  [/вершин|пик(?!у)|горы|гору|peak|picos/, "peak"], [/левад|levada/, "levada"], [/пляж|beach|praia/, "beach"], [/больниц|госпитал|hospital/, "hospital"],
  [/порты|марин|паром|гаван|harbour|marina|ferry/, "port"], [/аэропорт|вертод|airport|aeroporto/, "airport"], [/смотров|viewpoint|miradouro/, "viewpoint"], [/водо[её]м|озер|водохранил|lagoa/, "water"],
  [/ручь|ручей|рек[аиу]|ribeira/, "stream"], [/маяк|lighthouse|farol/, "lighthouse"], [/электростанц|энерг|power plant/, "power"], [/канатн|cable car|teleférico/, "aerialway"],
  [/пос[её]л|деревн|городк|насел/, "place"], [/заповедн|охраняем/, "protected"],
];

/** Собирает проверяемые факты. Всё, что видит модель, проходит через этот класс и получает номер источника. */
export class Evidence {
  blocks: EvidenceBlock[] = [];
  citations: Citation[] = [];
  /** Структурированные результаты: по ним код сам составляет короткие ответы. */
  spot: Inspection | null = null;
  area: AreaStats | null = null;
  found: Finding[] = [];
  articles: Article[] = [];
  private sources = new Map<string, SourceView>();
  private live?: Promise<LiveBundle>;

  private constructor(
    readonly territory: Territory,
    readonly workspace: string,
    readonly disabled: Set<string>,
    private maxWait: number,
  ) {}

  static async create(t: Territory, workspace: string, maxWait = 25000) {
    const list = await listSources(workspace);
    const e = new Evidence(t, workspace, new Set(list.filter((s) => s.status === "disabled").map((s) => s.id)), maxWait);
    e.sources = new Map(list.map((s) => [s.id, s]));
    return e;
  }

  cite(id: string, time?: string | null, page?: { name: string; url: string }) {
    const hit = this.citations.find((c) => (page ? c.url === page.url : c.sourceId === id));
    if (hit) return hit.n;
    const s = this.sources.get(id)!;
    this.citations.push({ n: this.citations.length + 1, sourceId: id, name: page?.name ?? s.name, url: page?.url ?? s.url, time: time ?? s.dataTime });
    return this.citations.length;
  }

  private add(title: string, cite: number[], lines: string[]) {
    const block = { title, cite: [...new Set(cite)], lines };
    this.blocks.push(block);
    return render(block);
  }

  liveData() {
    return (this.live ??= liveBundle(this.workspace, undefined, this.maxWait));
  }

  /** fast: без запроса карты землепользования, когда человек ждёт голосового ответа. */
  async place(fast = false) {
    const t = this.territory;
    if (t.kind === "archipelago" || t.kind === "island")
      return this.add("Выбранная территория", [], [`${t.name}. Состав архипелага: ${Object.values(ISLANDS).map((i) => i.name).join(", ")}.`]);
    const live = await this.liveData();
    const p = await inspect(t.lat, t.lon, live["ipma-observations"].data, fast ? new Set([...this.disabled, "irig-landcover"]) : this.disabled);
    this.spot = p;
    const lines = [`Выбрано: ${t.name}. Координаты ${t.lat.toFixed(5)}, ${t.lon.toFixed(5)}. Остров: ${ISLANDS[p.island].name}.`];
    if (t.kind === "municipality" || t.kind === "parish") lines.push("Высота, уклон и ближайшие объекты ниже относятся к одной точке в центре территории, а не ко всей территории.");
    const cites: number[] = [];
    if (p.parish) {
      const c = this.cite("irig-admin");
      cites.push(c);
      lines.push(`Приход ${p.parish}, муниципалитет ${p.municipality} [${c}].`);
    }
    if (p.elevation != null) {
      const c = this.cite("terrain");
      cites.push(c);
      lines.push(
        p.onLand
          ? `Высота ${n(p.elevation)} м, уклон ${n(p.slopeDeg)}°, ${p.aspect ? `склон обращён на ${DIR_FULL[p.aspect]}` : "место почти ровное"} [${c}].`
          : `Точка в океане, глубина около ${n(Math.max(0, -p.elevation))} м [${c}].`,
      );
    } else lines.push(`Рельеф недоступен: ${p.elevationError}.`);
    if (p.landCover) {
      const c = this.cite("irig-landcover");
      cites.push(c);
      lines.push(`Класс землепользования 2018 года (название на португальском): ${p.landCover.label} [${c}].`);
    } else if (p.landCoverError && !fast) lines.push(`Землепользование недоступно: ${p.landCoverError}.`);
    const labels = { settlement: "Населённое место", peak: "Вершина", road: "Дорога", stream: "Ручей", levada: "Левада", coastline: "Береговая линия", viewpoint: "Смотровая точка" } as const;
    for (const [k, label] of Object.entries(labels)) {
      const f = p.nearest[k as keyof typeof labels];
      if (!f) continue;
      const c = this.cite("osm-geodata");
      cites.push(c);
      lines.push(
        `${label}, ближайший объект: ${f.name ?? "без названия"}${f.subkind && SUBKIND_LABEL[f.subkind] ? ` (${SUBKIND_LABEL[f.subkind]})` : ""}, расстояние ${km(f.distanceM)}${f.elevation != null && k === "peak" ? `, высота ${n(f.elevation)} м` : ""} [${c}].`,
      );
    }
    return this.add("Выбранная территория", cites, lines);
  }

  async conditions() {
    const live = await this.liveData();
    const t = this.territory;
    const lines: string[] = [];
    const cites: number[] = [];
    const heights = new Map(await Promise.all((live["ipma-observations"].data ?? []).map(async (s) => [s.id, await stationHeight(s)] as const)));
    const include = <K extends LiveId>(id: K, fn: (d: NonNullable<LiveBundle[K]["data"]>, c: number) => string[]) => {
      const e = live[id];
      const name = this.sources.get(id)!.name;
      if (!e.data) {
        lines.push(`${name}: данных нет. ${e.error ?? ""}`);
        return;
      }
      const c = this.cite(id, e.dataTime);
      cites.push(c);
      if (e.status === "stale") lines.push(`Внимание: ${name} сейчас не отвечает, ниже последняя копия, полученная ${e.fetchedAt ? when(e.fetchedAt) : "в неизвестное время"} [${c}].`);
      lines.push(...fn(e.data as NonNullable<LiveBundle[K]["data"]>, c));
    };
    const local = t.kind !== "archipelago";
    include("ipma-observations", (d, c) => {
      const wide = t.kind === "archipelago" || t.kind === "island";
      const sorted = d.map((s) => ({ s, dist: haversine(t.lat, t.lon, s.lat, s.lon) })).sort((a, b) => a.dist - b.dist);
      const mine = t.kind === "island" ? sorted.filter(({ s }) => islandOf(s.lat, s.lon) === t.id) : sorted;
      const out: string[] = [];
      if (wide && mine.length) {
        // Крайние значения считает код: языковая модель в длинном списке ошибается.
        const top = (label: string, key: "windSpeed" | "temperature" | "rain", unit: string, sign: 1 | -1 = -1) => {
          const r = mine.filter(({ s }) => s[key] != null).sort((a, b) => sign * (a.s[key]! - b.s[key]!)).slice(0, 3);
          if (r.length) out.push(`${label}, по порядку: ${r.map(({ s }) => `${s.name} ${n(s[key], 1)} ${unit}${key === "windSpeed" && s.windDir ? ` (${WIND_FROM[s.windDir]})` : ""}`).join("; ")} [${c}].`);
        };
        out.push(`Станций в области: ${mine.length}. Последнее измерение ${when(mine[0].s.observedAt)} [${c}].`);
        top("Самый сильный ветер", "windSpeed", "м/с");
        top("Самые тёплые станции", "temperature", "°C");
        top("Самые холодные станции", "temperature", "°C", 1);
        if (mine.some(({ s }) => s.rain)) top("Больше всего осадков за час", "rain", "мм");
        else out.push(`Осадков за последний час нет ни на одной станции [${c}].`);
      }
      if (!mine.length) out.push(`На этом острове нет станций с данными. Ниже ближайшие соседние [${c}].`);
      const shown = mine.length ? mine.slice(0, wide ? 22 : 3) : sorted.slice(0, 2);
      for (const { s, dist } of shown) {
        const vals = [
          s.temperature != null && `температура ${n(s.temperature, 1)} °C`,
          s.windSpeed != null && `ветер ${s.windDir ? `${WIND_FROM[s.windDir]} ` : ""}${n(s.windSpeed, 1)} м/с`,
          s.rain != null && `осадки за час ${n(s.rain, 1)} мм`,
          s.humidity != null && `влажность ${n(s.humidity)} %`,
          s.pressure != null && `давление ${n(s.pressure, 1)} гПа`,
        ].filter(Boolean);
        const h = heights.get(s.id);
        out.push(`Измерено, станция ${s.name} (${[h != null && `стоит на высоте ${n(h)} м`, !wide && `до выбранного места ${km(dist)} по прямой`].filter(Boolean).join(", ")}), ${when(s.observedAt)}: ${vals.join(", ")} [${c}].`);
      }
      return out;
    });
    include("ipma-warnings", (d, c) =>
      d.length ? d.map((w) => `Предупреждение, уровень ${w.level}: ${w.type}, ${w.area}, с ${when(w.start)} до ${when(w.end)}. ${w.text} [${c}]`) : [`Действующих предупреждений для архипелага нет [${c}].`],
    );
    include("ipma-forecast", (d, c) =>
      d
        .filter((f) => t.kind === "archipelago" || f.place === (islandOf(t.lat, t.lon) === "porto-santo" ? "Порту-Санту" : "Фуншал"))
        .map((f) => `Прогноз ${f.place} на ${f.date}: ${f.tMin}–${f.tMax} °C, ${f.weather}, вероятность осадков ${f.rainProb} %, ветер ${WIND_FROM[f.windDir] ?? f.windDir} [${c}].`),
    );
    include("openmeteo-marine", (d, c) =>
      d
        .map((m) => ({ m, dist: haversine(t.lat, t.lon, m.lat, m.lon) }))
        .sort((a, b) => a.dist - b.dist)
        .slice(0, local ? 2 : 6)
        .map(({ m }) => `Расчёт модели, море, ${m.place}, ${when(m.time)}: волна ${n(m.waveHeight, 1)} м${m.waveDir != null ? `, идёт с ${WIND_FROM[compass(m.waveDir)].replace(/ый$/, "ого")} направления` : ""}, период ${n(m.wavePeriod, 1)} с, вода ${n(m.sst, 1)} °C [${c}].`),
    );
    include("ipma-sea", (d, c) => d.slice(0, 4).map((s) => `Прогноз моря, ${s.place}, ${s.date}: волна ${s.waveMin}–${s.waveMax} м, вода ${s.sst} °C [${c}].`));
    include("openmeteo-air", (d, c) => {
      const a = [...d].sort((x, y) => haversine(t.lat, t.lon, x.lat, x.lon) - haversine(t.lat, t.lon, y.lat, y.lon))[0];
      return a ? [`Расчёт модели, воздух, ${a.place}: европейский индекс ${n(a.aqi)}, PM10 ${n(a.pm10, 1)}, PM2.5 ${n(a.pm25, 1)}, пыль ${n(a.dust, 1)} мкг/м³ [${c}].`] : [];
    });
    include("ipma-seismic", (d, c) => [
      `Землетрясений вокруг архипелага за последние 30 дней: ${d.length} [${c}].`,
      ...d.slice(0, 3).map((q) => `${when(q.time)}: ${q.region}, магнитуда ${n(q.magnitude, 1)}, глубина ${q.depthKm} км [${c}].`),
    ]);
    include("adsb-flights", (d, c) => [`Самолётов в радиусе 300 км сейчас: ${d.length}. ${d.slice(0, 5).map((f) => `${f.callsign} (${f.type}${f.altM != null ? `, ${f.altM} м` : ""})`).join("; ")} [${c}].`]);
    return this.add("Текущая обстановка", cites, lines);
  }

  /** Собственные сопоставления двойника. */
  async discover() {
    this.found = await findings(await this.liveData());
    if (!this.found.length) return "";
    const cites: number[] = [];
    const lines = this.found.slice(0, 6).map((f) => {
      const c = f.sources.map((s) => this.cite(s));
      cites.push(...c);
      return `${f.fact.ru} [${c.join(", ")}]${f.why ? ` Вывод: ${f.why.ru}` : ""}${f.tip ? ` Предложение: ${f.tip.ru}` : ""}`;
    });
    return this.add("Сопоставления двойника (посчитаны кодом)", cites, lines);
  }

  /** Самостоятельный поиск в энциклопедии. */
  async research(question: string, lang: Lang, place: Territory | null) {
    if (this.disabled.has("wikipedia")) return this.add("Энциклопедия", [], ["Википедия отключена в вашем рабочем пространстве."]);
    try {
      this.articles = await encyclopedia({ question, lang, place: place && { name: place.name, lat: place.lat, lon: place.lon } });
    } catch (e) {
      return this.add("Энциклопедия", [], [`Википедия не ответила: ${e instanceof Error ? e.message : e}.`]);
    }
    if (!this.articles.length) return this.add("Энциклопедия", [], ["Подходящей статьи в Википедии не нашлось."]);
    const cites = this.articles.map((a) => this.cite("wikipedia", null, { name: `Википедия (${a.lang}): ${a.title}`, url: a.url }));
    return this.add("Энциклопедия", cites, this.articles.map((a, i) => `Статья «${a.title}»: ${a.text} [${cites[i]}]`));
  }

  async stats() {
    const s = await areaStats(this.territory, this.disabled);
    this.area = s;
    const cites: number[] = [];
    const lines = [`Область расчёта: ${s.scope}.`];
    if (s.areaKm2) {
      const c = this.cite("irig-admin");
      cites.push(c);
      lines.push(`Площадь по официальным границам ${n(s.areaKm2, 1)} км² [${c}].`);
    }
    if (s.relief) {
      const c = this.cite("terrain");
      cites.push(c);
      lines.push(`Рельеф по сетке точек: от ${n(s.relief.min)} до ${n(s.relief.max)} м, средняя высота ${n(s.relief.mean)} м, средний уклон ${n(s.relief.meanSlope)}° [${c}].`);
      lines.push(`Доли по высоте: ${s.relief.bands.map((b) => `${b.from}–${b.to} м ${Math.round(b.share * 100)} %`).join("; ")} [${c}].`);
    } else if (s.reliefError) lines.push(`Статистика рельефа недоступна: ${s.reliefError}.`);
    if (s.counts.length) {
      const c = this.cite("osm-geodata");
      cites.push(c);
      lines.push(`Объекты карты: ${s.counts.map((k) => `${KIND_LABEL[k.kind] ?? k.kind} ${k.count}${k.lengthKm ? ` (${n(k.lengthKm, 1)} км)` : ""}`).join("; ")} [${c}].`);
      if (s.peaks.length) lines.push(`Высшие названные вершины: ${s.peaks.slice(0, 5).map((p) => `${p.name} ${n(p.elevation)} м`).join("; ")} [${c}].`);
    } else if (this.disabled.has("osm-geodata")) lines.push("Геобаза OpenStreetMap отключена, подсчёт объектов невозможен.");
    return this.add("География территории", cites, lines);
  }

  /** Разбирает вопрос и заранее собирает то, что понадобится для ответа, чтобы хватило одного обращения к модели. */
  async plan(question: string, places: Territory[], onStep: (label: string) => void) {
    const q = question.toLowerCase();
    if (/профил|маршрут|подъ[её]м|спуск|расстоян|далеко|дойти|доехать|profile|distance|route|how far|perfil|distância/.test(q))
      for (const p of places.slice(0, 2)) {
        onStep(`Строю профиль рельефа: ${p.name}`);
        await this.profileTo(p);
      }
    else if (places.length) {
      onStep("Сравниваю названные места");
      await this.compare(places.slice(0, 3));
    }
    for (const [re, kind] of KIND_WORDS)
      if (re.test(q)) {
        onStep(`Выбираю объекты: ${KIND_LABEL[kind].toLowerCase()}`);
        await this.find({ kind });
      }
    if (/измен|нового|новост|произош|случил|правк|change|mudan|mudou|novidade/.test(q)) {
      onStep("Проверяю журнал изменений");
      await this.changes(/сут|день|дня|вчера|сегодня|today|yesterday|hoje|ontem/.test(q) ? 48 : 168);
    }
    if (/динамик|тренд|как менял|за сутки|за ночь|за день|последние .*(сут|час|дн)|ход погод|trend|evolu/.test(q)) {
      onStep("Смотрю ход погоды за 48 часов");
      await this.trend();
    }
  }

  async compare(places: Territory[]) {
    const live = await this.liveData();
    const st = live["ipma-observations"].data ?? [];
    const cites: number[] = [];
    const lines: string[] = [];
    for (const p of places) {
      const spot = await inspect(p.lat, p.lon, st, new Set([...this.disabled, "irig-landcover"]));
      const near = st.map((s) => ({ s, d: haversine(p.lat, p.lon, s.lat, s.lon) })).sort((a, b) => a.d - b.d)[0];
      const c = [this.cite("terrain"), ...(near ? [this.cite("ipma-observations", live["ipma-observations"].dataTime)] : [])];
      cites.push(...c);
      lines.push(
        `${p.name}: высота ${n(spot.elevation)} м [${c[0]}].${near ? ` Ближайшая станция ${near.s.name} (${km(near.d)}): ${n(near.s.temperature, 1)} °C, ветер ${n(near.s.windSpeed, 1)} м/с, влажность ${n(near.s.humidity)} % [${c[1]}].` : ""}`,
      );
    }
    return this.add("Названные места", cites, lines);
  }

  async find(args: { query?: string; kind?: string; scope?: string }) {
    if (this.disabled.has("osm-geodata")) return this.add("Поиск объектов", [], ["Геобаза OpenStreetMap отключена пользователем."]);
    const scope = args.scope === "archipelago" ? undefined : (await scopeOf(this.territory)).where;
    const kinds = args.kind && args.kind in KIND_LABEL ? [args.kind] : undefined;
    const rows = await searchFeatures({ q: args.query, kinds, scope, limit: 15 });
    const c = this.cite("osm-geodata");
    const t = this.territory;
    return this.add(
      `Поиск объектов: ${[args.query, args.kind && KIND_LABEL[args.kind]].filter(Boolean).join(", ") || "все"}`,
      [c],
      rows.length
        ? rows.map((r) => `${r.name ?? "Без названия"}: ${KIND_LABEL[r.kind] ?? r.kind}${r.parish ? `, приход ${r.parish}` : ""}, высота ${n(r.elevation)} м${r.lengthM ? `, длина ${km(r.lengthM)}` : ""}, ${km(haversine(t.lat, t.lon, r.lat, r.lon))} от центра территории [${c}].`)
        : [`Ничего не найдено${scope ? " внутри выбранной территории" : ""} [${c}].`],
    );
  }

  async changes(hours = 168) {
    const since = new Date(Date.now() - Math.min(Math.max(hours, 1), 720) * 3600e3);
    const t = this.territory;
    const near = t.kind === "archipelago" ? undefined : sql`(${changeEvents.lat} is null or (abs(${changeEvents.lat} - ${t.lat}::float8) < 0.25 and abs(${changeEvents.lon} - ${t.lon}::float8) < 0.35))`;
    const rows = (await db.select().from(changeEvents).where(and(gte(changeEvents.occurredAt, since), near)).orderBy(desc(changeEvents.occurredAt)).limit(40)).filter((r) => !this.disabled.has(r.sourceId));
    const lines = rows.slice(0, 20).map((r) => `${when(r.occurredAt.toISOString())}: ${r.title}. ${r.detail ?? ""} [${this.cite(r.sourceId)}]`);
    return this.add("Изменения", rows.slice(0, 20).map((r) => this.cite(r.sourceId)), lines.length ? lines : [`За последние ${Math.round(hours)} ч изменений рядом не зафиксировано.`]);
  }

  async trend() {
    const live = await this.liveData();
    const st = live["ipma-observations"].data;
    if (!st?.length) return this.add("Ход погоды", [], ["Ряд наблюдений недоступен."]);
    const t = this.territory;
    const s = [...st].sort((a, b) => haversine(t.lat, t.lon, a.lat, a.lon) - haversine(t.lat, t.lon, b.lat, b.lon))[0];
    const rows = await db.select().from(observations).where(and(eq(observations.stationId, s.id), gte(observations.observedAt, new Date(Date.now() - 48 * 3600e3)))).orderBy(asc(observations.observedAt));
    const c = this.cite("ipma-observations", live["ipma-observations"].dataTime);
    const temps = rows.filter((r) => r.temperature != null);
    const winds = rows.filter((r) => r.windSpeed != null);
    const lines = [`Станция ${s.name}, наблюдений за последние 48 ч: ${rows.length} [${c}].`];
    if (temps.length > 1) {
      const v = temps.map((r) => r.temperature!);
      lines.push(`Температура: минимум ${n(Math.min(...v), 1)}, максимум ${n(Math.max(...v), 1)}, первая ${n(v[0], 1)}, последняя ${n(v[v.length - 1], 1)} °C [${c}].`);
    }
    if (winds.length > 1) {
      const v = winds.map((r) => r.windSpeed!);
      lines.push(`Ветер: от ${n(Math.min(...v), 1)} до ${n(Math.max(...v), 1)} м/с, последний ${n(v[v.length - 1], 1)} м/с [${c}].`);
    }
    const rain = rows.reduce((a, r) => a + (r.rain ?? 0), 0);
    lines.push(`Сумма осадков за период ${n(rain, 1)} мм [${c}].`);
    return this.add("Ход погоды за 48 часов", [c], lines);
  }

  async profileTo(target: Territory | string) {
    if (this.disabled.has("terrain")) return this.add("Профиль рельефа", [], ["Источник рельефа отключён."]);
    let to: { name: string | null; lat: number; lon: number } | undefined;
    if (typeof target === "string") {
      const kinds = ["place", "peak", "viewpoint", "airport", "port", "beach", "water"];
      const short = target.replace(/^pico\s+(d[aeo]s?\s+)?/i, "");
      to = (await searchFeatures({ q: target, kinds, limit: 1 }))[0] ?? (await searchFeatures({ q: short, limit: 1 }))[0];
    } else to = target;
    if (!to) return this.add("Профиль рельефа", [], [`Объект «${target}» не найден в базе.`]);
    const t = this.territory;
    const pts = await profile([t.lon, t.lat], [to.lon, to.lat]);
    const land = pts.map((p) => Math.max(0, p.h));
    let up = 0;
    let down = 0;
    land.forEach((h, i) => i && (h > land[i - 1] ? (up += h - land[i - 1]) : (down += land[i - 1] - h)));
    const c = this.cite("terrain");
    const o = this.cite("osm-geodata");
    return this.add(`Профиль: ${t.name} → ${to.name}`, [c, o], [
      `Расстояние по прямой ${km(lineLength([[t.lon, t.lat], [to.lon, to.lat]]))}. Это не длина дороги [${o}].`,
      `Высота в начале ${n(land[0])} м, в конце ${n(land[land.length - 1])} м, наибольшая на линии ${n(Math.max(...land))} м [${c}].`,
      `Суммарный подъём ${n(up)} м, спуск ${n(down)} м по 120 отрезкам [${c}].`,
    ]);
  }

  /** Память: что двойник уже выяснил о выбранном месте в прошлых обходах. Это знания с датами источников, а не текущие данные. */
  async memory() {
    const t = this.territory;
    if (t.kind === "archipelago" || t.kind === "island") return "";
    const rows = await searchFacts(t.name, 3);
    if (!rows.length) return "";
    const cites: number[] = [];
    const lines = rows.map((f) => {
      const c = this.cite(f.sourceId, f.observedAt.toISOString(), { name: f.sourceName, url: f.sourceUrl });
      cites.push(c);
      return `${f.text} (дата источника ${f.observedAt.toISOString().slice(0, 10)}) [${c}]`;
    });
    return this.add("Память: что двойник знает о месте из прошлых обходов", cites, lines);
  }

  /** Добавить готовый блок фактов и получить номера его источников. */
  addBlock(title: string, cite: number[], lines: string[]) {
    return this.add(title, cite, lines);
  }

  text() {
    return this.blocks.map(render).join("\n\n");
  }
}

export const render = (b: EvidenceBlock) => `## ${b.title}\n${b.lines.map((l) => `- ${l}`).join("\n")}`;
