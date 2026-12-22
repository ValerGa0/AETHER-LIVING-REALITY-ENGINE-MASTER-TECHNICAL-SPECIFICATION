// Procedural architecture. Each family builds real geometry from a blueprint.

import * as THREE from "three";
import type { EntityState } from "../../core/types";
import { mulberry32 } from "../../core/rng";
import type { Blueprint, Family } from "./blueprint";
import type { MatKit } from "./materials";
import { progressMaterial } from "./shaders";

export interface AnimContext {
  time: number;
  dt: number;
  active: boolean;
  progress: number;
  step: number;
  state: EntityState;
}

export interface ExplodePart {
  obj: THREE.Object3D;
  base: THREE.Vector3;
  dir: THREE.Vector3;
}

export interface Structure {
  root: THREE.Group;
  height: number;
  radius: number;
  parts: ExplodePart[];
  animate: (ctx: AnimContext) => void;
  dispose: () => void;
}

// ---------------------------------------------------------------- shared geometry

const CACHE = new Map<string, THREE.BufferGeometry>();
const EDGES = new Map<string, THREE.BufferGeometry>();

function cached(key: string, make: () => THREE.BufferGeometry) {
  let g = CACHE.get(key);
  if (!g) CACHE.set(key, (g = make()));
  return g;
}
const r3 = (v: number) => Math.round(v * 1000) / 1000;
export const G = {
  cyl: (rt: number, rb: number, h: number, seg: number) =>
    cached(`c${r3(rt)},${r3(rb)},${r3(h)},${seg}`, () => new THREE.CylinderGeometry(rt, rb, h, seg)),
  box: (w: number, h: number, d: number) => cached(`b${r3(w)},${r3(h)},${r3(d)}`, () => new THREE.BoxGeometry(w, h, d)),
  oct: (r: number) => cached(`o${r3(r)}`, () => new THREE.OctahedronGeometry(r)),
  ico: (r: number) => cached(`i${r3(r)}`, () => new THREE.IcosahedronGeometry(r)),
  dod: (r: number) => cached(`d${r3(r)}`, () => new THREE.DodecahedronGeometry(r)),
  sph: (r: number, w = 14, h = 10) => cached(`s${r3(r)},${w},${h}`, () => new THREE.SphereGeometry(r, w, h)),
  torus: (r: number, tube: number, ts = 48, arc = Math.PI * 2) =>
    cached(`t${r3(r)},${r3(tube)},${ts},${r3(arc)}`, () => new THREE.TorusGeometry(r, tube, 8, ts, arc)),
  knot: (r: number, tube: number, p: number, q: number) =>
    cached(`k${r3(r)},${r3(tube)},${p},${q}`, () => new THREE.TorusKnotGeometry(r, tube, 80, 8, p, q)),
};

export function edgesOf(g: THREE.BufferGeometry) {
  let e = EDGES.get(g.uuid);
  if (!e) EDGES.set(g.uuid, (e = new THREE.EdgesGeometry(g, 22)));
  return e;
}

// ---------------------------------------------------------------- builder

interface AddOpts {
  pos?: [number, number, number];
  rot?: [number, number, number];
  scale?: [number, number, number];
  edges?: boolean;
  parent?: THREE.Object3D;
}

class Builder {
  root = new THREE.Group();
  parts: ExplodePart[] = [];
  owned: { dispose: () => void }[] = [];
  animators: ((c: AnimContext) => void)[] = [];
  kit: MatKit;
  constructor(kit: MatKit) {
    this.kit = kit;
  }

  add(geo: THREE.BufferGeometry, mat: THREE.Material, o: AddOpts = {}) {
    const m = new THREE.Mesh(geo, mat);
    if (o.pos) m.position.set(...o.pos);
    if (o.rot) m.rotation.set(...o.rot);
    if (o.scale) m.scale.set(...o.scale);
    if (o.edges) m.add(new THREE.LineSegments(edgesOf(geo), this.kit.edge));
    (o.parent ?? this.root).add(m);
    return m;
  }

  lines(geo: THREE.BufferGeometry, parent: THREE.Object3D = this.root) {
    const l = new THREE.LineSegments(edgesOf(geo), this.kit.edge);
    parent.add(l);
    return l;
  }

  group(pos: [number, number, number] = [0, 0, 0], explode?: [number, number, number], parent: THREE.Object3D = this.root) {
    const g = new THREE.Group();
    g.position.set(...pos);
    parent.add(g);
    if (explode) this.parts.push({ obj: g, base: g.position.clone(), dir: new THREE.Vector3(...explode) });
    return g;
  }

  animate(fn: (c: AnimContext) => void) {
    this.animators.push(fn);
  }

  done(height: number, radius: number): Structure {
    return {
      root: this.root,
      height,
      radius,
      parts: this.parts,
      animate: (c) => this.animators.forEach((f) => f(c)),
      dispose: () => this.owned.forEach((o) => o.dispose()),
    };
  }
}

type BuildFn = (b: Builder, bp: Blueprint, rnd: () => number) => Structure;

const PI = Math.PI;

const BUILDERS: Record<Family, BuildFn> = {
  stack(b, bp) {
    const n = bp.tiers + 1;
    for (let i = 0; i < n; i++) {
      const w = b.group([0, 0.18 + i * 0.3, 0], [0, i * 0.34, 0]);
      w.rotation.y = i * bp.twist * 0.5;
      const r = 0.82 - i * 0.035;
      b.add(G.cyl(r, r, 0.19, bp.sides), b.kit.body, { parent: w, edges: true });
      if (i < n - 1) b.add(G.cyl(r * 0.6, r * 0.6, 0.045, bp.sides), b.kit.accent, { parent: w, pos: [0, 0.15, 0] });
    }
    const cap = b.group([0, 0.36 + n * 0.3, 0], [0, n * 0.38, 0]);
    const gem = b.add(G.oct(0.19), b.kit.accent, { parent: cap });
    b.animate((c) => (gem.rotation.y += c.dt * 1.1));
    return b.done(0.6 + n * 0.3, 0.95);
  },

  crystal(b, bp, rnd) {
    b.add(G.cyl(0.66, 0.84, 0.2, bp.sides), b.kit.body, { pos: [0, 0.1, 0], edges: true });
    const lift = b.group([0, 1.25, 0], [0, 0.55, 0]);
    const spin = b.group([0, 0, 0], undefined, lift);
    b.add(G.oct(0.6), b.kit.glass, { parent: spin, edges: true, scale: [0.72, 1.45, 0.72] });
    b.add(G.oct(0.17), b.kit.accent, { parent: spin });
    const n = 3 + Math.floor(rnd() * 3);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * PI * 2 + rnd();
      const s = b.group([Math.cos(a) * 0.72, 0.45 + rnd() * 0.35, Math.sin(a) * 0.72], [Math.cos(a), 0, Math.sin(a)]);
      b.add(G.oct(0.19), b.kit.glass, { parent: s, edges: true, scale: [0.55, 1.3, 0.55], rot: [rnd() * 0.5 - 0.25, a, rnd() * 0.5 - 0.25] });
    }
    b.animate((c) => {
      spin.rotation.y += c.dt * 0.35;
      spin.position.y = Math.sin(c.time * 1.1 + bp.seed) * 0.07;
    });
    return b.done(2.2, 0.95);
  },

  gimbal(b, bp) {
    b.add(G.cyl(1.04, 1.18, 0.18, 8), b.kit.body, { pos: [0, 0.09, 0], edges: true });
    const ringMat = progressMaterial();
    b.owned.push(ringMat);
    const ringW = b.group([0, 0.24, 0], [0, 1.9, 0]);
    b.add(G.torus(1.0, 0.075, 96), ringMat, { parent: ringW, rot: [-PI / 2, 0, 0] });
    const coreW = b.group([0, 1.15, 0], [0, 0.8, 0]);
    const core = b.add(G.oct(0.36), b.kit.glass, { parent: coreW, edges: true });
    b.add(G.oct(0.15), b.kit.accent, { parent: coreW });
    const r1 = b.add(G.torus(0.62, 0.022), b.kit.accent, { parent: coreW, rot: [PI / 2.6, 0, 0] });
    const r2 = b.add(G.torus(0.8, 0.016), b.kit.accent, { parent: coreW, rot: [0, 0, PI / 3] });
    const markers: THREE.Mesh[] = [];
    for (let i = 0; i < bp.tiers; i++) {
      const a = ((i + 0.5) / bp.tiers) * PI * 2;
      const w = b.group([Math.cos(a) * 1.34, 0.14, -Math.sin(a) * 1.34], [Math.cos(a) * 1.1, 0.3, -Math.sin(a) * 1.1]);
      markers.push(b.add(G.box(0.19, 0.19, 0.19), b.kit.off, { parent: w, edges: true, rot: [0, a, 0] }));
    }
    b.animate((c) => {
      const speed = c.active ? 3.2 : 0.3;
      core.rotation.y += c.dt * speed;
      r1.rotation.x += c.dt * speed * 0.7;
      r2.rotation.y += c.dt * speed * 0.55;
      ringMat.uniforms.uProgress.value = c.progress;
      ringMat.uniforms.uColor.value.copy(b.kit.beacon.color).multiplyScalar(0.65);
      ringMat.uniforms.uOpacity.value = b.kit.accent.opacity;
      markers.forEach((m, i) => {
        const done = i < c.step;
        const current = c.active && i === c.step;
        m.material = done || (current && Math.sin(c.time * 9) > 0) ? b.kit.accent : b.kit.off;
        m.scale.setScalar(current ? 1.3 : 1);
      });
    });
    return b.done(1.9, 1.45);
  },

  drone(b, bp) {
    const hover = b.group([0, 0.95, 0]);
    const shellW = b.group([0, 0, 0], [0, 0.7, 0], hover);
    const shell = b.add(G.dod(0.4), b.kit.body, { parent: shellW, edges: true });
    b.add(G.sph(0.14), b.kit.beacon, { parent: hover, pos: [0, 0.02, 0.37] });
    b.add(G.oct(0.11), b.kit.accent, { parent: hover, pos: [0, 0.55, 0] });
    const finRing = b.group([0, 0, 0], undefined, hover);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * PI * 2;
      const fw = b.group([Math.cos(a) * 0.68, 0, Math.sin(a) * 0.68], [Math.cos(a) * 0.7, 0, Math.sin(a) * 0.7], finRing);
      fw.rotation.y = -a;
      b.add(G.box(0.08, 0.4, 0.22), b.kit.body, { parent: fw, edges: true });
      b.add(G.box(0.09, 0.05, 0.23), b.kit.accent, { parent: fw, pos: [0, 0.21, 0] });
    }
    const halo = b.add(G.torus(0.68, 0.017), b.kit.accent, { parent: hover, rot: [PI / 2, 0, 0] });
    b.add(G.cyl(0.14, 0.02, 0.3, 6), b.kit.accent, { parent: hover, pos: [0, -0.55, 0] });
    b.animate((c) => {
      hover.position.y = 0.95 + Math.sin(c.time * 2 + bp.seed) * 0.1;
      finRing.rotation.y += c.dt * (c.active ? 5 : 0.9);
      shell.rotation.y += c.dt * 0.3;
      halo.rotation.x = PI / 2 + (c.active ? Math.sin(c.time * 4) * 0.3 : 0);
    });
    return b.done(1.75, 0.9);
  },

  forge(b, bp, rnd) {
    b.add(G.box(1.5, 0.24, 1.5), b.kit.body, { pos: [0, 0.12, 0], edges: true });
    for (const sx of [-1, 1]) {
      const w = b.group([sx * 0.62, 0.88, 0], [sx * 0.65, 0, 0]);
      b.add(G.box(0.16, 1.3, 0.26), b.kit.body, { parent: w, edges: true });
      b.add(G.box(0.18, 0.05, 0.28), b.kit.accent, { parent: w, pos: [0, 0.42, 0] });
    }
    const beam = b.group([0, 1.6, 0], [0, 0.85, 0]);
    b.add(G.box(1.5, 0.13, 0.32), b.kit.body, { parent: beam, edges: true });
    const rotorW = b.group([0, 0.92, 0]);
    const p = 2 + Math.floor(rnd() * 2);
    const rotor = b.add(G.knot(0.27, 0.055, p, p + 1), b.kit.accent, { parent: rotorW });
    b.animate((c) => {
      rotor.rotation.x += c.dt * (c.active ? 2.8 : 0.4);
      rotor.rotation.y += c.dt * 0.6 + bp.twist * 0.001;
    });
    return b.done(1.75, 0.95);
  },

  tower(b, bp) {
    const lights: THREE.Mesh[] = [];
    const n = bp.tiers;
    for (let i = 0; i < n; i++) {
      const w = b.group([0, 0.17 + i * 0.32, 0], [0, i * 0.28, 0]);
      b.add(G.box(1.04, 0.25, 1.04), b.kit.body, { parent: w, edges: true });
      for (let k = 0; k < 4; k++) {
        lights.push(b.add(G.box(0.11, 0.05, 0.02), b.kit.off, { parent: w, pos: [-0.3 + k * 0.2, 0, 0.53] }));
        lights.push(b.add(G.box(0.02, 0.05, 0.11), b.kit.off, { parent: w, pos: [0.53, 0, -0.3 + k * 0.2] }));
      }
    }
    b.add(G.box(1.14, 0.06, 1.14), b.kit.accent, { pos: [0, 0.1 + n * 0.32, 0] });
    b.animate((c) => {
      lights.forEach((l, i) => {
        const on = Math.sin(c.time * (2.2 + (i % 5)) * (c.active ? 2.4 : 0.55) + i * 1.93) > (c.active ? -0.1 : 0.55);
        l.material = on ? b.kit.accent : b.kit.off;
      });
    });
    return b.done(0.3 + n * 0.32, 0.95);
  },

  prism(b, bp) {
    b.add(G.cyl(0.4, 0.62, 0.3, 6), b.kit.body, { pos: [0, 0.15, 0], edges: true });
    const lift = b.group([0, 1.15, 0], [0, 0.55, 0]);
    const core = b.add(G.ico(0.32), b.kit.accent, { parent: lift });
    b.add(G.ico(0.52), b.kit.glass, { parent: lift });
    const shell = b.group([0, 0, 0], undefined, lift);
    b.lines(G.ico(0.68), shell);
    const halo = b.add(G.torus(0.88, 0.014, 64), b.kit.accent, { parent: lift, rot: [PI / 2, 0, 0] });
    b.animate((c) => {
      core.rotation.x += c.dt * 0.8;
      core.rotation.y += c.dt;
      shell.rotation.y -= c.dt * 0.5;
      halo.rotation.x = PI / 2 + Math.sin(c.time * 0.8 + bp.seed) * 0.25;
    });
    return b.done(2.1, 0.95);
  },

  gate(b, bp) {
    b.add(G.box(2.1, 0.18, 0.7), b.kit.body, { pos: [0, 0.09, 0], edges: true });
    if (bp.connected) {
      b.add(G.torus(0.86, 0.09, 40, PI), b.kit.body, { pos: [0, 0.18, 0] });
      b.add(G.torus(0.72, 0.025, 40, PI), b.kit.accent, { pos: [0, 0.18, 0] });
      const portal = b.add(G.cyl(0.66, 0.66, 0.01, 32), b.kit.glass, { pos: [0, 0.3, 0], rot: [PI / 2, 0, 0] });
      b.animate((c) => portal.scale.setScalar(0.92 + Math.sin(c.time * 2.5) * 0.06));
    } else {
      for (const [start, part] of [
        [0, -1],
        [PI * 0.66, 1],
      ]) {
        const w = b.group([0, 0.18, 0], [part * -0.4, 0.3, 0]);
        b.add(G.torus(0.86, 0.09, 20, PI * 0.34), b.kit.body, { parent: w, rot: [0, 0, start] });
        b.add(G.torus(0.72, 0.022, 20, PI * 0.34), b.kit.accent, { parent: w, rot: [0, 0, start] });
      }
      const sparks = [0, 1, 2].map((i) => b.add(G.oct(0.07), b.kit.beacon, { pos: [(i - 1) * 0.22, 0.95, 0] }));
      b.animate((c) =>
        sparks.forEach((s, i) => {
          s.position.y = 0.95 + Math.sin(c.time * 3 + i * 2) * 0.12;
          s.visible = Math.sin(c.time * 7 + i * 3) > -0.4;
        }),
      );
    }
    return b.done(1.3, 1.1);
  },

  spire(b, bp) {
    const plates: THREE.Group[] = [];
    for (let i = 0; i < 8; i++) {
      const w = b.group([0, 0.18 + i * 0.52, 0], [0, i * 0.3, 0]);
      const spin = b.group([0, 0, 0], undefined, w);
      spin.rotation.y = i * bp.twist;
      plates.push(spin);
      const r = 1.45 - i * 0.135;
      b.add(G.cyl(r, r * 0.9, 0.18, bp.sides), b.kit.body, { parent: spin, edges: true });
      b.add(G.cyl(r * 0.42, r * 0.42, 0.07, bp.sides), b.kit.accent, { parent: spin, pos: [0, 0.2, 0] });
    }
    const rings = [1.85, 1.45, 1.05].map((r, i) => {
      const w = b.group([0, 1.3 + i * 1.3, 0], [0, i * 0.5, 0]);
      return b.add(G.torus(r, 0.022, 72), b.kit.accent, { parent: w, rot: [PI / 2 + (i - 1) * 0.22, 0, 0] });
    });
    const topW = b.group([0, 4.75, 0], [0, 3, 0]);
    const top = b.add(G.oct(0.42), b.kit.glass, { parent: topW, edges: true, scale: [0.8, 1.4, 0.8] });
    b.add(G.oct(0.16), b.kit.accent, { parent: topW });
    b.animate((c) => {
      plates.forEach((p, i) => (p.rotation.y += c.dt * (i % 2 ? 0.12 : -0.08)));
      rings.forEach((r, i) => (r.rotation.z += c.dt * (0.3 + i * 0.2) * (i % 2 ? -1 : 1)));
      top.rotation.y += c.dt * 0.7;
    });
    return b.done(5.4, 1.9);
  },

  archive(b, bp, rnd) {
    for (let i = 0; i < 6; i++) {
      const w = b.group([0, 0.16 + i * 0.3, 0], [0, i * 0.3, 0]);
      b.add(G.cyl(0.72, 0.72, 0.2, 12), b.kit.body, { parent: w, edges: true });
      b.add(G.cyl(0.74, 0.74, 0.025, 12), b.kit.accent, { parent: w, pos: [0, 0.13, 0] });
    }
    const ring = b.group();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * PI * 2;
      const h = 0.9 + rnd() * 1.7;
      const w = b.group([Math.cos(a) * 1.55, h / 2, Math.sin(a) * 1.55], [Math.cos(a) * 0.6, 0, Math.sin(a) * 0.6], ring);
      w.rotation.y = -a;
      b.add(G.box(0.1, h, 0.44), b.kit.body, { parent: w, edges: true });
      b.add(G.box(0.12, 0.05, 0.46), b.kit.accent, { parent: w, pos: [0, h / 2 + 0.05, 0] });
    }
    const top = b.group([0, 2.4, 0], [0, 1.4, 0]);
    const gem = b.add(G.oct(0.34), b.kit.glass, { parent: top, edges: true });
    b.animate((c) => {
      ring.rotation.y += c.dt * 0.05;
      gem.rotation.y += c.dt * 0.6 + bp.twist * 0.001;
    });
    return b.done(2.9, 1.8);
  },

  hangar(b) {
    for (const i of [-1, 0, 1]) {
      const r = 1.65 - Math.abs(i) * 0.25;
      const w = b.group([0, 0.05, i * 0.85], [0, 0, i * 0.8]);
      b.add(G.torus(r, 0.085, 40, PI), b.kit.body, { parent: w });
      b.add(G.torus(r - 0.14, 0.018, 40, PI), b.kit.accent, { parent: w });
    }
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * PI * 2 + PI / 4;
      const w = b.group([Math.cos(a) * 0.8, 0.06, Math.sin(a) * 0.55], [Math.cos(a), 0, Math.sin(a)]);
      b.add(G.cyl(0.32, 0.36, 0.1, 6), b.kit.body, { parent: w, edges: true });
      b.add(G.torus(0.22, 0.012, 24), b.kit.accent, { parent: w, pos: [0, 0.07, 0], rot: [PI / 2, 0, 0] });
    }
    b.add(G.cyl(0.04, 0.07, 2.2, 8), b.kit.body, { pos: [0, 1.1, 0] });
    const beacon = b.group([0, 2.35, 0], [0, 1.2, 0]);
    const orb = b.add(G.sph(0.17), b.kit.accent, { parent: beacon });
    b.animate((c) => orb.scale.setScalar(1 + Math.sin(c.time * 3) * 0.18));
    return b.done(2.6, 1.8);
  },

  observatory(b) {
    b.add(G.cyl(0.55, 0.75, 0.25, 8), b.kit.body, { pos: [0, 0.12, 0], edges: true });
    b.add(G.cyl(0.14, 0.26, 1.8, 8), b.kit.body, { pos: [0, 1.1, 0], edges: true });
    const dishW = b.group([0, 2.0, 0], [0, 0.9, 0]);
    const tilt = b.group([0, 0, 0], undefined, dishW);
    const bowl = cached("dish", () => new THREE.SphereGeometry(1.35, 28, 6, 0, PI * 2, PI * 0.68, PI * 0.32));
    b.add(bowl, b.kit.glass, { parent: tilt, pos: [0, 1.35, 0] });
    b.lines(cached("dish-w", () => new THREE.SphereGeometry(1.35, 12, 3, 0, PI * 2, PI * 0.68, PI * 0.32)), tilt).position.y = 1.35;
    b.add(G.torus(1.14, 0.028, 56), b.kit.accent, { parent: tilt, pos: [0, 0.63, 0], rot: [PI / 2, 0, 0] });
    b.add(G.sph(0.12), b.kit.accent, { parent: tilt, pos: [0, 1.15, 0] });
    const l1 = b.group([0, 3.55, 0], [0, 1.4, 0]);
    const lens1 = b.add(G.torus(0.7, 0.02), b.kit.accent, { parent: l1, rot: [PI / 2, 0, 0] });
    const l2 = b.group([0, 4.0, 0], [0, 1.9, 0]);
    const lens2 = b.add(G.torus(0.42, 0.018), b.kit.accent, { parent: l2, rot: [PI / 2, 0, 0] });
    b.animate((c) => {
      tilt.rotation.set(Math.sin(c.time * 0.3) * 0.18, 0, Math.cos(c.time * 0.3) * 0.18);
      lens1.rotation.y = Math.sin(c.time * 0.7) * 0.4;
      lens2.rotation.y = Math.cos(c.time * 0.9) * 0.5;
    });
    return b.done(4.2, 1.6);
  },

  gantry(b) {
    for (const x of [-1.3, 1.3])
      for (const z of [-0.95, 0.95]) {
        const w = b.group([x, 1.2, z], [x * 0.4, 0, z * 0.4]);
        b.add(G.box(0.14, 2.4, 0.14), b.kit.body, { parent: w, edges: true });
      }
    for (const z of [-0.95, 0.95]) {
      const w = b.group([0, 2.42, z], [0, 0.6, z * 0.3]);
      b.add(G.box(2.74, 0.12, 0.14), b.kit.body, { parent: w, edges: true });
    }
    const headW = b.group([0, 2.36, 0], [0, 1.2, 0]);
    const head = b.group([0, 0, 0], undefined, headW);
    b.add(G.box(0.14, 0.12, 2.0), b.kit.body, { parent: head, edges: true });
    b.add(G.cyl(0.02, 0.16, 0.36, 6), b.kit.accent, { parent: head, pos: [0, -0.24, 0] });
    const voxels: THREE.Mesh[] = [];
    for (let y = 0; y < 3; y++)
      for (let x = 0; x < 3; x++)
        for (let z = 0; z < 3; z++)
          voxels.push(b.add(G.box(0.3, 0.3, 0.3), y === 2 ? b.kit.glass : b.kit.body, { pos: [(x - 1) * 0.36, 0.18 + y * 0.36, (z - 1) * 0.36], edges: true }));
    b.animate((c) => {
      head.position.x = Math.sin(c.time * 0.9) * 0.95;
      const visible = Math.floor((c.time * 3) % (voxels.length + 8));
      voxels.forEach((v, i) => (v.visible = i < visible));
    });
    return b.done(2.7, 1.75);
  },

  lattice(b) {
    const spin = b.group([0, 0, 0]);
    const cores: THREE.Mesh[] = [];
    for (let x = -1; x <= 1; x++)
      for (let y = 0; y < 3; y++)
        for (let z = -1; z <= 1; z++) {
          const w = b.group([x * 0.72, 0.45 + y * 0.72, z * 0.72], [x * 0.45, y * 0.4, z * 0.45], spin);
          b.lines(G.box(0.44, 0.44, 0.44), w);
          b.add(G.box(0.34, 0.34, 0.34), b.kit.body, { parent: w });
          cores.push(b.add(G.box(0.37, 0.06, 0.37), b.kit.off, { parent: w }));
        }
    b.lines(G.box(2.25, 2.25, 2.25), spin).position.y = 1.17;
    b.animate((c) => {
      spin.rotation.y += c.dt * 0.08;
      cores.forEach((m, i) => (m.material = Math.sin(c.time * (1 + (i % 4)) + i * 2.3) > 0.45 ? b.kit.accent : b.kit.off));
    });
    return b.done(2.4, 1.7);
  },

  helix(b, bp) {
    b.add(G.cyl(1.0, 1.2, 0.22, 8), b.kit.body, { pos: [0, 0.11, 0], edges: true });
    const spin = b.group();
    for (let i = 0; i < 17; i++) {
      const y = 0.45 + i * 0.27;
      const a = i * (0.36 + bp.twist * 0.4);
      const w = b.group([0, y, 0], [0, i * 0.14, 0], spin);
      w.rotation.y = -a;
      b.add(G.sph(0.14, 10, 8), i % 2 ? b.kit.accent : b.kit.body, { parent: w, pos: [0.85, 0, 0], edges: false });
      b.add(G.sph(0.14, 10, 8), i % 2 ? b.kit.body : b.kit.accent, { parent: w, pos: [-0.85, 0, 0] });
      b.add(G.cyl(0.018, 0.018, 1.7, 6), b.kit.glass, { parent: w, rot: [0, 0, PI / 2] });
    }
    b.animate((c) => (spin.rotation.y += c.dt * (c.active ? 1.4 : 0.35)));
    return b.done(5.0, 1.25);
  },

  orbit(b, bp, rnd) {
    b.add(G.cyl(0.5, 0.7, 0.2, bp.sides), b.kit.body, { pos: [0, 0.1, 0], edges: true });
    const core = b.group([0, 1.35, 0], [0, 0.5, 0]);
    b.add(G.ico(0.4), b.kit.glass, { parent: core, edges: true });
    b.add(G.sph(0.18), b.kit.accent, { parent: core });
    const sats: { pivot: THREE.Group; speed: number }[] = [];
    for (let i = 0; i < 3; i++) {
      const r = 0.68 + i * 0.22;
      const plane = b.group([0, 0, 0], undefined, core);
      plane.rotation.set(rnd() * 1.4 - 0.7, 0, rnd() * 1.4 - 0.7);
      b.add(G.torus(r, 0.01, 64), b.kit.accent, { parent: plane, rot: [PI / 2, 0, 0] });
      const pivot = b.group([0, 0, 0], undefined, plane);
      b.add(G.sph(0.085, 8, 6), b.kit.accent, { parent: pivot, pos: [r, 0, 0] });
      sats.push({ pivot, speed: 1.6 - i * 0.4 });
    }
    b.animate((c) => sats.forEach((s) => (s.pivot.rotation.y += c.dt * s.speed * (c.active ? 2 : 1))));
    return b.done(2.6, 1.15);
  },

  bastion(b, bp) {
    b.add(G.cyl(1.15, 1.25, 0.16, 6), b.kit.body, { pos: [0, 0.08, 0], edges: true });
    const walls: THREE.Group[] = [];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * PI * 2 + PI / 6;
      const w = b.group([Math.sin(a) * 0.95, 0.65, Math.cos(a) * 0.95], [Math.sin(a) * 0.55, 0, Math.cos(a) * 0.55]);
      w.rotation.y = a;
      const inner = b.group([0, 0, 0], undefined, w);
      b.add(G.box(0.72, 0.9, 0.12), b.kit.body, { parent: inner, edges: true });
      b.add(G.box(0.5, 0.05, 0.13), b.kit.accent, { parent: inner, pos: [0, 0.3, 0] });
      walls.push(inner);
    }
    const coreW = b.group([0, 1.35, 0], [0, 0.8, 0]);
    const core = b.add(G.oct(0.38), b.kit.glass, { parent: coreW, edges: true });
    b.add(G.oct(0.14), b.kit.accent, { parent: coreW });
    b.animate((c) => {
      walls.forEach((w, i) => (w.position.y = Math.sin(c.time * 1.3 + i + bp.seed) * 0.08));
      core.rotation.y += c.dt * 0.8;
    });
    return b.done(1.8, 1.2);
  },

  cluster(b, bp, rnd) {
    const n = 5 + bp.tiers;
    const items: { m: THREE.Group; h: number }[] = [];
    for (let i = 0; i < n; i++) {
      const a = i * 2.39996;
      const r = 0.18 + Math.sqrt(i / n) * 0.75;
      const h = 0.3 + rnd() * 1.4 * (1 - r * 0.5);
      const w = b.group([Math.cos(a) * r, 0, Math.sin(a) * r], [Math.cos(a) * r, 0.4, Math.sin(a) * r]);
      const inner = b.group([0, h / 2, 0], undefined, w);
      b.add(G.cyl(0.16, 0.19, h, bp.sides), b.kit.body, { parent: inner, edges: true });
      b.add(G.cyl(0.1, 0.1, 0.05, bp.sides), b.kit.accent, { parent: inner, pos: [0, h / 2 + 0.04, 0] });
      items.push({ m: inner, h });
    }
    b.animate((c) => items.forEach((it, i) => (it.m.position.y = it.h / 2 + (Math.sin(c.time * 1.4 + i * 1.7) + 1) * 0.05)));
    return b.done(1.9, 1.05);
  },
};

const LANDMARK_FAMILIES = new Set<Family>(["spire", "archive", "hangar", "observatory", "gantry", "lattice", "helix"]);

export function buildStructure(bp: Blueprint, kit: MatKit): Structure {
  const b = new Builder(kit);
  const s = BUILDERS[bp.family](b, bp, mulberry32(bp.seed));
  // Landmarks are monumental; the same family used as a component is scaled down.
  const natural = LANDMARK_FAMILIES.has(bp.family);
  const k = bp.landmark ? (natural ? 0.95 : 1.65) : natural ? 0.56 : 0.95;
  const wrap = new THREE.Group();
  s.root.scale.setScalar(k);
  wrap.add(s.root);
  return { ...s, root: wrap, height: s.height * k, radius: s.radius * k };
}
