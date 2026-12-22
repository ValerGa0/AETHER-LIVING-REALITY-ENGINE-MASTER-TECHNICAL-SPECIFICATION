// Intelligence Engine — capability registry. Every operation performs a real computation
// on (synthetic, DEMO-labelled) inputs, so results are reproducible and inspectable.

import type { Archetype, Entity, EntityKind, OperationId, Payload } from "../../core/types";
import { hashString, mulberry32 } from "../../core/rng";

export interface OperationDef {
  id: OperationId;
  label: string;
  archetype: Archetype;
  steps: string[];
  stepMs: number;
  minInputs: number;
  maxInputs: number;
  accepts: EntityKind[];
  series: number; // how many numeric series are required
  description: string;
  connector?: boolean;
}

export const OPERATIONS: Record<OperationId, OperationDef> = {
  analyze: {
    id: "analyze",
    label: "Анализ сигнала",
    archetype: "discovery",
    steps: ["Приём входных данных", "Нормализация", "Поиск тренда и аномалий", "Формирование выводов"],
    stepMs: 1300,
    minInputs: 1,
    maxInputs: 1,
    accepts: ["data", "result", "knowledge"],
    series: 1,
    description: "Статистика, линейный тренд и аномалии по остаткам",
  },
  correlate: {
    id: "correlate",
    label: "Поиск корреляции",
    archetype: "discovery",
    steps: ["Выравнивание рядов", "Расчёт ковариации", "Оценка значимости", "Формирование гипотезы"],
    stepMs: 1300,
    minInputs: 2,
    maxInputs: 2,
    accepts: ["data", "result"],
    series: 2,
    description: "Коэффициент Пирсона между двумя рядами",
  },
  simulate: {
    id: "simulate",
    label: "Симуляция",
    archetype: "computation",
    steps: ["Инициализация генератора", "Итерации Monte Carlo", "Проверка сходимости", "Агрегация"],
    stepMs: 1100,
    minInputs: 0,
    maxInputs: 1,
    accepts: ["data", "result"],
    series: 0,
    description: "Бутстрэп по ряду или Monte Carlo оценка π без входа",
  },
  consolidate: {
    id: "consolidate",
    label: "Консолидация знаний",
    archetype: "memory",
    steps: ["Сбор фрагментов", "Извлечение понятий", "Построение сводки"],
    stepMs: 1200,
    minInputs: 2,
    maxInputs: 8,
    accepts: ["knowledge", "result", "data"],
    series: 0,
    description: "Объединяет фрагменты в новое знание с ключевыми понятиями",
  },
  render: {
    id: "render",
    label: "Визуализация",
    archetype: "creation",
    steps: ["Подготовка геометрии", "Полярная проекция", "Рендер объекта"],
    stepMs: 1100,
    minInputs: 1,
    maxInputs: 1,
    accepts: ["data", "result"],
    series: 1,
    description: "Создаёт визуальный объект (SVG) из ряда",
  },
  codegen: {
    id: "codegen",
    label: "Генерация программы",
    archetype: "creation",
    steps: ["Профилирование данных", "Синтез кода", "Тестирование в песочнице", "Упаковка модуля"],
    stepMs: 1200,
    minInputs: 1,
    maxInputs: 1,
    accepts: ["data", "result"],
    series: 1,
    description: "Пишет и тестирует программный модуль по профилю данных",
  },
  transform: {
    id: "transform",
    label: "Преобразование",
    archetype: "computation",
    steps: ["Компиляция формулы", "Применение к ряду", "Проверка результата"],
    stepMs: 1000,
    minInputs: 1,
    maxInputs: 1,
    accepts: ["data", "result"],
    series: 1,
    description: "Применяет формулу инструмента к ряду",
  },
  reason: {
    id: "reason",
    label: "Логический вывод",
    archetype: "intelligence",
    steps: ["Сбор фактов", "Сопоставление правил", "Синтез решения"],
    stepMs: 1400,
    minInputs: 1,
    maxInputs: 8,
    accepts: ["result", "knowledge", "data"],
    series: 0,
    description: "Правила поверх метрик и знаний: решение и рекомендации",
  },
  external: {
    id: "external",
    label: "Запрос к внешней модели",
    archetype: "intelligence",
    steps: ["Формирование запроса", "Передача через шлюз", "Приём ответа"],
    stepMs: 1500,
    minInputs: 0,
    maxInputs: 4,
    accepts: ["knowledge", "result", "data"],
    series: 0,
    description: "Требует внешний коннектор (в прототипе — только эмуляция)",
    connector: true,
  },
};

export const OPERATION_IDS = Object.keys(OPERATIONS) as OperationId[];

// ---------------------------------------------------------------- numerics

export function seriesStats(s: number[]) {
  const n = s.length || 1;
  const mean = s.reduce((a, b) => a + b, 0) / n;
  const std = Math.sqrt(s.reduce((a, b) => a + (b - mean) ** 2, 0) / n);
  let min = Number.POSITIVE_INFINITY;
  let max = Number.NEGATIVE_INFINITY;
  let num = 0;
  let den = 0;
  const xm = (s.length - 1) / 2;
  s.forEach((y, x) => {
    min = Math.min(min, y);
    max = Math.max(max, y);
    num += (x - xm) * (y - mean);
    den += (x - xm) ** 2;
  });
  return { n: s.length, mean, std, min, max, slope: den ? num / den : 0 };
}

export function findAnomalies(s: number[]): number[] {
  const { mean, slope, n } = seriesStats(s);
  const xm = (n - 1) / 2;
  const residuals = s.map((y, x) => y - (mean + slope * (x - xm)));
  const rs = Math.sqrt(residuals.reduce((a, r) => a + r * r, 0) / (n || 1)) || 1;
  return residuals.map((r, i) => (Math.abs(r) > 2.2 * rs ? i : -1)).filter((i) => i >= 0);
}

export function pearson(a: number[], b: number[]) {
  const n = Math.min(a.length, b.length);
  const x = a.slice(0, n);
  const y = b.slice(0, n);
  const mx = x.reduce((s, v) => s + v, 0) / n;
  const my = y.reduce((s, v) => s + v, 0) / n;
  let cov = 0;
  let vx = 0;
  let vy = 0;
  for (let i = 0; i < n; i++) {
    cov += (x[i] - mx) * (y[i] - my);
    vx += (x[i] - mx) ** 2;
    vy += (y[i] - my) ** 2;
  }
  return cov / (Math.sqrt(vx * vy) || 1);
}

const round = (v: number, d = 3) => Math.round(v * 10 ** d) / 10 ** d;

export type SeriesShape = "trend" | "seasonal" | "noise" | "spikes";

export const SHAPE_LABEL: Record<SeriesShape, string> = {
  trend: "Тренд + шум",
  seasonal: "Сезонность",
  noise: "Белый шум",
  spikes: "Всплески",
};

export function generateSeries(shape: SeriesShape, seed: number, n = 96): number[] {
  const rnd = mulberry32(seed);
  const gauss = () => Math.sqrt(-2 * Math.log(rnd() || 1e-9)) * Math.cos(2 * Math.PI * rnd());
  const spikeAt = new Set([Math.floor(n * 0.22), Math.floor(n * 0.57), Math.floor(n * 0.83)]);
  return Array.from({ length: n }, (_, i) => {
    let v: number;
    if (shape === "trend") v = 40 + i * 0.24 + gauss() * 3 + (spikeAt.has(i) ? 16 : 0);
    else if (shape === "seasonal") v = 52 + 17 * Math.sin((i / 24) * Math.PI * 2) + gauss() * 3;
    else if (shape === "noise") v = 50 + gauss() * 9;
    else v = 30 + gauss() * 2 + (spikeAt.has(i) ? 24 : 0);
    return round(v, 2);
  });
}

// ---------------------------------------------------------------- text

const STOP = new Set(["для", "или", "при", "это", "что", "как", "demo", "демо", "the", "and", "with", "from"]);

export function tokens(text: string): string[] {
  return (text.toLowerCase().match(/[\p{L}\d]{3,}/gu) ?? []).filter((t) => !STOP.has(t)).map((t) => t.slice(0, 6));
}

export const entityText = (e: Entity) =>
  `${e.name} ${e.purpose} ${e.typeName ?? ""} ${e.payload?.text ?? ""} ${(e.payload?.tags ?? []).join(" ")}`;

export function similarity(a: Entity, b: Entity): number {
  const x = new Set(tokens(entityText(a)));
  const y = new Set(tokens(entityText(b)));
  let inter = 0;
  x.forEach((t) => y.has(t) && inter++);
  return inter / (x.size + y.size - inter || 1);
}

// ---------------------------------------------------------------- formulas

const MATH_NAMES = "sin,cos,tan,abs,sqrt,log,exp,min,max,round,floor,ceil,pow,sign,tanh,PI";

export function compileFormula(formula: string): (x: number, i: number, series: number[]) => number {
  const fn = new Function("x", "i", "series", `"use strict"; const {${MATH_NAMES}} = Math; return (${formula});`);
  return (x, i, series) => Number(fn(x, i, series));
}

export function validateFormula(formula: string): string | null {
  if (!formula.trim()) return "Формула пуста";
  try {
    const f = compileFormula(formula);
    const sample = [1, 2, 3, 4];
    if (!sample.every((x, i) => Number.isFinite(f(x, i, sample)))) return "Формула даёт нечисловой результат";
    return null;
  } catch (err) {
    return `Синтаксическая ошибка: ${(err as Error).message}`;
  }
}

// ---------------------------------------------------------------- execution

export interface ExecContext {
  process: Entity;
  inputs: Entity[];
  tool: Entity | null;
}

export interface OperationOutput {
  kind: EntityKind;
  name: string;
  purpose: string;
  payload: Payload;
}

const seriesInputs = (inputs: Entity[]) => inputs.filter((e) => (e.payload?.series?.length ?? 0) > 1);

function radialSvg(series: number[], color: string) {
  const { min, max } = seriesStats(series);
  const pts = series.map((v, i) => {
    const a = (i / series.length) * Math.PI * 2 - Math.PI / 2;
    const r = 28 + ((v - min) / (max - min || 1)) * 62;
    return [round(100 + Math.cos(a) * r, 1), round(100 + Math.sin(a) * r, 1)];
  });
  const path = pts.map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`).join(" ") + "Z";
  const rays = pts
    .filter((_, i) => i % 4 === 0)
    .map(([x, y]) => `<line x1="100" y1="100" x2="${x}" y2="${y}" stroke="${color}" stroke-opacity="0.18"/>`)
    .join("");
  const rings = [30, 60, 90]
    .map((r) => `<circle cx="100" cy="100" r="${r}" fill="none" stroke="#334155" stroke-dasharray="2 3"/>`)
    .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" fill="#070a14"/>${rings}${rays}<path d="${path}" fill="${color}" fill-opacity="0.16" stroke="${color}" stroke-width="1.3"/><circle cx="100" cy="100" r="3" fill="${color}"/></svg>`;
}

export function executeOperation({ process, inputs, tool }: ExecContext): OperationOutput {
  const spec = process.process!;
  const def = OPERATIONS[spec.operation];
  const withSeries = seriesInputs(inputs);
  if (withSeries.length < def.series) {
    throw new Error(`Нужно рядов данных: ${def.series}, получено: ${withSeries.length}`);
  }
  if (inputs.length < def.minInputs) throw new Error(`Недостаточно входных данных (минимум ${def.minInputs})`);
  const seed = hashString(`${process.id}:${spec.runs}`);
  const src = withSeries[0];
  const s = src?.payload?.series ?? [];
  const goal = spec.goal || def.label;

  switch (spec.operation) {
    case "analyze": {
      const st = seriesStats(s);
      const marks = findAnomalies(s);
      const trend = st.slope > 0.05 ? "растущий" : st.slope < -0.05 ? "убывающий" : "стабильный";
      return {
        kind: "result",
        name: `Выводы: ${src.name}`,
        purpose: goal,
        payload: {
          series: s,
          marks,
          text: `Тренд ${trend} (${round(st.slope, 3)}/шаг). Среднее ${round(st.mean, 2)} ± ${round(st.std, 2)}. Аномальных точек: ${marks.length}.`,
          tags: ["анализ", trend, marks.length ? "аномалии" : "норма"],
          metrics: {
            "Тренд": trend,
            "Наклон": round(st.slope, 4),
            "Среднее": round(st.mean, 2),
            "σ": round(st.std, 2),
            "Аномалии": marks.length,
            "Точек": st.n,
          },
        },
      };
    }
    case "correlate": {
      const [a, b] = withSeries;
      const r = pearson(a.payload!.series!, b.payload!.series!);
      const strength = Math.abs(r) > 0.7 ? "сильная" : Math.abs(r) > 0.35 ? "умеренная" : "слабая";
      return {
        kind: "result",
        name: `Гипотеза: ${a.name} ↔ ${b.name}`,
        purpose: goal,
        payload: {
          series: a.payload!.series,
          text: `Связь ${strength} (${r >= 0 ? "прямая" : "обратная"}), r = ${round(r)}. ${Math.abs(r) > 0.35 ? "Гипотеза требует проверки на новых данных." : "Значимой линейной зависимости не обнаружено."}`,
          tags: ["корреляция", strength],
          metrics: { "r Пирсона": round(r), "Сила связи": strength, "Пар точек": Math.min(a.payload!.series!.length, b.payload!.series!.length) },
        },
      };
    }
    case "simulate": {
      const rnd = mulberry32(seed);
      if (s.length) {
        const means: number[] = [];
        for (let k = 0; k < 1500; k++) {
          let acc = 0;
          for (let j = 0; j < s.length; j++) acc += s[Math.floor(rnd() * s.length)];
          means.push(acc / s.length);
        }
        means.sort((x, y) => x - y);
        const lo = means[Math.floor(means.length * 0.025)];
        const hi = means[Math.floor(means.length * 0.975)];
        return {
          kind: "result",
          name: `Бутстрэп: ${src.name}`,
          purpose: goal,
          payload: {
            series: means.filter((_, i) => i % 16 === 0).map((v) => round(v, 3)),
            text: `95% доверительный интервал среднего: [${round(lo, 2)}; ${round(hi, 2)}] по 1500 ресэмплам.`,
            tags: ["симуляция", "бутстрэп"],
            metrics: { "Нижняя граница": round(lo, 3), "Верхняя граница": round(hi, 3), "Ресэмплы": 1500 },
          },
        };
      }
      const N = 200_000;
      let inside = 0;
      for (let i = 0; i < N; i++) {
        const x = rnd();
        const y = rnd();
        if (x * x + y * y <= 1) inside++;
      }
      const pi = (4 * inside) / N;
      return {
        kind: "result",
        name: "Оценка π (Monte Carlo)",
        purpose: goal,
        payload: {
          text: `π ≈ ${pi.toFixed(5)} по ${N.toLocaleString("ru-RU")} случайным точкам.`,
          tags: ["симуляция", "monte-carlo"],
          metrics: { "π": round(pi, 5), "Ошибка": round(Math.abs(pi - Math.PI), 5), "Итерации": N },
        },
      };
    }
    case "consolidate": {
      const freq = new Map<string, { word: string; n: number }>();
      for (const e of inputs) {
        for (const word of entityText(e).toLowerCase().match(/[\p{L}]{5,}/gu) ?? []) {
          if (STOP.has(word)) continue;
          const key = word.slice(0, 6);
          const cur = freq.get(key) ?? { word, n: 0 };
          cur.n++;
          freq.set(key, cur);
        }
      }
      const top = [...freq.values()].sort((a, b) => b.n - a.n).slice(0, 6).map((v) => v.word);
      return {
        kind: "knowledge",
        name: `Сводное знание: ${top.slice(0, 2).join(", ") || "фрагменты"}`,
        purpose: goal,
        payload: {
          text: `Сводка по ${inputs.length} фрагментам (${inputs.map((e) => `«${e.name}»`).join(", ")}). Ключевые понятия: ${top.join(", ")}.`,
          tags: top,
          metrics: { "Фрагментов": inputs.length, "Понятий": freq.size },
        },
      };
    }
    case "render": {
      const st = seriesStats(s);
      return {
        kind: "result",
        name: `Визуальный объект: ${src.name}`,
        purpose: goal,
        payload: {
          series: s,
          svg: radialSvg(s, "#f472b6"),
          text: "Полярная проекция ряда: радиус точки пропорционален значению.",
          tags: ["визуализация", "svg"],
          metrics: { "Точек": st.n, "Диапазон": `${round(st.min, 1)}…${round(st.max, 1)}` },
        },
      };
    }
    case "codegen": {
      const st = seriesStats(s);
      const mean = round(st.mean, 3);
      const std = round(st.std, 3) || 1;
      const code = [
        `// DEMO · сгенерировано AETHER из «${src.name.replace(/[\r\n]/g, " ")}»`,
        `const MEAN = ${mean};`,
        `const STD = ${std};`,
        "",
        "export function detectAnomaly(x) {",
        "  return Math.abs(x - MEAN) > 2 * STD;",
        "}",
        "",
        "export function suppress(x) {",
        "  return detectAnomaly(x) ? MEAN : x;",
        "}",
      ].join("\n");
      const mod = new Function(`${code.replace(/export /g, "")}\nreturn { detectAnomaly, suppress };`)() as {
        detectAnomaly: (x: number) => boolean;
        suppress: (x: number) => number;
      };
      const tests = [!mod.detectAnomaly(mean), mod.detectAnomaly(mean + 3 * std), mod.suppress(mean + 5 * std) === mean];
      const passed = tests.filter(Boolean).length;
      if (passed < tests.length) throw new Error(`Тесты модуля не пройдены: ${passed}/${tests.length}`);
      return {
        kind: "result",
        name: `Модуль: фильтр аномалий`,
        purpose: goal,
        payload: {
          code,
          formula: `abs(x - ${mean}) > 2 * ${std} ? ${mean} : x`,
          series: s.map((x) => round(mod.suppress(x), 2)),
          text: "Программный модуль прошёл тесты в песочнице. Его можно установить как инструмент.",
          tags: ["код", "фильтр"],
          metrics: { "Тесты": `${passed}/${tests.length}`, "Подавлено точек": s.filter((x) => mod.detectAnomaly(x)).length },
        },
      };
    }
    case "transform": {
      const formula = tool?.tool?.formula;
      if (!formula) throw new Error("У инструмента нет формулы преобразования");
      const f = compileFormula(formula);
      const out = s.map((x, i) => f(x, i, s));
      if (!out.every(Number.isFinite)) throw new Error("Формула вернула нечисловые значения");
      const series = out.map((v) => round(v, 3));
      const st = seriesStats(series);
      return {
        kind: "data",
        name: `${src.name} → ${tool!.name}`,
        purpose: goal,
        payload: {
          series,
          formula,
          text: `Преобразование x → ${formula}`,
          tags: ["преобразование"],
          metrics: { "Среднее": round(st.mean, 2), "σ": round(st.std, 2), "Точек": st.n },
        },
      };
    }
    case "reason": {
      const facts: string[] = [];
      const advice = new Set<string>();
      for (const e of inputs) {
        const m = e.payload?.metrics ?? {};
        if (m["Тренд"] === "растущий") advice.add("заложить запас вычислительной мощности под рост");
        if (m["Тренд"] === "убывающий") advice.add("проверить источник на деградацию");
        if (Number(m["Аномалии"] ?? 0) > 0) advice.add("установить фильтр аномалий перед потреблением ряда");
        if (Math.abs(Number(m["r Пирсона"] ?? 0)) > 0.35) advice.add("проверить причинность обнаруженной корреляции");
        if (m["Тесты"]) advice.add("интегрировать протестированный программный модуль как инструмент");
        facts.push(`«${e.name}»: ${(e.payload?.text ?? e.purpose).split(". ")[0]}`);
      }
      const decision = advice.size ? [...advice].join("; ") : "существенных отклонений нет, режим наблюдения";
      return {
        kind: "result",
        name: `Решение: ${goal}`.slice(0, 60),
        purpose: goal,
        payload: {
          text: `Решение: ${decision}.\n\nФакты:\n• ${facts.join("\n• ")}`,
          tags: ["вывод", "решение"],
          metrics: { "Фактов": facts.length, "Рекомендаций": advice.size },
        },
      };
    }
    case "external":
      return {
        kind: "result",
        name: "Ответ эмулятора модели",
        purpose: goal,
        payload: {
          text: `[DEMO-ЭМУЛЯЦИЯ] Реальная внешняя модель не подключена. Это синтетический ответ на запрос «${goal}»: проверить гипотезы на независимых данных.`,
          tags: ["эмуляция"],
          metrics: { "Источник": "эмулятор", "Реальные вызовы": 0 },
        },
      };
  }
}
