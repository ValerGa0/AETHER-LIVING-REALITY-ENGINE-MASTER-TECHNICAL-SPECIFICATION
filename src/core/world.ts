import type { Archetype, Entity, EntityKind, EntityPatch, Link, Op, World, WorldEvent } from "./types";

export const emptyWorld = (): World => ({ entities: {}, links: {} });

const NESTED = ["domain", "agent", "process", "tool", "compute", "connector", "payload"] as const;

export function mergeEntity(e: Entity, patch: EntityPatch): Entity {
  const next = { ...e, ...patch } as Entity;
  const bag = next as unknown as Record<string, unknown>;
  for (const key of NESTED) {
    const p = patch[key];
    if (p && e[key]) bag[key] = { ...(e[key] as object), ...(p as object) };
  }
  return next;
}

/** Mutates the world container; entity objects themselves stay immutable. */
function applyMutable(w: World, ops: Op[]) {
  for (const op of ops) {
    switch (op.op) {
      case "add":
        w.entities[op.entity.id] = op.entity;
        break;
      case "patch": {
        const e = w.entities[op.id];
        if (e) w.entities[op.id] = mergeEntity(e, op.patch);
        break;
      }
      case "remove":
        delete w.entities[op.id];
        for (const l of Object.values(w.links)) if (l.from === op.id || l.to === op.id) delete w.links[l.id];
        break;
      case "link":
        w.links[op.link.id] = op.link;
        break;
      case "unlink":
        delete w.links[op.id];
        break;
    }
  }
}

export function applyOps(world: World, ops: Op[]): World {
  if (!ops.length) return world;
  const next: World = { entities: { ...world.entities }, links: { ...world.links } };
  applyMutable(next, ops);
  return next;
}

/** Reconstruct reality as it was right after event `uptoSeq`. */
export function replay(events: WorldEvent[], uptoSeq = Number.POSITIVE_INFINITY): World {
  const w = emptyWorld();
  for (const ev of events) {
    if (ev.seq > uptoSeq) break;
    applyMutable(w, ev.ops);
  }
  return w;
}

export const entitiesOf = (w: World): Entity[] => Object.values(w.entities);
export const byKind = (w: World, kind: EntityKind) => entitiesOf(w).filter((e) => e.kind === kind);
export const findDomain = (w: World, archetype: Archetype) =>
  entitiesOf(w).find((e) => e.kind === "domain" && e.domain?.archetype === archetype);
export const linksOf = (w: World, id: string): Link[] =>
  Object.values(w.links).filter((l) => l.from === id || l.to === id);

export const totalCapacity = (w: World) => byKind(w, "compute").reduce((s, c) => s + (c.compute?.capacity ?? 0), 0);
export const activeProcesses = (w: World) => byKind(w, "process").filter((p) => p.state === "ACTIVE");

export function domainColorOf(w: World, e: Entity): string {
  if (e.domain) return e.domain.color;
  const d = e.domainId ? w.entities[e.domainId] : undefined;
  return d?.domain?.color ?? "#94a3b8";
}

/** Directed provenance: where did this come from, and what did it lead to. */
export function lineage(w: World, id: string) {
  const depth = new Map<string, number>([[id, 0]]);
  const links = new Set<string>();
  const directed = Object.values(w.links).filter((l) => l.type !== "relates");
  const walk = (dir: -1 | 1) => {
    let frontier = [id];
    const seen = new Set([id]);
    let level = 0;
    while (frontier.length) {
      level++;
      const next: string[] = [];
      for (const cur of frontier) {
        for (const l of directed) {
          const src = dir === -1 ? l.to : l.from;
          const dst = dir === -1 ? l.from : l.to;
          if (src !== cur || !w.entities[dst]) continue;
          links.add(l.id);
          if (!seen.has(dst)) {
            seen.add(dst);
            if (!depth.has(dst)) depth.set(dst, dir * level);
            next.push(dst);
          }
        }
      }
      frontier = next;
    }
  };
  walk(-1);
  walk(1);
  return { depth, links };
}

export interface WorldDiff {
  added: string[];
  removed: string[];
  changed: { id: string; fields: string[] }[];
  addedLinks: string[];
  removedLinks: string[];
}

const same = (a: unknown, b: unknown) => a === b || JSON.stringify(a) === JSON.stringify(b);

export function diffWorlds(a: World, b: World): WorldDiff {
  const added = Object.keys(b.entities).filter((id) => !a.entities[id]);
  const removed = Object.keys(a.entities).filter((id) => !b.entities[id]);
  const changed: WorldDiff["changed"] = [];
  for (const id of Object.keys(b.entities)) {
    const x = a.entities[id];
    const y = b.entities[id];
    if (!x || x === y) continue;
    const fields: string[] = [];
    const keys = new Set([...Object.keys(x), ...Object.keys(y)]) as Set<keyof Entity>;
    for (const k of keys) {
      if (same(x[k], y[k])) continue;
      if ((NESTED as readonly string[]).includes(k)) {
        const xs = (x[k] ?? {}) as Record<string, unknown>;
        const ys = (y[k] ?? {}) as Record<string, unknown>;
        for (const sk of new Set([...Object.keys(xs), ...Object.keys(ys)])) {
          if (!same(xs[sk], ys[sk])) fields.push(`${k}.${sk}`);
        }
      } else fields.push(k);
    }
    if (fields.length) changed.push({ id, fields });
  }
  return {
    added,
    removed,
    changed,
    addedLinks: Object.keys(b.links).filter((id) => !a.links[id]),
    removedLinks: Object.keys(a.links).filter((id) => !b.links[id]),
  };
}
