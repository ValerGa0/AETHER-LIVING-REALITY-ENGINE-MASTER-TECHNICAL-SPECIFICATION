// Reality Engine — spatial layout. Domains are terraced platforms; components occupy a hex
// lattice on them. Removing or adding components re-packs the lattice, so space rebuilds itself.

import type { Entity } from "../../core/types";

export const SPACING = 3.15;
export const SUBSTRATE_Y = -18;

const DIRS: [number, number][] = [
  [1, 0],
  [1, -1],
  [0, -1],
  [-1, 0],
  [-1, 1],
  [0, 1],
];

/** Cells 1..n of a hex spiral (cell 0 is reserved for the domain landmark). */
export function hexSpiral(n: number): { x: number; z: number; ring: number }[] {
  const cells: { x: number; z: number; ring: number }[] = [];
  for (let k = 1; cells.length < n; k++) {
    let q = DIRS[4][0] * k;
    let r = DIRS[4][1] * k;
    for (let side = 0; side < 6; side++) {
      for (let step = 0; step < k; step++) {
        cells.push({ x: SPACING * (q + r / 2), z: SPACING * (Math.sqrt(3) / 2) * r, ring: k });
        q += DIRS[side][0];
        r += DIRS[side][1];
      }
    }
  }
  return cells.slice(0, n);
}

export function domainRadius(members: number): number {
  const ring = members ? hexSpiral(members)[members - 1].ring : 1;
  return (ring * SPACING + 1.45) / 0.866;
}

export interface Placement {
  x: number;
  y: number;
  z: number;
  radius?: number;
}

export function computeLayout(entities: Entity[]): Map<string, Placement> {
  const out = new Map<string, Placement>();
  const domains = entities.filter((e) => e.kind === "domain" && e.domain);
  const members = new Map<string, Entity[]>(domains.map((d) => [d.id, []]));
  const orphans: Entity[] = [];
  for (const e of entities) {
    if (e.kind === "domain") continue;
    const bucket = e.domainId ? members.get(e.domainId) : undefined;
    (bucket ?? orphans).push(e);
  }
  for (const d of domains) {
    const [x, y, z] = d.domain!.position;
    const list = members.get(d.id)!.sort((a, b) => a.createdAt - b.createdAt || a.id.localeCompare(b.id));
    const cells = hexSpiral(list.length);
    out.set(d.id, { x, y, z, radius: domainRadius(list.length) });
    list.forEach((e, i) => out.set(e.id, { x: x + cells[i].x, y: y + 0.28, z: z + cells[i].z }));
  }
  orphans.forEach((e, i) => {
    const a = i * 2.39996;
    out.set(e.id, { x: Math.cos(a) * (6 + i), y: 16, z: Math.sin(a) * (6 + i) });
  });
  return out;
}

/** Find free space for a new functional area, on a golden-angle spiral across several strata. */
export function findFreeDomainPosition(domains: Entity[], seed: number): [number, number, number] {
  const taken = domains.filter((d) => d.domain).map((d) => d.domain!.position);
  const levels = [6, -6, 10, -2, 2, -9];
  for (let i = 1; i < 240; i++) {
    const a = i * 2.39996 + (seed % 628) / 100;
    const r = 24 + i * 0.9;
    const pos: [number, number, number] = [
      Math.round(Math.cos(a) * r * 10) / 10,
      levels[(seed + i) % levels.length],
      Math.round(Math.sin(a) * r * 10) / 10,
    ];
    if (taken.every(([x, , z]) => Math.hypot(x - pos[0], z - pos[2]) > 21)) return pos;
  }
  return [60, 0, 0];
}
