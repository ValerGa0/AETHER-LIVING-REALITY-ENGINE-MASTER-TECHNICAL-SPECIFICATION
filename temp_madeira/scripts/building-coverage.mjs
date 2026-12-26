// Замер реального покрытия зданий в открытых векторных тайлах OpenFreeMap (данные OpenStreetMap).
// Запуск: node scripts/building-coverage.mjs → data/building-coverage.json
import { writeFileSync } from "node:fs";
import { createRequire } from "node:module";
const { VectorTile } = createRequire(import.meta.url)("@mapbox/vector-tile");
const PM = createRequire(import.meta.url)("pbf");
const Pbf = PM.default ?? PM.Pbf ?? PM;
const tj = await (await fetch("https://tiles.openfreemap.org/planet")).json();
const url = tj.tiles[0];
const tileOf = (lat, lon, z) => {
  const n = 2 ** z;
  return [Math.floor(((lon + 180) / 360) * n), Math.floor((0.5 - Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) / (2 * Math.PI)) * n)];
};
const towns = [["Фуншал, центр", 32.6496, -16.9087], ["Фуншал, Монте", 32.67, -16.9], ["Канису", 32.65, -16.84], ["Камара-ди-Лобуш", 32.648, -16.977], ["Санта-Круш", 32.688, -16.8], ["Машику", 32.717, -16.767], ["Понта-ду-Сул", 32.68, -17.1], ["Рибейра-Брава", 32.675, -17.065], ["Порту-Мониш", 32.865, -17.17], ["Сантана", 32.8, -16.88], ["Вила-Балейра (Порту-Санту)", 33.062, -16.34]];
const check = async (z) => {
  const [x, y] = tileOf(32.6496, -16.9087, z);
  const r = await fetch(url.replace("{z}", z).replace("{x}", x).replace("{y}", y));
  if (!r.ok) return false;
  const t = new VectorTile(new Pbf(new Uint8Array(await r.arrayBuffer())));
  return !!t.layers.building;
};
const zooms = {};
for (const z of [14, 15, 16, 17]) zooms[`z${z}`] = await check(z);
const rows = [];
let total = 0, coloured = 0;
for (const [name, lat, lon] of towns) {
  const [x, y] = tileOf(lat, lon, 14);
  const r = await fetch(url.replace("{z}", "14").replace("{x}", String(x)).replace("{y}", String(y)));
  if (!r.ok) { rows.push({ name, x, y, buildings: 0, coloured: 0, heights: "нет тайла", hMax: null }); continue; }
  const L = new VectorTile(new Pbf(new Uint8Array(await r.arrayBuffer()))).layers.building;
  let n = 0, c = 0, hs = [];
  for (let i = 0; L && i < L.length; i++) {
    const p = L.feature(i).properties;
    n++;
    if (p.colour) c++;
    if (p.render_height != null) hs.push(p.render_height);
  }
  hs.sort((a, b) => a - b);
  total += n; coloured += c;
  rows.push({ name, x, y, buildings: n, coloured: c, heights: hs.length ? `${hs[0]}–${hs.at(-1)} м, медиана ${hs[hs.length >> 1]} м` : "нет", hMax: hs.at(-1) ?? null });
  await new Promise((r) => setTimeout(r, 120));
}
const out = {
  measuredAt: new Date().toISOString(),
  tileZoom: 14,
  zooms,
  towns: rows,
  totals: { buildings: total, coloured },
  sources: [
    { id: "openfreemap", name: "OpenFreeMap, векторные тайлы (данные OpenStreetMap)", url: "https://openfreemap.org/", status: "ok", note: `Контуры, высоты (height / building:levels) и цвет (colour). Слой зданий есть только на z14; z15–z17 пусты: ${JSON.stringify(zooms)}.` },
    { id: "esri", name: "Esri World Imagery", url: "https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9", status: "ok", note: "Реальный снимок используется как текстура крыш и как подложка сцены. Условия Esri, с указанием источника; для коммерческого использования нужна лицензия Esri." },
    { id: "irig", name: "iRIG Madeira, ортофотоплан 10 см (2018–2019)", url: "https://catalogo-irig.madeira.gov.pt/geonetwork/srv/api/records/bca7e2e5-3ffd-4f80-a7ca-65c358d597c4", status: "unavailable", note: "Лицензия CC BY 4.0 подходит, но сервер irig-geoportal.madeira.gov.pt не отвечает (проверено 24.12.2026). Как только заработает, слой можно переключить на официальный ортофотоплан." },
    { id: "dgt", name: "DGT, ортофотокартография", url: "https://www.dgterritorio.gov.pt/dados-abertos", status: "unavailable", note: "Открытые наборы DGT не дали рабочего WMS/WMTS для архипелага по проверенным адресам." },
    { id: "cesium-ion", name: "Cesium ion OSM Buildings", url: "https://cesium.com/platform/cesium-ion/", status: "paid", note: "Требует ключ и учётную запись; без ключа отвечает 401. Не подключено." },
    { id: "google", name: "Google Photorealistic 3D Tiles", url: "https://developers.google.com/maps/documentation/tile/3d-tiles", status: "paid", note: "Требует ключ и тарификацию; без ключа 403. Не подключено." },
    { id: "mesh", name: "Готовые фотограмметрические 3D-меши Мадейры", url: "https://www.openstreetmap.org/", status: "unavailable", note: "Открытых наборов с текстурными мешами зданий архипелага не найдено. Поэтому используется LoD1: контуры и высоты по данным, крыши по снимкам." },
  ],
};
writeFileSync(new URL("../data/building-coverage.json", import.meta.url), JSON.stringify(out, null, 2));
console.log("zooms", zooms);
console.log("towns", rows.map((r) => `${r.name}: ${r.buildings} (цвет ${r.coloured})`).join("; "));
console.log("totals", out.totals);
