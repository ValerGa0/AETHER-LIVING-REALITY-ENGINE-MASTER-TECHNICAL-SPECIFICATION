import type * as CesiumNS from "cesium";

type C = typeof CesiumNS;
const URL_BASE = "https://s3.amazonaws.com/elevation-tiles-prod/terrarium";
const N = 65;
const MAX_LEVEL = 14;

async function heights(level: number, x: number, y: number) {
  const res = await fetch(`${URL_BASE}/${level}/${x}/${y}.png`);
  if (!res.ok) throw new Error(`Рельеф: HTTP ${res.status}`);
  const bmp = await createImageBitmap(await res.blob(), { colorSpaceConversion: "none", premultiplyAlpha: "none" });
  const cv = new OffscreenCanvas(256, 256);
  const ctx = cv.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(bmp, 0, 0);
  bmp.close();
  const d = ctx.getImageData(0, 0, 256, 256).data;
  const out = new Float32Array(65536);
  for (let i = 0; i < 65536; i++) out[i] = d[i * 4] * 256 + d[i * 4 + 1] + d[i * 4 + 2] / 256 - 32768;
  return out;
}

/**
 * Рельеф Cesium из открытых высотных тайлов.
 * Строим сетку сами, чтобы получить нормали (настоящее освещение склонов) и маску воды.
 * bathymetry=false: океан на нулевой отметке. true: настоящее дно океана.
 */
export function createTerrain(Cesium: C, bathymetry: boolean): CesiumNS.TerrainProvider {
  const tilingScheme = new Cesium.WebMercatorTilingScheme();
  const level0 = Cesium.TerrainProvider.getEstimatedLevelZeroGeometricErrorForAHeightmap(tilingScheme.ellipsoid, N, 1);
  const errorEvent = new Cesium.Event();
  const ell = tilingScheme.ellipsoid;
  // Метод есть в сборке, но не описан в типах.
  const occluder = new (Cesium as unknown as {
    EllipsoidalOccluder: new (e: CesiumNS.Ellipsoid) => {
      computeHorizonCullingPointPossiblyUnderEllipsoid(d: CesiumNS.Cartesian3, p: CesiumNS.Cartesian3[], h: number): CesiumNS.Cartesian3;
    };
  }).EllipsoidalOccluder(ell);

  // Индексы общие для всех тайлов.
  const indices = new Uint16Array((N - 1) * (N - 1) * 6);
  let k = 0;
  for (let j = 0; j < N - 1; j++)
    for (let i = 0; i < N - 1; i++) {
      const sw = j * N + i;
      const se = sw + 1;
      const nw = sw + N;
      const ne = nw + 1;
      indices.set([sw, se, nw, nw, se, ne], k);
      k += 6;
    }
  const range = (f: (i: number) => number) => Array.from({ length: N }, (_, i) => f(i));
  const edges = {
    southIndices: range((i) => i),
    northIndices: range((i) => (N - 1) * N + i),
    westIndices: range((i) => i * N),
    eastIndices: range((i) => i * N + N - 1),
  };

  // Глубины есть только до уровня 10, ниже источник заполняет океан нулями. Берём дно у предка.
  const seabed = new Map<string, Promise<Float32Array>>();
  async function withSeabed(src: Float32Array, x: number, y: number, level: number) {
    const up = level - 10;
    if (up <= 0) return src;
    const key = `${x >> up}/${y >> up}`;
    let job = seabed.get(key);
    if (!job) {
      job = heights(10, x >> up, y >> up);
      job.catch(() => seabed.delete(key));
      seabed.set(key, job);
    }
    const base = await job;
    const size = 256 / 2 ** up;
    const ox = (x & (2 ** up - 1)) * size;
    const oy = (y & (2 ** up - 1)) * size;
    for (let i = 0; i < 65536; i++) {
      if (src[i] !== 0) continue;
      const px = Math.max(0, Math.min(255, ox + ((i & 255) + 0.5) / 2 ** up - 0.5));
      const py = Math.max(0, Math.min(255, oy + ((i >> 8) + 0.5) / 2 ** up - 0.5));
      const x0 = Math.floor(px);
      const y0 = Math.floor(py);
      const x1 = Math.min(255, x0 + 1);
      const y1 = Math.min(255, y0 + 1);
      const fx = px - x0;
      const fy = py - y0;
      const v = (base[y0 * 256 + x0] * (1 - fx) + base[y0 * 256 + x1] * fx) * (1 - fy) + (base[y1 * 256 + x0] * (1 - fx) + base[y1 * 256 + x1] * fx) * fy;
      if (v < 0) src[i] = v;
    }
    return src;
  }

  async function build(x: number, y: number, level: number) {
    const raw = await heights(level, x, y);
    const src = bathymetry ? await withSeabed(raw, x, y, level) : raw;
    const at = (px: number, py: number) => {
      const cx = Math.max(0, Math.min(255, px));
      const cy = Math.max(0, Math.min(255, py));
      const x0 = Math.floor(cx);
      const y0 = Math.floor(cy);
      const x1 = Math.min(255, x0 + 1);
      const y1 = Math.min(255, y0 + 1);
      const fx = cx - x0;
      const fy = cy - y0;
      const h = (src[y0 * 256 + x0] * (1 - fx) + src[y0 * 256 + x1] * fx) * (1 - fy) + (src[y1 * 256 + x0] * (1 - fx) + src[y1 * 256 + x1] * fx) * fy;
      return bathymetry ? h : Math.max(0, h);
    };
    const rect = tilingScheme.tileXYToRectangle(x, y, level);
    const merc = (lat: number) => Math.log(Math.tan(Math.PI / 4 + lat / 2));
    const mN = merc(rect.north);
    const mS = merc(rect.south);
    const h = new Float32Array(N * N);
    const normals = new Uint8Array(N * N * 2);
    const positions: CesiumNS.Cartesian3[] = [];
    let min = Infinity;
    let max = -Infinity;
    const dx = ((rect.east - rect.west) * 6378137) / 256;
    const local = new Cesium.Cartesian3();
    const oct = new Cesium.Cartesian2();
    for (let j = 0; j < N; j++) {
      const lat = rect.south + ((rect.north - rect.south) * j) / (N - 1);
      const py = ((mN - merc(lat)) / (mN - mS)) * 256 - 0.5;
      const cell = dx * Math.cos(lat);
      const sinLat = Math.sin(lat);
      const cosLat = Math.cos(lat);
      for (let i = 0; i < N; i++) {
        const px = (i / (N - 1)) * 256 - 0.5;
        const lon = rect.west + ((rect.east - rect.west) * i) / (N - 1);
        const v = at(px, py);
        const id = j * N + i;
        h[id] = v;
        if (v < min) min = v;
        if (v > max) max = v;
        // Нормаль в осях восток/север/верх, затем поворот в геоцентрические оси.
        const e = -(at(px + 1, py) - at(px - 1, py)) / (2 * cell);
        const n = -(at(px, py - 1) - at(px, py + 1)) / (2 * cell);
        const len = Math.hypot(e, n, 1);
        const [E, NN, U] = [e / len, n / len, 1 / len];
        const sinLon = Math.sin(lon);
        const cosLon = Math.cos(lon);
        local.x = -sinLon * E - sinLat * cosLon * NN + cosLat * cosLon * U;
        local.y = cosLon * E - sinLat * sinLon * NN + cosLat * sinLon * U;
        local.z = cosLat * NN + sinLat * U;
        Cesium.AttributeCompression.octEncode(local, oct);
        normals[id * 2] = oct.x;
        normals[id * 2 + 1] = oct.y;
        if (i % 8 === 0 && j % 8 === 0) positions.push(Cesium.Cartesian3.fromRadians(lon, lat, v));
      }
    }
    if (max - min < 0.5) max = min + 0.5;
    const q = new Uint16Array(N * N * 3);
    for (let id = 0; id < N * N; id++) {
      q[id] = Math.round(((id % N) / (N - 1)) * 32767);
      q[N * N + id] = Math.round((Math.floor(id / N) / (N - 1)) * 32767);
      q[2 * N * N + id] = Math.round(((h[id] - min) / (max - min)) * 32767);
    }
    let waterMask: Uint8Array | undefined;
    if (!bathymetry) {
      waterMask = new Uint8Array(65536);
      for (let i = 0; i < 65536; i++) waterMask[i] = src[i] <= 0 ? 255 : 0;
    }
    const sphere = Cesium.BoundingSphere.fromPoints(positions);
    const skirt = Math.max(30, level0 / 2 ** level) * 4;
    return new Cesium.QuantizedMeshTerrainData({
      minimumHeight: min,
      maximumHeight: max,
      quantizedVertices: q,
      indices,
      encodedNormals: normals,
      boundingSphere: sphere,
      orientedBoundingBox: Cesium.OrientedBoundingBox.fromRectangle(rect, min, max, ell),
      horizonOcclusionPoint: occluder.computeHorizonCullingPointPossiblyUnderEllipsoid(sphere.center, positions, min),
      ...edges,
      westSkirtHeight: skirt,
      southSkirtHeight: skirt,
      eastSkirtHeight: skirt,
      northSkirtHeight: skirt,
      childTileMask: level < MAX_LEVEL ? 15 : 0,
      waterMask,
    });
  }

  let active = 0;
  const provider = {
    tilingScheme,
    errorEvent,
    credit: new Cesium.Credit("Рельеф: Terrain Tiles, EU-DEM, ETOPO1"),
    hasWaterMask: !bathymetry,
    hasVertexNormals: true,
    availability: undefined,
    getLevelMaximumGeometricError: (level: number) => level0 / 2 ** level,
    getTileDataAvailable: (_x: number, _y: number, level: number) => level <= MAX_LEVEL,
    loadTileDataAvailability: () => undefined,
    requestTileGeometry(x: number, y: number, level: number) {
      if (active > 24) return undefined;
      active++;
      return build(x, y, level).finally(() => active--);
    },
  };
  return provider as unknown as CesiumNS.TerrainProvider;
}
