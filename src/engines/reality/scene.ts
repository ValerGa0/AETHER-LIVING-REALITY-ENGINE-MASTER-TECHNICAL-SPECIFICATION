// Declarative description of what reality should look like; the engine reconciles to it.

import type { Entity, Link, World, WorldEvent } from "../../core/types";
import { diffWorlds, lineage, replay } from "../../core/world";
import type { TimeView } from "../../core/store";
import type { ViewMode, VisualStyle } from "./materials";

export interface SceneModel {
  entities: { entity: Entity; style: VisualStyle }[];
  links: { link: Link; style: VisualStyle }[];
  selectedId: string | null;
  selectedLinkId: string | null;
  openedId: string | null;
  focus: { entities: Set<string>; links: Set<string> } | null;
  mode: ViewMode;
  live: boolean;
}

export interface SceneInput {
  world: World;
  events: WorldEvent[];
  timeView: TimeView;
  sandbox: World | null;
  bridgeOverlay?: { entities: Entity[]; links: Link[]; mergedWorld: World };
  preview: { entity: Entity | null; links: Link[] } | null;
  selection: { type: "entity" | "link"; id: string } | null;
  openedId: string | null;
  traceId: string | null;
  mode: ViewMode;
}

/** The world as seen from the current point in time. */
export function visibleWorld(world: World, events: WorldEvent[], timeView: TimeView): World {
  if (timeView.kind === "past") return replay(events, timeView.seq);
  if (timeView.kind === "compare") return replay(events, timeView.b);
  return world;
}

export function buildSceneModel(i: SceneInput): SceneModel {
  const view = visibleWorld(i.world, i.events, i.timeView);
  const entities = new Map(Object.values(view.entities).map((e) => [e.id, { entity: e, style: "solid" as VisualStyle }]));
  const links = new Map(Object.values(view.links).map((l) => [l.id, { link: l, style: "solid" as VisualStyle }]));

  if (i.timeView.kind === "compare") {
    const before = replay(i.events, i.timeView.a);
    const d = diffWorlds(before, view);
    d.added.forEach((id) => entities.set(id, { entity: view.entities[id], style: "added" }));
    d.removed.forEach((id) => entities.set(id, { entity: before.entities[id], style: "removed" }));
    d.changed.forEach(({ id }) => entities.set(id, { entity: view.entities[id], style: "changed" }));
    d.addedLinks.forEach((id) => links.set(id, { link: view.links[id], style: "added" }));
    d.removedLinks.forEach((id) => links.set(id, { link: before.links[id], style: "removed" }));
  } else if (i.timeView.kind === "live" && i.sandbox) {
    const d = diffWorlds(i.world, i.sandbox);
    d.added.forEach((id) => entities.set(id, { entity: i.sandbox!.entities[id], style: "ghost" }));
    d.changed.forEach(({ id }) => entities.set(id, { entity: i.sandbox!.entities[id], style: "changed" }));
    d.removed.forEach((id) => entities.set(id, { entity: i.world.entities[id], style: "removed" }));
    d.addedLinks.forEach((id) => links.set(id, { link: i.sandbox!.links[id], style: "ghost" }));
    d.removedLinks.forEach((id) => links.set(id, { link: i.world.links[id], style: "removed" }));
  }

  if (i.bridgeOverlay && i.timeView.kind === "live") {
    for (const e of i.bridgeOverlay.entities) entities.set(e.id, { entity: e, style: "solid" });
    for (const l of i.bridgeOverlay.links) links.set(l.id, { link: l, style: "solid" });
  }

  if (i.preview && i.timeView.kind === "live") {
    const pe = i.preview.entity;
    if (pe) entities.set(pe.id, { entity: pe, style: "ghost" });
    i.preview.links.forEach((l) => links.set(l.id, { link: l, style: "ghost" }));
  }

  const traceWorld = i.bridgeOverlay && i.timeView.kind === "live" ? i.bridgeOverlay.mergedWorld : view;
  let focus: SceneModel["focus"] = null;
  if (i.traceId && traceWorld.entities[i.traceId]) {
    const lin = lineage(traceWorld, i.traceId);
    const ids = new Set(lin.depth.keys());
    for (const id of [...ids]) {
      const d = traceWorld.entities[id]?.domainId;
      if (d) ids.add(d);
    }
    focus = { entities: ids, links: lin.links };
  }

  return {
    entities: [...entities.values()],
    links: [...links.values()],
    selectedId: i.selection?.type === "entity" ? i.selection.id : null,
    selectedLinkId: i.selection?.type === "link" ? i.selection.id : null,
    openedId: i.openedId,
    focus,
    mode: i.mode,
    live: i.timeView.kind === "live",
  };
}
