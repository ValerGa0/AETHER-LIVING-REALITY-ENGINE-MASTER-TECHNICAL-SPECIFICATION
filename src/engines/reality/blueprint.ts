// Universal component generator: description (kind, type, purpose) → parametric blueprint.
// Nothing is pre-built per object; unknown types still receive their own stable form.

import type { Archetype, Entity } from "../../core/types";
import { hashString, mulberry32 } from "../../core/rng";
import { OPERATIONS } from "../intelligence/operations";

export type Family =
  | "stack"
  | "crystal"
  | "gimbal"
  | "drone"
  | "forge"
  | "tower"
  | "prism"
  | "gate"
  | "spire"
  | "archive"
  | "hangar"
  | "observatory"
  | "gantry"
  | "lattice"
  | "helix"
  | "orbit"
  | "bastion"
  | "cluster";

export const FAMILY_LABEL: Record<Family, string> = {
  stack: "слоистый монолит",
  crystal: "кристалл",
  gimbal: "кольцевой реактор",
  drone: "автономный дрон",
  forge: "кузница",
  tower: "серверная башня",
  prism: "сияющая призма",
  gate: "шлюз",
  spire: "скрученный шпиль",
  archive: "архивный круг",
  hangar: "ангар",
  observatory: "обсерватория",
  gantry: "сборочный портал",
  lattice: "вычислительная решётка",
  helix: "двойная спираль",
  orbit: "орбитальный узел",
  bastion: "бастион",
  cluster: "кластер",
};

export interface Blueprint {
  family: Family;
  sides: number;
  tiers: number;
  twist: number;
  seed: number;
  color: string;
  landmark: boolean;
  connected: boolean;
}

const RULES: [RegExp, Family][] = [
  [/защит|безопас|охран|страж|контрол|secur|guard|shield/i, "bastion"],
  [/хран|памят|архив|каталог|memory|storage|archive/i, "archive"],
  [/исслед|поиск|наблюд|анализ|discover|search|observ|analy/i, "observatory"],
  [/вычисл|расч[её]т|симул|матем|comput|simul|calc/i, "lattice"],
  [/созда|генер[аи]|синтез|сборк|констру|дизайн|код|программ|creat|generat|build|design|code/i, "gantry"],
  [/эвол|развит|оптим|улучш|адапт|био|геном|evol|improv|optim/i, "helix"],
  [/связ|сеть|интеграц|коммуник|шлюз|network|connect|api/i, "orbit"],
  [/решени|интеллект|планир|управл|гипотез|plan|decision|reason|orches/i, "spire"],
  [/агент|команд|робот|дрон|agent|swarm/i, "hangar"],
  [/знани|понят|концепт|семант|knowledge/i, "crystal"],
  [/поток|очеред|журнал|логи|данны|stream|queue|data/i, "stack"],
  [/инструмент|обработ|фильтр|tool|process/i, "forge"],
];

const ARCHETYPE_FAMILY: Record<Exclude<Archetype, "custom">, Family> = {
  intelligence: "spire",
  memory: "archive",
  agents: "hangar",
  discovery: "observatory",
  creation: "gantry",
  computation: "lattice",
  evolution: "helix",
};

const CUSTOM_FALLBACK: Family[] = ["spire", "orbit", "bastion", "cluster", "archive", "observatory", "helix", "lattice", "gantry"];
const MODULE_FALLBACK: Family[] = ["cluster", "orbit", "crystal", "stack", "forge", "bastion", "prism"];

export function familyFromDescription(text: string): Family | null {
  return RULES.find(([re]) => re.test(text))?.[1] ?? null;
}

export function describeBlueprint(e: Entity, color: string): Blueprint {
  const seed = hashString(`${e.kind}|${e.name}|${e.typeName ?? ""}|${e.purpose}`);
  const rnd = mulberry32(seed);
  const description = `${e.typeName ?? ""} ${e.name} ${e.purpose}`;
  let family: Family;
  switch (e.kind) {
    case "domain": {
      const a = e.domain?.archetype ?? "custom";
      family = a !== "custom" ? ARCHETYPE_FAMILY[a] : (familyFromDescription(`${e.name} ${e.purpose}`) ?? CUSTOM_FALLBACK[seed % CUSTOM_FALLBACK.length]);
      break;
    }
    case "data":
      family = "stack";
      break;
    case "knowledge":
      family = "crystal";
      break;
    case "process":
      family = "gimbal";
      break;
    case "agent":
      family = "drone";
      break;
    case "tool":
      family = "forge";
      break;
    case "compute":
      family = "tower";
      break;
    case "result":
      family = "prism";
      break;
    case "connector":
      family = "gate";
      break;
    default:
      family = familyFromDescription(description) ?? MODULE_FALLBACK[seed % MODULE_FALLBACK.length];
  }
  const tiers =
    e.kind === "process" && e.process
      ? OPERATIONS[e.process.operation].steps.length
      : e.kind === "compute"
        ? 4 + (e.compute?.capacity ?? 1)
        : 3 + Math.floor(rnd() * 3);
  return {
    family,
    sides: [4, 5, 6, 8][Math.floor(rnd() * 4)],
    tiers,
    twist: 0.12 + rnd() * 0.42,
    seed,
    color,
    landmark: e.kind === "domain",
    connected: !!e.connector?.connected,
  };
}

export const blueprintKey = (b: Blueprint) =>
  `${b.family}|${b.sides}|${b.tiers}|${b.twist.toFixed(3)}|${b.color}|${b.landmark}|${b.connected}`;

export function blueprintSummary(b: Blueprint): string {
  return `${FAMILY_LABEL[b.family]} · граней ${b.sides} · ярусов ${b.tiers} · закрутка ${Math.round((b.twist * 180) / Math.PI)}°`;
}
