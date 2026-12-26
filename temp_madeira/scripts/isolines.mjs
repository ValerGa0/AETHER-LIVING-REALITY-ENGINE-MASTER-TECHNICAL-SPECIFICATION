// Строит горизонтали острова Мадейра для образа ИИ из тех же открытых высотных тайлов, что и рельеф сцены.
// Запуск: node scripts/isolines.mjs → src/components/voice/isolines.json
import { writeFileSync } from "node:fs";
import { PNG } from "pngjs";

const Z = 10;
const LEVELS = [2, 130, 280, 440, 620, 820, 1020, 1220, 1420, 1590, 1720];
const n = 256 * 2 ** Z;
const px = (lon) => ((lon + 180) / 360) * n;
const py = (lat) => (0.5 - Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) / (2 * Math.PI)) * n;
const x0 = Math.floor(px(-17.285));
const x1 = Math.ceil(px(-16.645));
const y0 = Math.floor(py(32.885));
const y1 = Math.ceil(py(32.615));
const W = x1 - x0;
const H = y1 - y0;

const tiles = new Map();
async function tile(x, y) {
  const key = `${x}/${y}`;
  if (!tiles.has(key)) {
    const res = await fetch(`https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${Z}/${key}.png`);
    tiles.set(key, PNG.sync.read(Buffer.from(await res.arrayBuffer())).data);
  }
  return tiles.get(key);
}
let grid = new Float32Array(W * H);
for (let y = 0; y < H; y++)
  for (let x = 0; x < W; x++) {
    const [gx, gy] = [x + x0, y + y0];
    const d = await tile(gx >> 8, gy >> 8);
    const i = ((gy & 255) * 256 + (gx & 255)) * 4;
    grid[y * W + x] = Math.max(-40, d[i] * 256 + d[i + 1] + d[i + 2] / 256 - 32768);
  }
for (let pass = 0; pass < 2; pass++) {
  const next = grid.slice();
  for (let y = 1; y < H - 1; y++)
    for (let x = 1; x < W - 1; x++) {
      let s = 0;
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) s += grid[(y + j) * W + x + i];
      next[y * W + x] = s / 9;
    }
  grid = next;
}

function trace(level) {
  const next = new Map();
  const key = (p) => `${p[0].toFixed(3)},${p[1].toFixed(3)}`;
  for (let y = 0; y < H - 1; y++)
    for (let x = 0; x < W - 1; x++) {
      const v = [grid[y * W + x], grid[y * W + x + 1], grid[(y + 1) * W + x + 1], grid[(y + 1) * W + x]].map((h) => h - level);
      const c = [[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1]];
      const cut = (a, b) => [c[a][0] + ((c[b][0] - c[a][0]) * v[a]) / (v[a] - v[b]), c[a][1] + ((c[b][1] - c[a][1]) * v[a]) / (v[a] - v[b])];
      const out = [];
      for (let e = 0; e < 4; e++) {
        const f = (e + 1) % 4;
        if (v[e] > 0 && v[f] <= 0) out.push({ p: cut(e, f), leave: true });
        if (v[e] <= 0 && v[f] > 0) out.push({ p: cut(e, f), leave: false });
      }
      for (let i = 0; i < out.length; i++) if (out[i].leave) next.set(key(out[i].p), { from: out[i].p, to: out[(i + 1) % out.length].p });
    }
  const loops = [];
  while (next.size) {
    const [start, seg] = next.entries().next().value;
    const loop = [seg.from];
    next.delete(start);
    let cur = seg.to;
    for (let k = key(cur); next.has(k); k = key(cur)) {
      loop.push(cur);
      cur = next.get(k).to;
      next.delete(k);
    }
    loops.push(loop);
  }
  return loops;
}
function simplify(line, tol) {
  if (line.length < 4) return line;
  const keep = new Set([0, line.length - 1]);
  const stack = [[0, line.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop();
    let max = 0;
    let at = -1;
    const [dx, dy] = [line[b][0] - line[a][0], line[b][1] - line[a][1]];
    const len = Math.hypot(dx, dy);
    for (let i = a + 1; i < b; i++) {
      const [qx, qy] = [line[i][0] - line[a][0], line[i][1] - line[a][1]];
      const d = len ? Math.abs(qx * dy - qy * dx) / len : Math.hypot(qx, qy);
      if (d > max) [max, at] = [d, i];
    }
    if (max > tol) {
      keep.add(at);
      stack.push([a, at], [at, b]);
    }
  }
  return line.filter((_, i) => keep.has(i));
}
const length = (l) => l.reduce((s, p, i) => s + (i ? Math.hypot(p[0] - l[i - 1][0], p[1] - l[i - 1][1]) : 0), 0);

const k = 1000 / W;
const rings = LEVELS.flatMap((z) =>
  trace(z)
    .filter((l) => length(l) > (z < 10 ? 40 : 26))
    .map((l) => ({ z, p: simplify([...l, l[0]], 0.55).flatMap(([x, y]) => [Math.round(x * k), Math.round(y * k)]) })),
);
const out = { w: 1000, h: Math.round(H * k), top: LEVELS.at(-1), rings };
writeFileSync(new URL("../src/components/voice/isolines.json", import.meta.url), JSON.stringify(out));
console.log(rings.length, "колец,", rings.reduce((s, r) => s + r.p.length / 2, 0), "точек,", JSON.stringify(out).length, "байт");
