import * as THREE from "three";

export type VisualStyle = "solid" | "ghost" | "added" | "removed" | "changed";
export type ViewMode = "reality" | "fabric" | "states" | "blueprint";

export interface MatKit {
  body: THREE.MeshStandardMaterial;
  accent: THREE.MeshBasicMaterial;
  glass: THREE.MeshStandardMaterial;
  edge: THREE.LineBasicMaterial;
  off: THREE.MeshBasicMaterial;
  beacon: THREE.MeshBasicMaterial;
}

export function createKit(): MatKit {
  return {
    body: new THREE.MeshStandardMaterial({ color: 0x1a2238, metalness: 0.55, roughness: 0.42 }),
    accent: new THREE.MeshBasicMaterial({ color: 0xffffff }),
    glass: new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.3, metalness: 0.1, roughness: 0.12, depthWrite: false, side: THREE.DoubleSide }),
    edge: new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.45 }),
    off: new THREE.MeshBasicMaterial({ color: 0x1f2a44 }),
    beacon: new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 }),
  };
}

function setOpacity(m: THREE.Material & { opacity: number }, opacity: number, keepTransparent = false) {
  const transparent = keepTransparent || opacity < 0.999;
  if (m.transparent !== transparent) {
    m.transparent = transparent;
    m.needsUpdate = true;
  }
  m.opacity = opacity;
  m.depthWrite = !transparent;
}

export interface StyleParams {
  color: string;
  stateColor: string;
  style: VisualStyle;
  mode: ViewMode;
  dim: boolean;
  selected: boolean;
  hovered: boolean;
  isDomain: boolean;
}

const OVERRIDE: Record<Exclude<VisualStyle, "solid">, string> = {
  ghost: "#f07bff",
  added: "#4ade80",
  removed: "#ff4d6d",
  changed: "#ffc53d",
};

export function styleKit(kit: MatKit, p: StyleParams) {
  const base = new THREE.Color(p.color);
  let tint = base.clone();
  let bodyColor = new THREE.Color(p.isDomain ? "#111829" : "#1b2440");
  let bodyOpacity = 1;
  let emissive = p.isDomain ? 0.018 : 0.05;
  let accentGain = p.isDomain ? 1.15 : 1.55;
  let edgeOpacity = p.isDomain ? 0.34 : 0.42;
  let glassOpacity = 0.3;

  if (p.mode === "fabric") {
    bodyOpacity = 0.14;
    edgeOpacity = 0.16;
    glassOpacity = 0.08;
    accentGain *= 0.75;
  } else if (p.mode === "states") {
    tint = new THREE.Color(p.isDomain ? p.color : p.stateColor);
    emissive = p.isDomain ? 0.02 : 0.32;
    edgeOpacity = p.isDomain ? 0.18 : 0.75;
    accentGain = p.isDomain ? 0.6 : 1.5;
  } else if (p.mode === "blueprint") {
    tint = new THREE.Color("#8cc4ff");
    bodyColor = new THREE.Color("#0b1c38");
    bodyOpacity = 0.1;
    edgeOpacity = 0.85;
    glassOpacity = 0.05;
    accentGain = 0.9;
  }

  if (p.style !== "solid") {
    tint = new THREE.Color(OVERRIDE[p.style]);
    emissive = 0.4;
    edgeOpacity = 0.95;
    if (p.style === "ghost") {
      bodyOpacity = 0.14;
      glassOpacity = 0.1;
    }
    if (p.style === "removed") {
      bodyOpacity = 0.06;
      edgeOpacity = 0.55;
      accentGain = 0.6;
    }
  }

  if (p.selected) {
    edgeOpacity = 1;
    emissive += 0.1;
  } else if (p.hovered) {
    edgeOpacity = Math.min(1, edgeOpacity + 0.35);
    emissive += 0.05;
  }

  if (p.dim) {
    bodyOpacity *= 0.16;
    edgeOpacity *= 0.14;
    glassOpacity *= 0.12;
    accentGain *= 0.16;
    emissive *= 0.2;
  }

  kit.body.color.copy(bodyColor);
  kit.body.emissive.copy(tint).multiplyScalar(emissive);
  setOpacity(kit.body, bodyOpacity);
  kit.accent.color.copy(tint).multiplyScalar(accentGain);
  setOpacity(kit.accent, p.dim ? 0.3 : p.style === "removed" ? 0.5 : 1);
  kit.glass.color.copy(tint);
  kit.glass.emissive.copy(tint).multiplyScalar(0.28);
  setOpacity(kit.glass, glassOpacity, true);
  kit.edge.color.copy(tint);
  kit.edge.opacity = edgeOpacity;
  kit.off.color.copy(tint).multiplyScalar(0.12);
  setOpacity(kit.off, p.dim ? 0.2 : 1);
  kit.beacon.color.set(p.style === "solid" ? p.stateColor : OVERRIDE[p.style]).multiplyScalar(1.5);
  kit.beacon.opacity = p.dim ? 0.12 : 0.85;
}

export function disposeKit(kit: MatKit) {
  Object.values(kit).forEach((m: THREE.Material) => m.dispose());
}
