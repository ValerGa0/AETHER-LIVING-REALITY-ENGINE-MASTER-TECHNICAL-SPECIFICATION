// REALITY ENGINE — reconciles a declarative scene model into living, procedural space.

import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { CSS2DObject, CSS2DRenderer } from "three/examples/jsm/renderers/CSS2DRenderer.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";

import type { Entity, Link } from "../../core/types";
import { ARCHETYPE_META, LINK_META, STATE_META } from "../../core/meta";
import { hashString } from "../../core/rng";
import { OPERATIONS, seriesStats } from "../intelligence/operations";
import { blueprintKey, blueprintSummary, describeBlueprint, type Blueprint } from "./blueprint";
import { buildStructure, edgesOf, G, type Structure } from "./structures";
import { createKit, disposeKit, styleKit, type MatKit, type VisualStyle } from "./materials";
import { flowMaterial, substrateMaterial } from "./shaders";
import { computeLayout, SUBSTRATE_Y, type Placement } from "./layout";
import type { SceneModel } from "./scene";

export type Pick = { type: "entity" | "link"; id: string };

export interface EngineHooks {
  onPick: (p: Pick | null) => void;
  onActivate: (p: Pick) => void;
  progressOf: (id: string) => number;
}

interface Platform {
  group: THREE.Group;
  slab: THREE.Group;
  conduit: THREE.Mesh;
  rings: THREE.Mesh[];
  pick: THREE.Mesh;
  radius: number;
}

interface EntityView {
  id: string;
  entity: Entity;
  style: VisualStyle;
  holder: THREE.Group;
  pivot: THREE.Group;
  structure: Structure;
  platform: Platform | null;
  kit: MatKit;
  bpKey: string;
  blueprint: Blueprint;
  color: string;
  target: THREE.Vector3;
  radius: number;
  spawn: number;
  dying: number | null;
  explode: number;
  appliedExplode: number;
  label: CSS2DObject;
  labelEl: HTMLDivElement;
  labelSig: string;
  pick: THREE.Mesh;
  ring: THREE.Mesh | null;
  trail: { line: THREE.Line; points: THREE.Vector3[] } | null;
  phase: number;
}

interface LinkView {
  id: string;
  link: Link;
  style: VisualStyle;
  mesh: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
  pick: THREE.Mesh;
  a: THREE.Vector3;
  b: THREE.Vector3;
  width: number;
  draw: number;
  born: number;
}

interface Pulse {
  mesh: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
  t: number;
  size: number;
}

const PI = Math.PI;
let HEX: THREE.BufferGeometry | null = null;
const hexOutline = () =>
  (HEX ??= new THREE.BufferGeometry().setFromPoints(
    Array.from({ length: 6 }, (_, i) => new THREE.Vector3(Math.sin((i / 6) * PI * 2 + PI / 6), 0, Math.cos((i / 6) * PI * 2 + PI / 6))),
  ));
const easeOutBack = (t: number) => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2);
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const damp = (rate: number, dt: number) => 1 - Math.exp(-rate * dt);

export class RealityEngine {
  private host: HTMLElement;
  private hooks: EngineHooks;
  private renderer: THREE.WebGLRenderer;
  private labels: CSS2DRenderer;
  private composer: EffectComposer;
  private bloom: UnrealBloomPass;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(45, 1, 0.5, 900);
  private controls: OrbitControls;
  private raycaster = new THREE.Raycaster();
  private views = new Map<string, EntityView>();
  private links = new Map<string, LinkView>();
  private pulses: Pulse[] = [];
  private model: SceneModel | null = null;
  private busy = new Set<string>();
  private highlighted = 0;
  private raf = 0;
  private last = performance.now();
  private time = 0;
  private keys = new Set<string>();
  private tween: { t: number; dur: number; p0: THREE.Vector3; p1: THREE.Vector3; t0: THREE.Vector3; t1: THREE.Vector3 } | null = null;
  private pointer = { x: 0, y: 0, dirty: false, inside: false };
  private down = { x: 0, y: 0, button: 0 };
  private hover: Pick | null = null;
  private inset = new THREE.Vector2();
  private insetTarget = new THREE.Vector2();
  private insets = { left: 0, right: 0, top: 0, bottom: 0 };
  private size = new THREE.Vector2(1, 1);
  private substrate: THREE.ShaderMaterial;
  private dust: THREE.Points;
  private marker: THREE.Group;
  private markerMat: THREE.MeshBasicMaterial;
  private interior: {
    id: string;
    key: string;
    group: THREE.Group;
    labels: CSS2DObject[];
    fan: { chip: CSS2DObject; marker: THREE.Mesh; side: number; y: number }[];
    radius: number;
  } | null = null;
  private resizer: ResizeObserver;
  private initialised = false;
  private cleanup: (() => void)[] = [];
  private quality = 2; // 2: full · 1: no MSAA · 0: direct render (weak GPUs)
  private frameStats = { time: 0, frames: 0, warmup: 1 };

  constructor(host: HTMLElement, hooks: EngineHooks) {
    this.host = host;
    this.hooks = hooks;

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.6));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.domElement.className = "ae-canvas";
    host.appendChild(this.renderer.domElement);

    this.labels = new CSS2DRenderer();
    this.labels.domElement.className = "ae-labels";
    host.appendChild(this.labels.domElement);

    this.scene.background = new THREE.Color("#04060c");
    this.scene.fog = new THREE.FogExp2("#04060c", 0.0042);
    this.camera.position.set(80, 70, 110);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.085;
    this.controls.rotateSpeed = 0.7;
    this.controls.minDistance = 4;
    this.controls.maxDistance = 240;
    this.controls.maxPolarAngle = PI * 0.62;
    this.controls.zoomToCursor = true;
    this.controls.screenSpacePanning = true;
    this.controls.addEventListener("start", () => (this.tween = null));

    this.scene.add(new THREE.HemisphereLight(0x9fb4ff, 0x07070f, 1.1));
    const key = new THREE.DirectionalLight(0xc9d8ff, 1.6);
    key.position.set(30, 60, 20);
    const rim = new THREE.DirectionalLight(0xff8fc7, 0.55);
    rim.position.set(-40, 10, -30);
    this.scene.add(key, rim);

    this.substrate = substrateMaterial();
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(420, 420), this.substrate);
    floor.rotation.x = -PI / 2;
    floor.position.y = SUBSTRATE_Y;
    this.scene.add(floor);

    const n = 900;
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 220;
      pos[i * 3 + 1] = Math.random() * 90 - 20;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 220;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    this.dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ color: 0x6b7fb8, size: 0.14, transparent: true, opacity: 0.55, depthWrite: false }));
    this.scene.add(this.dust);

    // Selection marker.
    this.marker = new THREE.Group();
    this.markerMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9, depthWrite: false });
    for (let i = 0; i < 4; i++) {
      const arc = new THREE.Mesh(G.torus(1, 0.011, 24, PI * 0.22), this.markerMat);
      arc.rotation.set(-PI / 2, 0, (i * PI) / 2);
      this.marker.add(arc);
    }
    this.marker.visible = false;
    this.scene.add(this.marker);

    this.bloom = new UnrealBloomPass(new THREE.Vector2(2, 2), 0.55, 0.42, 0.86);
    this.composer = this.buildComposer(4);

    this.resizer = new ResizeObserver(() => this.resize());
    this.resizer.observe(host);
    this.resize();
    this.bindInput();
    this.raf = requestAnimationFrame(this.frame);
  }

  // ------------------------------------------------------------ public API

  update(model: SceneModel) {
    this.model = model;
    const entities = model.entities.map((s) => s.entity);
    const byId = new Map(entities.map((e) => [e.id, e]));
    const layout = computeLayout(entities);
    this.computeBusy(entities);
    this.highlighted = model.entities.filter((s) => s.style !== "solid").length;

    const seen = new Set<string>();
    for (const { entity, style } of model.entities) {
      seen.add(entity.id);
      const color = entity.domain?.color ?? byId.get(entity.domainId ?? "")?.domain?.color ?? "#9aa8c7";
      const bp = describeBlueprint(entity, color);
      const key = blueprintKey(bp);
      const place = layout.get(entity.id) ?? { x: 0, y: 14, z: 0 };
      let v = this.views.get(entity.id);
      if (v && v.entity.kind !== entity.kind) {
        this.destroyView(v);
        v = undefined;
      }
      if (!v) {
        v = this.createView(entity, style, bp, key, color, place);
        this.views.set(entity.id, v);
      } else if (v.bpKey !== key) this.rebuild(v, bp, key, color);
      v.entity = entity;
      v.style = style;
      if (v.dying !== null) {
        v.dying = null;
        v.spawn = 0.4;
      }
      v.target.set(place.x, place.y, place.z);
      v.radius = place.radius ?? v.structure.radius;
      this.refreshLabel(v);
    }
    for (const v of this.views.values()) if (!seen.has(v.id) && v.dying === null) v.dying = 0;

    const seenLinks = new Set<string>();
    for (const { link, style } of model.links) {
      seenLinks.add(link.id);
      let lv = this.links.get(link.id);
      if (!lv) {
        lv = this.createLink(link, style);
        this.links.set(link.id, lv);
      }
      lv.link = link;
      lv.style = style;
    }
    for (const [id, lv] of this.links) if (!seenLinks.has(id)) this.destroyLink(lv);

    this.restyle();
    this.refreshInterior();
    this.initialised = true;
  }

  pulse(ids: string[], color: string) {
    for (const id of ids.slice(0, 4)) {
      const v = this.views.get(id);
      if (v) this.addPulse(v.entity.kind === "domain" ? v.target : v.holder.position, color, v.entity.kind === "domain" ? v.radius * 1.1 : 2.6);
    }
  }

  focus(id: string, close = false) {
    const v = this.views.get(id);
    if (!v) return;
    const target = v.target.clone();
    if (v.entity.kind === "agent") target.copy(this.agentDestination(v));
    target.y += v.structure.height * 0.45;
    const dir = this.camera.position.clone().sub(this.controls.target).normalize();
    const home = v.entity.domainId ? this.views.get(v.entity.domainId) : undefined;
    if (v.entity.kind !== "domain" && home) {
      // Approach from outside the platform so the landmark stays behind the component.
      const out = v.target.clone().sub(home.target).setY(0);
      if (out.lengthSq() > 0.5) dir.copy(out.normalize()).add(new THREE.Vector3(0.18, 0, 0.3)).setY(0).normalize().setY(0.66);
    }
    dir.y = clamp(dir.y, 0.46, 0.72);
    dir.normalize();
    const base = v.entity.kind === "domain" ? v.radius * (close ? 2.5 : 3.3) : close ? 13.5 : 15;
    const dist = base * Math.max(1, 1.15 / this.camera.aspect);
    this.flyTo(target.clone().addScaledVector(dir, dist), target);
  }

  /** Fit every functional area into the unobstructed part of the screen. */
  overview(top = false) {
    const points: THREE.Vector3[] = [];
    for (const v of this.views.values()) {
      if (v.entity.kind !== "domain" || v.dying !== null) continue;
      const p = v.target;
      const r = v.radius;
      points.push(
        new THREE.Vector3(p.x + r, p.y, p.z),
        new THREE.Vector3(p.x - r, p.y, p.z),
        new THREE.Vector3(p.x, p.y, p.z + r),
        new THREE.Vector3(p.x, p.y, p.z - r),
        new THREE.Vector3(p.x, p.y + v.structure.height + 0.5, p.z),
        new THREE.Vector3(p.x, p.y - 3.5, p.z + r * 0.6),
      );
    }
    if (!points.length) points.push(new THREE.Vector3(20, 0, 20), new THREE.Vector3(-20, 0, -20));
    this.fit(points, top ? new THREE.Vector3(0.001, 1, 0.12) : new THREE.Vector3(0.3, 0.6, 0.74));
  }

  /** Bring a set of components (e.g. a traced route) into view. */
  frameEntities(ids: Iterable<string>) {
    const points: THREE.Vector3[] = [];
    for (const id of ids) {
      const v = this.views.get(id);
      if (!v || v.entity.kind === "domain") continue;
      const p = v.target;
      points.push(
        new THREE.Vector3(p.x - 3, p.y - 1, p.z),
        new THREE.Vector3(p.x + 3, p.y - 1, p.z),
        new THREE.Vector3(p.x, p.y + v.structure.height + 3, p.z),
        new THREE.Vector3(p.x, p.y - 1, p.z + 3),
      );
    }
    if (points.length) this.fit(points, new THREE.Vector3(0.3, 0.66, 0.69));
  }

  private fit(points: THREE.Vector3[], viewFrom: THREE.Vector3) {
    const center = new THREE.Box3().setFromPoints(points).getCenter(new THREE.Vector3());
    const dir = viewFrom.normalize();
    const forward = dir.clone().negate();
    const right = new THREE.Vector3().crossVectors(forward, this.camera.up).normalize();
    const up = new THREE.Vector3().crossVectors(right, forward).normalize();
    const { x: w, y: h } = this.size;
    const tanV = Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2)) * Math.max(0.45, (h - this.insets.top - this.insets.bottom) / h) * 0.95;
    const tanH = Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2)) * this.camera.aspect * Math.max(0.45, (w - this.insets.left - this.insets.right) / w) * 0.93;
    let dist = 18;
    const rel = new THREE.Vector3();
    for (let pass = 0; pass < 3; pass++) {
      dist = 18;
      for (const p of points) {
        rel.subVectors(p, center);
        const depth = rel.dot(forward);
        dist = Math.max(dist, Math.abs(rel.dot(right)) / tanH - depth, Math.abs(rel.dot(up)) / tanV - depth);
      }
      // Re-centre on the projected extents, then measure again.
      const ext = new THREE.Box2();
      for (const p of points) {
        rel.subVectors(p, center);
        const depth = dist + rel.dot(forward);
        ext.expandByPoint(new THREE.Vector2(rel.dot(right) / depth, rel.dot(up) / depth));
      }
      const mid = ext.getCenter(new THREE.Vector2());
      center.addScaledVector(right, mid.x * dist).addScaledVector(up, mid.y * dist);
    }
    this.flyTo(center.clone().addScaledVector(dir, dist), center, 1.4);
  }

  setInsets(left: number, right: number, top: number, bottom: number) {
    this.insets = { left, right, top, bottom };
    this.insetTarget.set((right - left) / 2, (bottom - top) / 2);
  }

  dispose() {
    cancelAnimationFrame(this.raf);
    this.resizer.disconnect();
    this.cleanup.forEach((f) => f());
    this.clearInterior();
    for (const v of [...this.views.values()]) this.destroyView(v);
    for (const l of [...this.links.values()]) this.destroyLink(l);
    this.controls.dispose();
    this.composer.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
    this.labels.domElement.remove();
  }

  // ------------------------------------------------------------ rendering quality

  private buildComposer(samples: number) {
    const target = new THREE.WebGLRenderTarget(2, 2, { type: THREE.HalfFloatType, samples });
    const composer = new EffectComposer(this.renderer, target);
    composer.addPass(new RenderPass(this.scene, this.camera));
    composer.addPass(this.bloom);
    composer.addPass(new OutputPass());
    return composer;
  }

  /** Lower fidelity when frames are consistently slow, so interaction stays responsive. */
  private adaptQuality(elapsed: number) {
    const s = this.frameStats;
    s.time += elapsed;
    s.frames++;
    if (s.time < 1.5 || s.frames < 3) return;
    const average = s.time / s.frames;
    s.time = 0;
    s.frames = 0;
    if (s.warmup > 0) {
      s.warmup--;
      return;
    }
    if (average < 1 / 30 || this.quality === 0) return;
    this.quality--;
    this.composer.dispose();
    this.renderer.setPixelRatio(1);
    this.labels.domElement.dataset.quality = String(this.quality);
    if (this.quality === 1) this.composer = this.buildComposer(0);
    s.warmup = 1;
    this.resize();
  }

  // ------------------------------------------------------------ construction

  private createView(entity: Entity, style: VisualStyle, bp: Blueprint, key: string, color: string, place: Placement): EntityView {
    const holder = new THREE.Group();
    holder.position.set(place.x, place.y, place.z);
    const pivot = new THREE.Group();
    holder.add(pivot);
    const kit = createKit();
    const structure = buildStructure(bp, kit);
    const isDomain = entity.kind === "domain";
    if (isDomain) structure.root.position.y = 0.24;
    pivot.add(structure.root);

    const labelEl = document.createElement("div");
    const label = new CSS2DObject(labelEl);
    label.center.set(0.5, 1);
    holder.add(label);

    const pick = new THREE.Mesh(G.cyl(1, 1, 1, 8), kit.off);
    pick.visible = false;
    pick.userData = { type: "entity", id: entity.id, domain: false };
    holder.add(pick);

    let platform: Platform | null = null;
    let ring: THREE.Mesh | null = null;
    if (isDomain) platform = this.createPlatform(holder, kit, entity.id, place);
    else {
      const cell = new THREE.LineLoop(hexOutline(), kit.edge);
      cell.scale.setScalar(1.62);
      cell.position.y = -0.015;
      pivot.add(cell);
      ring = new THREE.Mesh(G.torus(1, 0.024, 56), kit.beacon);
      ring.rotation.x = -PI / 2;
      ring.position.y = 0.03;
      pivot.add(ring);
    }

    let trail: EntityView["trail"] = null;
    if (entity.kind === "agent") {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(36 * 3), 3));
      const line = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: "#fbbf24", transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false }));
      line.frustumCulled = false;
      this.scene.add(line);
      trail = { line, points: Array.from({ length: 36 }, () => holder.position.clone().setY(holder.position.y + 1)) };
    }

    this.scene.add(holder);
    const delay = this.initialised ? 0 : -(hashString(entity.id) % 1000) / 900 - (isDomain ? 0 : 0.35);
    pivot.scale.setScalar(0.001);
    const view: EntityView = {
      id: entity.id,
      entity,
      style,
      holder,
      pivot,
      structure,
      platform,
      kit,
      bpKey: key,
      blueprint: bp,
      color,
      target: holder.position.clone(),
      radius: place.radius ?? structure.radius,
      spawn: delay,
      dying: null,
      explode: 0,
      appliedExplode: 0,
      label,
      labelEl,
      labelSig: "",
      pick,
      ring,
      trail,
      phase: (hashString(entity.id) % 628) / 100,
    };
    this.fitView(view);
    if (this.initialised) this.addPulse(holder.position, style === "ghost" ? "#f07bff" : color, isDomain ? (place.radius ?? 6) * 1.2 : 4);
    return view;
  }

  private createPlatform(holder: THREE.Group, kit: MatKit, id: string, place: Placement): Platform {
    const group = new THREE.Group();
    const slab = new THREE.Group();
    group.add(slab);
    const top = new THREE.Mesh(G.cyl(1, 0.955, 0.46, 6), kit.body);
    top.position.y = -0.01;
    top.add(new THREE.LineSegments(edgesOf(top.geometry), kit.edge));
    slab.add(top);
    const hex = (r: number, y: number) => {
      const pts = Array.from({ length: 6 }, (_, i) => {
        const a = (i / 6) * PI * 2;
        return new THREE.Vector3(Math.sin(a) * r, y, Math.cos(a) * r);
      });
      slab.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), kit.edge));
    };
    hex(0.86, 0.235);
    hex(0.44, 0.235);
    const rim = new THREE.Mesh(G.torus(1.02, 0.004, 6), kit.accent);
    rim.rotation.set(-PI / 2, 0, PI / 6);
    rim.position.y = 0.16;
    slab.add(rim);
    const root = new THREE.Mesh(G.cyl(0.62, 0.08, 2.4, 6), kit.body);
    root.position.y = -1.45;
    root.add(new THREE.LineSegments(edgesOf(root.geometry), kit.edge));
    slab.add(root);

    const conduit = new THREE.Mesh(G.cyl(0.05, 0.05, 1, 6), kit.glass);
    const len = Math.max(1, place.y - SUBSTRATE_Y - 2.6);
    conduit.scale.y = len;
    conduit.position.y = -2.6 - len / 2;
    group.add(conduit);
    const rings: THREE.Mesh[] = [];
    for (let i = 0; i < 3; i++) {
      const r = new THREE.Mesh(G.torus(0.45, 0.012, 24), kit.glass);
      r.rotation.x = -PI / 2;
      group.add(r);
      rings.push(r);
    }
    const base = new THREE.LineLoop(hexOutline(), kit.edge);
    base.scale.setScalar(2.4);
    base.position.y = SUBSTRATE_Y - place.y + 0.05;
    group.add(base);

    const pick = new THREE.Mesh(G.cyl(1, 1, 0.5, 6), kit.off);
    pick.visible = false;
    pick.userData = { type: "entity", id, domain: true };
    group.add(pick);
    holder.add(group);
    return { group, slab, conduit, rings, pick, radius: (place.radius ?? 6) * 0.6 };
  }

  private fitView(v: EntityView) {
    const h = v.structure.height;
    const isDomain = v.entity.kind === "domain";
    const r = isDomain ? v.structure.radius : Math.max(1, v.structure.radius);
    v.pick.scale.set(r, h, r);
    v.pick.position.y = h / 2;
    v.label.position.set(0, h + 0.35, 0);
    if (isDomain) v.label.center.set(0.5, 0);
    if (v.ring) v.ring.scale.setScalar(v.structure.radius * 1.22);
  }

  private rebuild(v: EntityView, bp: Blueprint, key: string, color: string) {
    v.pivot.remove(v.structure.root);
    v.structure.dispose();
    v.structure = buildStructure(bp, v.kit);
    if (v.entity.kind === "domain") v.structure.root.position.y = 0.24;
    v.pivot.add(v.structure.root);
    v.blueprint = bp;
    v.bpKey = key;
    v.color = color;
    v.appliedExplode = -1;
    this.fitView(v);
    if (this.initialised) this.addPulse(v.holder.position, color, 4);
  }

  private destroyView(v: EntityView) {
    if (this.interior?.id === v.id) this.clearInterior();
    v.holder.remove(v.label);
    v.labelEl.remove();
    this.scene.remove(v.holder);
    v.structure.dispose();
    disposeKit(v.kit);
    if (v.trail) {
      this.scene.remove(v.trail.line);
      v.trail.line.geometry.dispose();
      (v.trail.line.material as THREE.Material).dispose();
    }
    this.views.delete(v.id);
  }

  private createLink(link: Link, style: VisualStyle): LinkView {
    const mesh = new THREE.Mesh(new THREE.BufferGeometry() as THREE.BufferGeometry, flowMaterial(LINK_META[link.type].color));
    mesh.frustumCulled = false;
    const pick = new THREE.Mesh(new THREE.BufferGeometry(), mesh.material);
    pick.visible = false;
    pick.userData = { type: "link", id: link.id };
    this.scene.add(mesh, pick);
    return {
      id: link.id,
      link,
      style,
      mesh,
      pick,
      a: new THREE.Vector3(Number.NaN, 0, 0),
      b: new THREE.Vector3(),
      width: 0,
      draw: this.initialised ? 0 : -0.8,
      born: performance.now(),
    };
  }

  private destroyLink(l: LinkView) {
    this.scene.remove(l.mesh, l.pick);
    l.mesh.geometry.dispose();
    l.pick.geometry.dispose();
    l.mesh.material.dispose();
    this.links.delete(l.id);
  }

  private computeBusy(entities: Entity[]) {
    const busy = new Set<string>();
    const computes = entities.filter((e) => e.kind === "compute").sort((a, b) => a.createdAt - b.createdAt);
    let load = 0;
    for (const p of entities) {
      if (p.kind !== "process" || p.state !== "ACTIVE" || !p.process) continue;
      load++;
      [p.id, p.domainId, p.process.agentId, p.process.toolId, ...p.process.inputs].forEach((id) => id && busy.add(id));
    }
    for (const c of computes) {
      if (load <= 0) break;
      busy.add(c.id);
      if (c.domainId) busy.add(c.domainId);
      load -= c.compute?.capacity ?? 1;
    }
    this.busy = busy;
  }

  private refreshLabel(v: EntityView) {
    const e = v.entity;
    const sig = `${e.name}|${e.state}|${v.style}|${e.synthetic}|${v.color}`;
    if (v.labelSig === sig) return;
    v.labelSig = sig;
    const el = v.labelEl;
    el.className = `ae-label ae-label--${v.style}${e.kind === "domain" ? " ae-label--domain" : ""}`;
    el.style.setProperty("--tone", e.kind === "domain" ? v.color : STATE_META[e.state].color);
    el.replaceChildren();
    const span = (cls: string, text = "") => {
      const s = document.createElement("span");
      s.className = cls;
      s.textContent = text;
      el.appendChild(s);
      return s;
    };
    if (e.kind !== "domain") span("ae-dot");
    span("ae-name", e.name);
    if (e.kind === "domain") span("ae-sub", ARCHETYPE_META[e.domain!.archetype].en);
    const tag =
      v.style === "ghost" ? "ПРОТОТИП" : v.style === "added" ? "+ НОВОЕ" : v.style === "removed" ? "− УДАЛЕНО" : v.style === "changed" ? "Δ ИЗМЕНЕНО" : "";
    if (tag) span("ae-tag ae-tag--style", tag);
    else if (e.kind !== "domain" && e.state !== "IDLE" && e.state !== "DEMO") span("ae-tag ae-tag--state", STATE_META[e.state].label);
    else if (e.kind !== "domain" && e.synthetic && e.state === "DEMO") span("ae-tag", "DEMO");
  }

  private restyle() {
    const m = this.model;
    if (!m) return;
    for (const v of this.views.values()) {
      styleKit(v.kit, {
        color: v.color,
        stateColor: STATE_META[v.entity.state].color,
        style: v.style,
        mode: m.mode,
        dim: m.focus ? !m.focus.entities.has(v.id) : false,
        selected: m.selectedId === v.id,
        hovered: this.hover?.type === "entity" && this.hover.id === v.id,
        isDomain: v.entity.kind === "domain",
      });
    }
    this.substrate.uniforms.uColor.value.set(m.mode === "blueprint" ? "#5b9dff" : "#3b5bb5");
    this.substrate.uniforms.uOpacity.value = m.mode === "blueprint" ? 1.6 : 1;
    this.bloom.strength = m.mode === "blueprint" ? 0.3 : 0.55;
  }

  // ------------------------------------------------------------ interior (opened component)

  private refreshInterior() {
    const m = this.model;
    const v = m?.openedId ? this.views.get(m.openedId) : undefined;
    if (!v || v.entity.kind === "domain") return this.clearInterior();
    const e = v.entity;
    const key = `${e.id}|${e.state}|${e.process?.step}|${e.payload?.series?.length}|${e.agent?.completed}`;
    if (this.interior?.id === e.id && this.interior.key === key) return;
    this.clearInterior();
    const group = new THREE.Group();
    const labels: CSS2DObject[] = [];
    const fan: NonNullable<RealityEngine["interior"]>["fan"] = [];
    const R = v.structure.radius + 0.95;
    const y = v.structure.height * 0.55;

    const addLabel = (text: string, pos: THREE.Vector3, tone = v.color, cls = "") => {
      const el = document.createElement("div");
      el.className = `ae-chip ${cls}`;
      el.style.setProperty("--tone", tone);
      el.textContent = text;
      const obj = new CSS2DObject(el);
      obj.position.copy(pos);
      if (cls.includes("ae-chip--right")) obj.center.set(0, 0.5);
      if (cls.includes("ae-chip--left")) obj.center.set(1, 0.5);
      group.add(obj);
      labels.push(obj);
      return obj;
    };

    const series = e.payload?.series;
    if (series && series.length > 1) {
      const st = seriesStats(series);
      const marks = new Set(e.payload?.marks ?? []);
      const bars = new THREE.InstancedMesh(G.box(1, 1, 1), new THREE.MeshBasicMaterial({ color: 0xffffff }), series.length);
      const mtx = new THREE.Matrix4();
      const base = new THREE.Color(v.color);
      series.forEach((val, i) => {
        const a = (i / series.length) * PI * 2 - PI / 2;
        const h = 0.12 + ((val - st.min) / (st.max - st.min || 1)) * 1.6;
        mtx.compose(
          new THREE.Vector3(Math.cos(a) * R, 0.1 + h / 2, Math.sin(a) * R),
          new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -a),
          new THREE.Vector3(0.07, h, Math.min(0.09, (2 * PI * R) / series.length / 1.6)),
        );
        bars.setMatrixAt(i, mtx);
        bars.setColorAt(i, marks.has(i) ? new THREE.Color("#ff4d6d").multiplyScalar(2) : base.clone().multiplyScalar(0.55 + (val - st.min) / (st.max - st.min || 1)));
      });
      group.add(bars);
    }

    const items: { text: string; tone?: string; cls?: string }[] = [];
    if (e.process) {
      const def = OPERATIONS[e.process.operation];
      def.steps.forEach((s, i) =>
        items.push({
          text: `${i < e.process!.step ? "✓" : e.state === "ACTIVE" && i === e.process!.step ? "▶" : "○"} ${i + 1}. ${s}`,
          tone: i < e.process!.step ? STATE_META.COMPLETED.color : e.state === "ACTIVE" && i === e.process!.step ? STATE_META.ACTIVE.color : STATE_META.IDLE.color,
        }),
      );
    } else if (e.agent) {
      e.agent.capabilities.forEach((c) => items.push({ text: `⬡ ${OPERATIONS[c].label}` }));
      items.push({ text: `Выполнено: ${e.agent.completed}` }, { text: `Скорость ×${e.agent.speed}` });
    } else if (e.tool) {
      items.push({ text: `Операция: ${OPERATIONS[e.tool.operation].label}` }, { text: `Использований: ${e.tool.uses}` });
      if (e.tool.formula) items.push({ text: `x → ${e.tool.formula.slice(0, 48)}`, cls: "ae-chip--mono" });
    } else if (e.compute) {
      items.push({ text: `Слотов: ${e.compute.capacity}` }, { text: this.busy.has(e.id) ? "Загружен" : "Свободен", tone: this.busy.has(e.id) ? STATE_META.ACTIVE.color : undefined });
    } else if (e.connector) {
      items.push({ text: `Провайдер: ${e.connector.provider}` }, { text: e.connector.connected ? "DEMO-эмуляция" : "NOT CONNECTED", tone: STATE_META[e.state].color });
    } else if (e.payload?.metrics) {
      Object.entries(e.payload.metrics).forEach(([k, val]) => items.push({ text: `${k}: ${val}` }));
    } else if (e.payload?.tags) {
      e.payload.tags.forEach((t) => items.push({ text: `# ${t}` }));
    } else if (e.kind === "module") {
      const [family, sides, tiers] = blueprintSummary(v.blueprint).split(" · ");
      items.push({ text: `Тип: ${e.typeName}` }, { text: `Форма: ${family}` }, { text: sides }, { text: tiers });
    }

    const n = items.length;
    items.slice(0, 10).forEach((it, i) => {
      const count = Math.min(n, 10);
      // Fan the chips to the sides so they never stack on top of each other.
      const side = i % 2 ? 1 : -1;
      const row = Math.floor(i / 2);
      const rows = Math.ceil(count / 2);
      const marker = new THREE.Mesh(G.oct(0.09), v.kit.accent);
      group.add(marker);
      const chip = addLabel(it.text, new THREE.Vector3(), it.tone, `${it.cls ?? ""} ${side > 0 ? "ae-chip--right" : "ae-chip--left"}`);
      fan.push({ chip, marker, side, y: y + ((rows - 1) / 2 - row) * 0.72 });
    });
    const ring = new THREE.Mesh(G.torus(1, 0.008, 96), v.kit.accent);
    ring.rotation.x = -PI / 2;
    ring.scale.setScalar(R);
    ring.position.y = 0.06;
    group.add(ring);

    v.holder.add(group);
    this.interior = { id: e.id, key, group, labels, fan, radius: R };
    this.orientInterior();
  }

  private orientInterior() {
    if (!this.interior) return;
    const right = new THREE.Vector3(1, 0, 0).applyQuaternion(this.camera.quaternion).setY(0).normalize();
    for (const f of this.interior.fan) {
      f.marker.position.copy(right).multiplyScalar(f.side * this.interior.radius).setY(f.y);
      f.chip.position.copy(right).multiplyScalar(f.side * (this.interior.radius + 0.35)).setY(f.y);
    }
  }

  private clearInterior() {
    if (!this.interior) return;
    const { group, labels } = this.interior;
    labels.forEach((l) => {
      group.remove(l);
      l.element.remove();
    });
    group.traverse((o) => {
      if (o instanceof THREE.InstancedMesh) {
        (o.material as THREE.Material).dispose();
        o.dispose();
      }
    });
    group.removeFromParent();
    this.interior = null;
  }

  // ------------------------------------------------------------ frame loop

  private frame = () => {
    this.raf = requestAnimationFrame(this.frame);
    const now = performance.now();
    const elapsed = (now - this.last) / 1000;
    const dt = Math.min(elapsed, 0.1);
    this.last = now;
    if (!document.hidden && elapsed < 3) this.adaptQuality(elapsed);
    this.time += dt;
    this.moveByKeys(dt);
    this.stepTween(dt);
    this.controls.update();
    this.orientInterior();
    this.updateViews(dt);
    this.updateLinks(dt);
    this.updateEffects(dt);
    this.updateInset(dt);
    if (this.pointer.dirty) this.updateHover();
    if (this.quality > 0) this.composer.render();
    else this.renderer.render(this.scene, this.camera);
    this.labels.render(this.scene, this.camera);
  };

  private agentDestination(v: EntityView): THREE.Vector3 {
    const pid = v.entity.agent?.processId;
    const pv = pid ? this.views.get(pid) : undefined;
    if (!pv) return v.target.clone();
    const a = this.time * 0.85 + v.phase;
    return pv.holder.position.clone().add(new THREE.Vector3(Math.cos(a) * 2.05, 1.5 + Math.sin(a * 2) * 0.18, Math.sin(a) * 2.05));
  }

  private updateViews(dt: number) {
    const m = this.model;
    if (!m) return;
    for (const v of [...this.views.values()]) {
      const e = v.entity;
      const isDomain = e.kind === "domain";
      // Motion: components glide to their lattice cell; agents travel to their work.
      if (e.kind === "agent") {
        const dest = this.agentDestination(v);
        const flat = Math.hypot(dest.x - v.holder.position.x, dest.z - v.holder.position.z);
        if (flat > 3) dest.y += Math.min(8, flat * 0.24);
        v.holder.position.lerp(dest, damp(2.3, dt));
      } else v.holder.position.lerp(v.target, damp(4.5, dt));

      if (v.dying !== null) {
        v.dying += dt * 1.6;
        const k = Math.max(0.001, 1 - v.dying);
        v.pivot.scale.setScalar(k);
        v.pivot.position.y = (1 - k) * 3;
        if (v.platform) v.platform.group.scale.setScalar(k);
        v.label.visible = false;
        if (v.dying >= 1) this.destroyView(v);
        continue;
      }
      if (v.spawn < 1) {
        v.spawn = Math.min(1, v.spawn + dt * 1.05);
        const t = Math.max(0, v.spawn);
        v.pivot.scale.setScalar(Math.max(0.001, easeOutBack(t)));
        v.pivot.position.y = (1 - easeOut(t)) * -2.4;
      } else {
        v.pivot.scale.setScalar(1);
        v.pivot.position.y = 0;
      }

      if (v.platform) {
        const p = v.platform;
        p.radius += (v.radius - p.radius) * damp(3.5, dt);
        const grow = Math.max(0.001, easeOut(clamp(v.spawn + 0.3, 0, 1)));
        p.slab.scale.set(p.radius * grow, 1, p.radius * grow);
        p.pick.scale.set(p.radius * 0.96, 1, p.radius * 0.96);
        const span = v.holder.position.y - SUBSTRATE_Y - 2.6;
        p.rings.forEach((r, i) => {
          const f = (this.time * 0.08 + i / 3) % 1;
          r.position.y = -2.6 - span * (1 - f);
        });
      }

      const opened = m.openedId === v.id ? 1 : 0;
      v.explode += (opened - v.explode) * damp(5, dt);
      if (Math.abs(v.explode - v.appliedExplode) > 0.0005) {
        v.appliedExplode = v.explode;
        for (const p of v.structure.parts) p.obj.position.copy(p.base).addScaledVector(p.dir, v.explode);
      }

      const step = e.process?.step ?? 0;
      let progress = 0;
      if (e.process) {
        progress = e.state === "COMPLETED" ? 1 : m.live && e.state === "ACTIVE" ? this.hooks.progressOf(e.id) : step / OPERATIONS[e.process.operation].steps.length;
      }
      v.structure.animate({ time: this.time + v.phase, dt, active: e.state === "ACTIVE" || this.busy.has(v.id), progress, step, state: e.state });

      if (v.ring) {
        const pulse = e.state === "ACTIVE" || e.state === "ERROR" ? 1 + Math.sin(this.time * 5) * 0.07 : 1;
        v.ring.scale.setScalar(v.structure.radius * 1.22 * pulse);
        v.ring.visible = e.state !== "IDLE" || m.mode === "states" || v.style !== "solid";
      }
      if (v.style === "ghost") v.kit.edge.opacity = 0.6 + 0.35 * Math.sin(this.time * 6 + v.phase);

      if (v.trail) {
        const pts = v.trail.points;
        pts.pop();
        pts.unshift(v.holder.position.clone().add(new THREE.Vector3(0, v.structure.height * 0.5, 0)));
        const attr = v.trail.line.geometry.getAttribute("position") as THREE.BufferAttribute;
        pts.forEach((p, i) => attr.setXYZ(i, p.x, p.y, p.z));
        attr.needsUpdate = true;
        v.trail.line.visible = v.spawn >= 1 && !m.focus;
      }

      if (v.platform) {
        const toCam = this.camera.position.clone().sub(v.holder.position).setY(0).normalize();
        v.label.position.copy(toCam.multiplyScalar(v.platform.radius * 0.98)).setY(-0.55);
      }

      // Level of detail for labels.
      const selected = m.selectedId === v.id;
      const hovered = this.hover?.type === "entity" && this.hover.id === v.id;
      const dist = this.camera.position.distanceTo(v.holder.position);
      let show: boolean;
      if (isDomain || selected || hovered || v.style === "ghost") show = true;
      // Many simultaneous differences would bury the view in labels; colour carries them instead.
      else if (v.style !== "solid") show = this.highlighted <= 8 || dist < 36;
      else if (e.state === "ACTIVE" || e.state === "ERROR") show = dist < 95;
      else show = dist < (m.mode === "fabric" || m.mode === "states" ? 58 : 36);
      if (m.focus) show = m.focus.entities.has(v.id);
      if (this.interior && this.interior.id !== v.id && !isDomain) show = false;
      if (this.interior?.id === v.id) show = true;
      v.label.visible = show && v.spawn > 0.55;
    }
  }

  private anchor(v: EntityView) {
    const p = v.holder.position.clone();
    p.y += v.entity.kind === "domain" ? 0.4 : v.structure.height * 0.5;
    return p;
  }

  private updateLinks(dt: number) {
    const m = this.model;
    if (!m) return;
    const now = Date.now();
    for (const l of this.links.values()) {
      const from = this.views.get(l.link.from);
      const to = this.views.get(l.link.to);
      if (!from || !to || from.dying !== null || to.dying !== null || from.spawn < 0.6 || to.spawn < 0.6) {
        l.mesh.visible = false;
        continue;
      }
      l.mesh.visible = true;
      const type = l.link.type;
      const activeProc = type !== "produces" && type !== "relates" && to.entity.state === "ACTIVE";
      const selected = m.selectedLinkId === l.id || m.selectedId === l.link.from || m.selectedId === l.link.to;
      const hovered = this.hover?.type === "link" && this.hover.id === l.id;

      let opacity = { reality: type === "relates" ? 0.22 : 0.2, fabric: 0.6, states: 0.16, blueprint: 0.34 }[m.mode];
      let flow = activeProc ? 1 : type === "relates" ? 0.14 : 0;
      if (m.mode === "fabric") flow = Math.max(flow, 0.5);
      if (type === "executes" && !activeProc) {
        opacity *= 0.45;
        flow = 0;
      }
      if (type === "produces" && now - l.link.createdAt < 9000) flow = 1;
      if (activeProc) opacity = Math.max(opacity, 0.75);
      if (selected) {
        opacity = 0.95;
        flow = Math.max(flow, 0.8);
      }
      if (hovered) opacity = 1;
      if (m.focus) {
        const inside = m.focus.links.has(l.id);
        opacity = inside ? 0.95 : 0.025;
        flow = inside ? 1 : 0;
      }
      let dashed = type === "depends" ? 1 : 0;
      let color = LINK_META[type].color;
      if (l.style === "ghost") [color, opacity, flow, dashed] = ["#f07bff", 0.9, 0.9, 1];
      if (l.style === "added") [color, opacity, flow] = ["#4ade80", 0.9, 0.8];
      if (l.style === "removed") [color, opacity, flow, dashed] = ["#ff4d6d", 0.7, 0, 1];
      if (l.style === "changed") [color, opacity] = ["#ffc53d", 0.85];

      const u = l.mesh.material.uniforms;
      (u.uColor.value as THREE.Color).set(color);
      u.uOpacity.value += (opacity - u.uOpacity.value) * damp(8, dt);
      u.uFlow.value = flow;
      u.uTime.value = this.time;
      u.uDashed.value = dashed;
      l.draw = Math.min(1, l.draw + dt * 1.2);
      u.uDraw.value = Math.max(0, easeInOut(Math.max(0, l.draw)));

      const a = this.anchor(from);
      const b = this.anchor(to);
      const width = selected || hovered || (m.focus && m.focus.links.has(l.id)) ? 0.045 : activeProc || m.mode === "fabric" ? 0.036 : 0.024;
      if (Number.isNaN(l.a.x) || a.distanceToSquared(l.a) > 0.012 || b.distanceToSquared(l.b) > 0.012 || width !== l.width) {
        l.a.copy(a);
        l.b.copy(b);
        l.width = width;
        const dist = a.distanceTo(b);
        const lift = dist < 12 ? 0.9 + dist * 0.22 : 2.5 + dist * 0.17;
        const up = new THREE.Vector3(0, lift, 0);
        const curve = new THREE.CubicBezierCurve3(a, a.clone().add(up), b.clone().add(up), b);
        const segs = Math.round(clamp(dist * 2.4, 22, 80));
        l.mesh.geometry.dispose();
        l.mesh.geometry = new THREE.TubeGeometry(curve, segs, width, 5, false);
        l.pick.geometry.dispose();
        l.pick.geometry = new THREE.TubeGeometry(curve, Math.round(segs / 2), 0.38, 4, false);
        u.uLength.value = dist + lift;
      }
    }
  }

  private addPulse(at: THREE.Vector3, color: string, size: number) {
    if (this.pulses.length > 24) return;
    const mesh = new THREE.Mesh(
      G.torus(1, 0.02, 72),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(1.6), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }),
    );
    mesh.rotation.x = -PI / 2;
    mesh.position.copy(at).y += 0.3;
    this.scene.add(mesh);
    this.pulses.push({ mesh, t: 0, size });
  }

  private updateEffects(dt: number) {
    this.substrate.uniforms.uTime.value = this.time;
    this.dust.rotation.y += dt * 0.004;
    this.pulses = this.pulses.filter((p) => {
      p.t += dt * 0.85;
      if (p.t >= 1) {
        this.scene.remove(p.mesh);
        p.mesh.material.dispose();
        return false;
      }
      p.mesh.scale.setScalar(0.3 + easeOut(p.t) * p.size);
      p.mesh.material.opacity = (1 - p.t) * 0.9;
      return true;
    });
    const sel = this.model?.selectedId ? this.views.get(this.model.selectedId) : undefined;
    this.marker.visible = !!sel;
    if (sel) {
      this.marker.position.copy(sel.holder.position).y += 0.12;
      this.marker.scale.setScalar((sel.entity.kind === "domain" ? (sel.platform?.radius ?? 6) * 1.1 : sel.structure.radius * 1.45) + Math.sin(this.time * 3) * 0.04);
      this.marker.rotation.y = this.time * 0.6;
    }
  }

  private updateInset(dt: number) {
    this.inset.lerp(this.insetTarget, damp(5, dt));
    const { x: w, y: h } = this.size;
    this.camera.setViewOffset(w, h, this.inset.x, this.inset.y, w, h);
  }

  private resize() {
    const w = Math.max(1, this.host.clientWidth);
    const h = Math.max(1, this.host.clientHeight);
    this.size.set(w, h);
    this.renderer.setSize(w, h);
    this.labels.setSize(w, h);
    if (this.quality > 0) {
      this.composer.setPixelRatio(this.renderer.getPixelRatio());
      this.composer.setSize(w, h);
    }
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  // ------------------------------------------------------------ input

  private flyTo(position: THREE.Vector3, target: THREE.Vector3, dur = 1.15) {
    this.tween = { t: 0, dur, p0: this.camera.position.clone(), p1: position, t0: this.controls.target.clone(), t1: target };
  }

  private stepTween(dt: number) {
    const tw = this.tween;
    if (!tw) return;
    tw.t = Math.min(1, tw.t + dt / tw.dur);
    const k = easeInOut(tw.t);
    this.camera.position.lerpVectors(tw.p0, tw.p1, k);
    this.controls.target.lerpVectors(tw.t0, tw.t1, k);
    if (tw.t >= 1) this.tween = null;
  }

  private moveByKeys(dt: number) {
    if (!this.keys.size) return;
    const has = (...k: string[]) => (k.some((x) => this.keys.has(x)) ? 1 : 0);
    const fwd = new THREE.Vector3();
    this.camera.getWorldDirection(fwd).setY(0).normalize();
    const right = new THREE.Vector3().crossVectors(fwd, this.camera.up).normalize();
    const move = new THREE.Vector3()
      .addScaledVector(fwd, has("KeyW", "ArrowUp") - has("KeyS", "ArrowDown"))
      .addScaledVector(right, has("KeyD", "ArrowRight") - has("KeyA", "ArrowLeft"));
    move.y += has("KeyE") - has("KeyQ");
    if (!move.lengthSq()) return;
    this.tween = null;
    const speed = Math.max(12, this.camera.position.distanceTo(this.controls.target) * 0.55) * (has("ShiftLeft", "ShiftRight") ? 2.4 : 1);
    move.normalize().multiplyScalar(speed * dt);
    this.camera.position.add(move);
    this.controls.target.add(move);
  }

  private bindInput() {
    const el = this.renderer.domElement;
    const on = <K extends keyof HTMLElementEventMap>(target: HTMLElement, type: K, fn: (e: HTMLElementEventMap[K]) => void) => {
      target.addEventListener(type, fn as EventListener);
      this.cleanup.push(() => target.removeEventListener(type, fn as EventListener));
    };
    on(el, "pointerdown", (e) => {
      this.down = { x: e.clientX, y: e.clientY, button: e.button };
    });
    on(el, "pointerup", (e) => {
      if (this.down.button !== 0 || Math.hypot(e.clientX - this.down.x, e.clientY - this.down.y) > 6) return;
      this.hooks.onPick(this.pickAt(e.clientX, e.clientY));
    });
    on(el, "dblclick", (e) => {
      const p = this.pickAt(e.clientX, e.clientY);
      if (p) this.hooks.onActivate(p);
    });
    on(el, "pointermove", (e) => {
      this.pointer = { x: e.clientX, y: e.clientY, dirty: true, inside: true };
    });
    on(el, "pointerleave", () => {
      this.pointer = { ...this.pointer, dirty: true, inside: false };
    });

    const typing = (t: EventTarget | null) => t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
    const keydown = (e: KeyboardEvent) => {
      if (typing(e.target) || e.metaKey || e.ctrlKey || e.altKey) return;
      if (/^(Key[WASDQE]|Arrow(Up|Down|Left|Right)|Shift(Left|Right))$/.test(e.code)) {
        this.keys.add(e.code);
        if (e.code.startsWith("Arrow")) e.preventDefault();
      }
    };
    const keyup = (e: KeyboardEvent) => this.keys.delete(e.code);
    const blur = () => this.keys.clear();
    window.addEventListener("keydown", keydown);
    window.addEventListener("keyup", keyup);
    window.addEventListener("blur", blur);
    this.cleanup.push(() => {
      window.removeEventListener("keydown", keydown);
      window.removeEventListener("keyup", keyup);
      window.removeEventListener("blur", blur);
    });
  }

  private pickAt(x: number, y: number): Pick | null {
    for (const v of this.views.values()) {
      if (!v.label.visible || v.dying !== null) continue;
      const r = v.labelEl.getBoundingClientRect();
      if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) return { type: "entity", id: v.id };
    }
    const rect = this.renderer.domElement.getBoundingClientRect();
    const ndc = new THREE.Vector2(((x - rect.left) / rect.width) * 2 - 1, -((y - rect.top) / rect.height) * 2 + 1);
    this.raycaster.setFromCamera(ndc, this.camera);
    const targets: THREE.Object3D[] = [];
    for (const v of this.views.values()) {
      if (v.dying !== null) continue;
      targets.push(v.pick);
      if (v.platform) targets.push(v.platform.pick);
    }
    for (const l of this.links.values()) if (l.mesh.visible && (!this.model?.focus || this.model.focus.links.has(l.id))) targets.push(l.pick);
    let domain: Pick | null = null;
    for (const hit of this.raycaster.intersectObjects(targets, false)) {
      const u = hit.object.userData as { type: Pick["type"]; id: string; domain?: boolean };
      if (u.domain) {
        domain ??= { type: "entity", id: u.id };
        continue;
      }
      return { type: u.type, id: u.id };
    }
    return domain;
  }

  private updateHover() {
    this.pointer.dirty = false;
    const next = this.pointer.inside ? this.pickAt(this.pointer.x, this.pointer.y) : null;
    if (next?.id === this.hover?.id) return;
    this.hover = next;
    this.renderer.domElement.style.cursor = next ? "pointer" : "grab";
    this.restyle();
  }
}
