import type { Archetype, EntityKind, EntityState, EventCategory, LinkType } from "./types";

export const KIND_META: Record<EntityKind, { label: string; prefix: string }> = {
  domain: { label: "Область", prefix: "DOM" },
  data: { label: "Источник данных", prefix: "SRC" },
  knowledge: { label: "Знание", prefix: "KNW" },
  process: { label: "Процесс", prefix: "PRC" },
  agent: { label: "Агент", prefix: "AGT" },
  tool: { label: "Инструмент", prefix: "TLS" },
  compute: { label: "Вычислительный узел", prefix: "CPU" },
  result: { label: "Результат", prefix: "RES" },
  module: { label: "Компонент", prefix: "MOD" },
  connector: { label: "Коннектор", prefix: "EXT" },
};

export const STATE_META: Record<EntityState, { label: string; color: string; hint: string }> = {
  IDLE: { label: "IDLE", color: "#8594b3", hint: "Готов, но не задействован" },
  ACTIVE: { label: "ACTIVE", color: "#3de8ff", hint: "Выполняется прямо сейчас" },
  WAITING: { label: "WAITING", color: "#ffb547", hint: "Ожидает зависимости или ресурсы" },
  COMPLETED: { label: "COMPLETED", color: "#4ade80", hint: "Завершён, результат получен" },
  ERROR: { label: "ERROR", color: "#ff4d6d", hint: "Выполнение прервано ошибкой" },
  NOT_CONNECTED: { label: "NOT CONNECTED", color: "#a07cff", hint: "Нужный инструмент или шлюз не подключён" },
  DEMO: { label: "DEMO", color: "#6ea8ff", hint: "Демонстрационный синтетический объект" },
};

export const ARCHETYPE_META: Record<Archetype, { name: string; en: string; color: string; purpose: string }> = {
  intelligence: {
    name: "Интеллект",
    en: "Intelligence",
    color: "#a5b4fc",
    purpose: "Управляет процессами: логический вывод, решения и планирование",
  },
  memory: {
    name: "Память",
    en: "Memory",
    color: "#5eead4",
    purpose: "Хранит источники и знания, формирует смысловые связи",
  },
  agents: {
    name: "Сеть агентов",
    en: "Agent Network",
    color: "#fbbf24",
    purpose: "Функциональные агенты, которые берут и выполняют задачи",
  },
  discovery: {
    name: "Исследования",
    en: "Discovery",
    color: "#38bdf8",
    purpose: "Анализирует данные и порождает новые знания",
  },
  creation: {
    name: "Созидание",
    en: "Creation",
    color: "#f472b6",
    purpose: "Инструменты создают программные и визуальные объекты",
  },
  computation: {
    name: "Вычисления",
    en: "Computation",
    color: "#34d399",
    purpose: "Вычислительные мощности и численные результаты",
  },
  evolution: {
    name: "Эволюция",
    en: "Evolution",
    color: "#fb7185",
    purpose: "Анализирует архитектуру и проверяет улучшения в изоляции",
  },
  custom: {
    name: "Новая область",
    en: "Custom",
    color: "#c084fc",
    purpose: "Пользовательская функциональная область",
  },
};

export const LINK_META: Record<LinkType, { label: string; forward: string; backward: string; color: string }> = {
  feeds: { label: "Поток данных", forward: "питает", backward: "получает из", color: "#38d5ff" },
  produces: { label: "Порождение", forward: "порождает", backward: "получен из", color: "#bef264" },
  executes: { label: "Исполнение", forward: "исполняет", backward: "исполняется", color: "#e2e8f0" },
  uses: { label: "Инструмент", forward: "обслуживает", backward: "использует", color: "#fbbf24" },
  depends: { label: "Зависимость", forward: "предшествует", backward: "зависит от", color: "#fb7185" },
  relates: { label: "Смысловая связь", forward: "связано с", backward: "связано с", color: "#a78bfa" },
};

export const CATEGORY_META: Record<EventCategory, { label: string; color: string }> = {
  genesis: { label: "Генезис", color: "#94a3b8" },
  creation: { label: "Создание", color: "#5eead4" },
  link: { label: "Связи", color: "#a78bfa" },
  process: { label: "Процессы", color: "#3de8ff" },
  evolution: { label: "Эволюция", color: "#fb7185" },
  removal: { label: "Удаление", color: "#ff4d6d" },
  system: { label: "Система", color: "#cbd5e1" },
};
