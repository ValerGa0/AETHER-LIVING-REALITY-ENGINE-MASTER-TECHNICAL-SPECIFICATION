// Deterministic randomness — the same description always yields the same geometry.

export function hashString(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function makeId(prefix: string): string {
  const a = new Uint32Array(1);
  crypto.getRandomValues(a);
  return `${prefix}-${a[0].toString(36).toUpperCase().padStart(6, "0").slice(-5)}`;
}

export function linkIdOf(type: string, from: string, to: string): string {
  return `LNK-${hashString(`${type}|${from}|${to}`).toString(36).toUpperCase()}`;
}
