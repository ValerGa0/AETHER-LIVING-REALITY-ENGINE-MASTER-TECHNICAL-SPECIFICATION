import type * as CesiumNS from "cesium";
import type { Flight, Inspection, LiveBundle, Territory } from "@/lib/types";
import { islandOf, ISLANDS } from "@/lib/geo/util";
import type { Building, TilePayload } from "@/lib/buildings";
import { createTerrain } from "./terrain";

type C = typeof CesiumNS;
declare global {
  interface Window {
    Cesium?: C;
    CESIUM_BASE_URL?: string;
  }
}

export type BaseId = "esri" | "sentinel" | "viirs" | "relief" | "irig-ortho";
export type LayerId = "labels" | "roads" | "levadas" | "streams" | "admin" | "protected" | "buildings" | "weather" | "flights" | "quakes" | "landcover" | "discoveries";
export interface DiscoveryPoint {
  id: string;
  category: string;
  confidence: string;
  lat: number;
  lon: number;
  title: { ru: string; pt: string; en: string };
}
export type LightId = "now" | "morning" | "day" | "evening";
export interface CameraInfo {
  lat: number;
  lon: number;
  height: number;
  heading: number;
}
type PointRow = { i: string; k: string; s: string | null; n: string | null; x: number; y: number; h: number | null; e: number | null };
type LineRow = { i: string; k: string; s: string | null; n: string | null; l: [number, number][][] };
type LabelRef = { label: CesiumNS.Label; dot: CesiumNS.PointPrimitive; prio: number; max: number; min: number; w: number; pos: CesiumNS.Cartesian3 };

export type VoiceMode = "none" | "rest" | "hear" | "scan" | "speak";

interface Callbacks {
  onPick(p: { lat: number; lon: number }, feature: Territory | null): void;
  onCamera(c: CameraInfo): void;
  onProblem(text: string): void;
}

let loading: Promise<C> | null = null;
function loadCesium() {
  loading ??= new Promise<C>((resolve, reject) => {
    window.CESIUM_BASE_URL = "/cesium/";
    const s = document.createElement("script");
    s.src = "/cesium/Cesium.js";
    s.onload = () => (window.Cesium ? resolve(window.Cesium) : reject(new Error("CesiumJS не инициализировался")));
    s.onerror = () => {
      loading = null;
      reject(new Error("CesiumJS не загрузился"));
    };
    document.head.append(s);
  });
  return loading;
}

const FONT = "'Onest Variable', sans-serif";
const VIEWS: Record<string, [number, number, number, number, number]> = {
  // долгота, широта, высота, курс, наклон камеры
  archipelago: [-17.55, 31.95, 27000, 36, -15],
  madeira: [-16.91, 32.27, 39000, 0, -37],
  "porto-santo": [-16.36, 32.93, 9500, 8, -32],
  desertas: [-16.6, 32.36, 14000, 38, -34],
  selvagens: [-15.885, 30.085, 4600, 14, -36],
};

export class TwinScene {
  private viewer!: CesiumNS.Viewer;
  private layers = new Map<LayerId, boolean>();
  private prims = new Map<string, CesiumNS.Primitive | CesiumNS.GroundPolylinePrimitive | CesiumNS.PrimitiveCollection>();
  private labels: LabelRef[] = [];
  private labelRoot!: CesiumNS.PrimitiveCollection;
  private disc: CesiumNS.PointPrimitiveCollection | null = null;
  private discPoints: DiscoveryPoint[] = [];
  private chips: { b: CesiumNS.Billboard; pos: CesiumNS.Cartesian3; w: number }[] = [];
  private live = { weather: null as CesiumNS.BillboardCollection | null, flights: null as CesiumNS.PrimitiveCollection | null, quakes: null as CesiumNS.PointPrimitiveCollection | null };
  private selection: CesiumNS.PrimitiveCollection | null = null;
  private outline: CesiumNS.GroundPolylinePrimitive | null = null;
  private buildingTiles = new Map<string, { prims: (CesiumNS.Primitive | CesiumNS.GroundPrimitive | CesiumNS.PrimitiveCollection)[] }>();
  /** Оттенки стен для зданий без тега colour: тёплая штукатурка, камень и охра, без белого. */
  private static WALLS = ["#d8c7a8", "#cbb79b", "#e2d4bd", "#bfa98c", "#d3c1a6", "#c8b79f", "#ddcdb6"];
  private landcover: CesiumNS.ImageryLayer | null = null;
  private simOverlay: CesiumNS.ImageryLayer | null = null;
  private baseToken = 0;
  private bathy = false;
  private dead = false;
  private voice = { prim: null as CesiumNS.GroundPrimitive | null, mat: null as CesiumNS.Material | null, key: "", mode: "none" as VoiceMode, gain: 0, t: 0, read: (): { out: number; mic: number } => ({ out: 0, mic: 0 }) };
  private calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  private tone: { ember: CesiumNS.Color; foam: CesiumNS.Color };

  private constructor(
    private Cesium: C,
    private cb: Callbacks,
  ) {
    this.tone = { ember: Cesium.Color.fromCssColorString("#f3a56c"), foam: Cesium.Color.fromCssColorString("#a7efe2") };
  }

  static async create(el: HTMLElement, credits: HTMLElement, cb: Callbacks) {
    const Cesium = await loadCesium();
    const s = new TwinScene(Cesium, cb);
    s.init(el, credits);
    return s;
  }

  private init(el: HTMLElement, credits: HTMLElement) {
    const { Cesium } = this;
    this.viewer = new Cesium.Viewer(el, {
      baseLayer: false,
      terrainProvider: createTerrain(Cesium, false),
      animation: false, timeline: false, geocoder: false, homeButton: false, sceneModePicker: false, baseLayerPicker: false,
      navigationHelpButton: false, fullscreenButton: false, infoBox: false, selectionIndicator: false,
      creditContainer: credits,
      contextOptions: { webgl: { preserveDrawingBuffer: false } },
    });
    const { scene, camera } = this.viewer;
    const g = scene.globe;
    g.enableLighting = true;
    g.baseColor = Cesium.Color.fromCssColorString("#0b3a4e");
    g.lambertDiffuseMultiplier = 1.7;
    g.showWaterEffect = true;
    g.depthTestAgainstTerrain = true;
    g.maximumScreenSpaceError = 1.6;
    g.tileCacheSize = 220;
    scene.fog.density = 0.00012;
    if (scene.skyAtmosphere) scene.skyAtmosphere.saturationShift = -0.08;
    this.viewer.resolutionScale = Math.min(window.devicePixelRatio || 1, 1.5) / (window.devicePixelRatio || 1);
    this.viewer.useBrowserRecommendedResolution = false;
    this.viewer.cesiumWidget.screenSpaceEventHandler.removeInputAction(Cesium.ScreenSpaceEventType.LEFT_DOUBLE_CLICK);
    const ctl = scene.screenSpaceCameraController;
    ctl.minimumZoomDistance = 80;
    ctl.maximumZoomDistance = 2.5e6;

    this.labelRoot = scene.primitives.add(new Cesium.PrimitiveCollection());
    this.disc = scene.primitives.add(new Cesium.PointPrimitiveCollection());
    this.setLight("day");
    camera.setView({ destination: Cesium.Cartesian3.fromDegrees(-19.4, 29.6, 260000), orientation: { heading: Cesium.Math.toRadians(36), pitch: Cesium.Math.toRadians(-30), roll: 0 } });

    new Cesium.ScreenSpaceEventHandler(scene.canvas).setInputAction((e: { position: CesiumNS.Cartesian2 }) => this.click(e.position), Cesium.ScreenSpaceEventType.LEFT_CLICK);
    let before = performance.now();
    scene.preRender.addEventListener(() => {
      const now = performance.now();
      this.voiceFrame(Math.min(0.1, (now - before) / 1000));
      before = now;
    });
    camera.percentageChanged = 0.02;
    let last = 0;
    const report = () => {
      const now = performance.now();
      if (now - last < 120) return;
      last = now;
      this.emitCamera();
      this.declutter(false);
    };
    camera.changed.addEventListener(report);
    camera.moveEnd.addEventListener(() => {
      this.emitCamera();
      this.declutter(true);
      void this.updateBuildings();
    });
  }

  destroy() {
    this.dead = true;
    if (!this.viewer.isDestroyed()) this.viewer.destroy();
  }

  private emitCamera() {
    const c = this.viewer.camera.positionCartographic;
    const deg = this.Cesium.Math.toDegrees;
    this.cb.onCamera({ lat: deg(c.latitude), lon: deg(c.longitude), height: c.height, heading: deg(this.viewer.camera.heading) });
  }

  // ---------- камера ----------

  flyHome(seconds = 3.2) {
    this.flyView("archipelago", seconds);
  }

  private flyView(id: string, seconds = 2.6) {
    let [lon, lat, h, heading, pitch] = VIEWS[id];
    if (this.narrow() && id === "archipelago") [lon, lat, h, heading, pitch] = [-17.7, 31.75, 36000, 33, -24];
    else if (this.narrow()) {
      // На телефоне нижнюю половину занимает панель: отходим дальше и поднимаем острова в кадре.
      const c = ISLANDS[id as keyof typeof ISLANDS];
      lat = c.lat + (lat - c.lat) * 1.8;
      lon = c.lon + (lon - c.lon) * 0.4;
      h *= 1.8;
      pitch -= 14;
    }
    const rad = this.Cesium.Math.toRadians;
    this.viewer.camera.flyTo({
      destination: this.Cesium.Cartesian3.fromDegrees(lon, lat, h),
      orientation: { heading: rad(heading), pitch: rad(pitch), roll: 0 },
      duration: this.calm ? 0 : seconds,
    });
  }

  fly(t: Territory, rangeM?: number) {
    if (t.kind === "archipelago" || t.kind === "island") return this.flyView(t.id in VIEWS ? t.id : "archipelago");
    const { Cesium } = this;
    const range = rangeM ?? { municipality: 21000, parish: 10000, feature: 4200, point: 5200 }[t.kind];
    const carto = Cesium.Cartographic.fromDegrees(t.lon, t.lat);
    const h = this.viewer.scene.globe.getHeight(carto) ?? 300;
    this.viewer.camera.flyToBoundingSphere(new Cesium.BoundingSphere(this.beside(t.lat, t.lon, h, range), 10), {
      offset: new Cesium.HeadingPitchRange(this.viewer.camera.heading, Cesium.Math.toRadians(-32), range),
      duration: this.calm ? 0 : 2.4,
    });
  }

  private narrow() {
    return this.viewer.scene.canvas.clientWidth < 900;
  }

  /** Сдвигает цель вправо, чтобы выбранное место не закрывала панель. */
  private beside(lat: number, lon: number, h: number, range: number) {
    const a = this.viewer.camera.heading;
    if (this.narrow()) {
      const back = range * 0.3;
      return this.Cesium.Cartesian3.fromDegrees(lon - (back * Math.sin(a)) / 93500, lat - (back * Math.cos(a)) / 111320, h);
    }
    const m = range * 0.06;
    return this.Cesium.Cartesian3.fromDegrees(lon + (m * Math.cos(a)) / 93500, lat - (m * Math.sin(a)) / 111320, h);
  }

  zoom(factor: number) {
    const { camera, scene } = this.viewer;
    const h = Math.max(200, camera.positionCartographic.height - Math.max(0, scene.globe.getHeight(camera.positionCartographic) ?? 0));
    if (factor < 1) camera.zoomIn(h * (1 - factor));
    else camera.zoomOut(h * (factor - 1));
  }

  north() {
    const { camera, scene } = this.viewer;
    const { Cesium } = this;
    const mid = new Cesium.Cartesian2(scene.canvas.clientWidth / 2, scene.canvas.clientHeight / 2);
    const ray = camera.getPickRay(mid);
    const p = ray && scene.globe.pick(ray, scene);
    if (!p) return;
    camera.flyToBoundingSphere(new Cesium.BoundingSphere(p, 10), {
      offset: new Cesium.HeadingPitchRange(0, camera.pitch, Cesium.Cartesian3.distance(p, camera.positionWC)),
      duration: this.calm ? 0 : 0.8,
    });
  }

  // ---------- вид ----------

  setLight(mode: LightId) {
    const now = new Date();
    if (mode !== "now") now.setUTCHours({ morning: 9, day: 14, evening: 17 }[mode], mode === "day" ? 20 : 15, 0, 0);
    this.viewer.clock.currentTime = this.Cesium.JulianDate.fromDate(now);
    this.viewer.clock.shouldAnimate = false;
  }

  setExaggeration(v: number) {
    this.viewer.scene.verticalExaggeration = v;
  }

  async setBase(id: BaseId) {
    const { Cesium, viewer } = this;
    const token = ++this.baseToken;
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    const make = (url: string, maximumLevel: number, credit: string) => new Cesium.UrlTemplateImageryProvider({ url, maximumLevel, credit: new Cesium.Credit(credit, true) });
    const specs: Record<Exclude<BaseId, "relief">, () => CesiumNS.ImageryProvider> = {
      esri: () => make("https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", 18, "Снимки: Esri, Maxar, Earthstar Geographics"),
      sentinel: () => make("https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless-2024_3857/default/g/{z}/{y}/{x}.jpg", 14, "Sentinel-2 cloudless 2024, EOX, данные Copernicus"),
      viirs: () => make(`https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/VIIRS_NOAA20_CorrectedReflectance_TrueColor/default/${yesterday}/GoogleMapsCompatible_Level9/{z}/{y}/{x}.jpg`, 9, `NASA GIBS, VIIRS, ${yesterday}`),
      "irig-ortho": () =>
        new Cesium.WebMapServiceImageryProvider({
          url: "https://irig-geoportal.madeira.gov.pt/IRIGWMS_OI_Ortofotomapas2018/Service.svc/get",
          layers: "Madeira,PortoSanto1,Desertas1,Selvagens1",
          parameters: { format: "image/jpeg", version: "1.3.0" },
          rectangle: Cesium.Rectangle.fromDegrees(-17.35, 29.9, -15.8, 33.2),
          credit: new Cesium.Credit("Ортофотоплан iRIG Madeira 2018, CC BY 4.0", true),
        }),
    };
    if (token !== this.baseToken || this.dead) return;
    const layers = viewer.imageryLayers;
    const keep = this.landcover;
    for (let i = layers.length - 1; i >= 0; i--) if (layers.get(i) !== keep && layers.get(i) !== this.simOverlay) layers.remove(layers.get(i));
    const globe = viewer.scene.globe;
    if (id === "relief") {
      globe.material = this.reliefMaterial();
    } else {
      globe.material = undefined;
      // Под детальными снимками лежит сплошная мозаика: у Esri возле Селваженш есть чёрные пустоты.
      const under = id === "irig-ortho" || id === "esri";
      if (under) layers.addImageryProvider(specs.sentinel(), 0);
      const provider = specs[id]();
      let failed = 0;
      provider.errorEvent.addEventListener(() => {
        if (++failed === 6) this.cb.onProblem("Часть снимков не загрузилась. Выберите другую подложку или повторите позже.");
      });
      const layer = layers.addImageryProvider(provider, under ? 1 : 0);
      if (id === "esri") {
        layer.colorToAlpha = Cesium.Color.BLACK;
        layer.colorToAlphaThreshold = 0.012;
      }
      if (id === "sentinel") layer.brightness = 1.15;
    }
    if (this.bathy !== (id === "relief")) {
      this.bathy = id === "relief";
      viewer.terrainProvider = createTerrain(Cesium, this.bathy);
    }
  }

  /** Гипсометрическая окраска: глубины и высоты с горизонталями. */
  private reliefMaterial() {
    const { Cesium } = this;
    const lo = -4600;
    const hi = 1862;
    const cv = document.createElement("canvas");
    cv.width = 512;
    cv.height = 1;
    const ctx = cv.getContext("2d")!;
    const grad = ctx.createLinearGradient(0, 0, 512, 0);
    const stops: [number, string][] = [
      [-4600, "#04202f"], [-3600, "#073349"], [-2400, "#0c4f66"], [-1200, "#167486"], [-300, "#3da3a5"], [-10, "#9fd3c8"],
      [0, "#d9c9a3"], [120, "#b7ae7a"], [400, "#7d8d58"], [800, "#4f6b45"], [1200, "#8a7350"], [1500, "#a9643f"], [1862, "#f0e3d2"],
    ];
    for (const [h, c] of stops) grad.addColorStop((h - lo) / (hi - lo), c);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 1);
    const m = new Cesium.Material({
      fabric: {
        type: "MadeiraRelief",
        materials: { contour: { type: "ElevationContour" }, ramp: { type: "ElevationRamp" } },
        components: { diffuse: "mix(ramp.diffuse, contour.diffuse, contour.alpha)", alpha: "1.0" },
      },
      translucent: false,
    });
    const sub = m.materials as { contour: CesiumNS.Material; ramp: CesiumNS.Material };
    Object.assign(sub.ramp.uniforms, { image: cv, minimumHeight: lo, maximumHeight: hi });
    Object.assign(sub.contour.uniforms, { width: 1, spacing: 100, color: Cesium.Color.fromCssColorString("rgba(28,24,20,0.34)") });
    return m;
  }

  // ---------- слои ----------

  async setLayer(id: LayerId, on: boolean) {
    this.layers.set(id, on);
    if (id === "labels") {
      if (on && !this.labels.length) await this.loadLabels();
      this.labelRoot.show = on;
      this.declutter(true);
    } else if (id === "weather" || id === "flights" || id === "quakes") {
      const p = this.live[id];
      if (p) p.show = on;
      this.declutter(true);
    } else if (id === "buildings") {
      this.buildingTiles.forEach((t) => t.prims.forEach((p) => (p.show = on)));
      if (on) await this.updateBuildings();
    } else if (id === "discoveries") {
      if (this.disc) this.disc.show = on;
    } else if (id === "landcover") {
      if (on && !this.landcover) {
        const { Cesium } = this;
        this.landcover = this.viewer.imageryLayers.addImageryProvider(
          new Cesium.WebMapServiceImageryProvider({
            url: "https://geoservices.madeira.gov.pt/geoserver/LC_COSRAM_2018/wms",
            layers: "LC.LandCoverSurfaces",
            parameters: { transparent: true, format: "image/png" },
            rectangle: Cesium.Rectangle.fromDegrees(-17.35, 29.9, -15.8, 33.2),
            credit: new Cesium.Credit("COSRAM 2018, iRIG Madeira", true),
          }),
        );
        this.landcover.alpha = 0.62;
      } else if (this.landcover) this.landcover.show = on;
    } else {
      const hit = this.prims.get(id);
      if (hit) hit.show = on;
      else if (on) await this.loadLines(id);
    }
  }

  private async loadLines(id: "roads" | "levadas" | "streams" | "admin" | "protected") {
    const { Cesium } = this;
    const res = await fetch(`/api/geo/layer?name=${id}`);
    if (!res.ok) throw new Error("Слой не загрузился");
    const rows = (await res.json()) as LineRow[];
    await Cesium.GroundPolylinePrimitive.initializeTerrainHeights();
    if (this.dead || this.prims.has(id)) return;
    const style = (r: LineRow): [string, number] =>
      id === "roads"
        ? r.k === "aerialway" ? ["#e7d7b8", 1.5] : r.s === "trunk" ? ["#e39a5f", 4] : r.s === "primary" ? ["#eab98a", 2.6] : ["rgba(244,226,200,0.72)", 1.5]
        : id === "levadas" ? ["#7fe0cf", 2] : id === "streams" ? ["rgba(122,190,226,0.85)", 1.6] : id === "admin" ? ["rgba(245,236,220,0.75)", 1.4] : ["#a8c98a", 2.2];
    const instances = rows.flatMap((r) => {
      const [css, width] = style(r);
      return r.l
        .filter((l) => l.length > 1)
        .map(
          (l) =>
            new Cesium.GeometryInstance({
              id: { t: { kind: "feature", id: r.i, name: r.n ?? "Объект без названия", lon: l[l.length >> 1][0], lat: l[l.length >> 1][1] } satisfies Territory },
              geometry: new Cesium.GroundPolylineGeometry({ positions: Cesium.Cartesian3.fromDegreesArray(l.flat()), width }),
              attributes: { color: Cesium.ColorGeometryInstanceAttribute.fromColor(Cesium.Color.fromCssColorString(css)) },
            }),
        );
    });
    const prim = new Cesium.GroundPolylinePrimitive({ geometryInstances: instances, appearance: new Cesium.PolylineColorAppearance(), asynchronous: true });
    prim.show = this.layers.get(id) ?? false;
    this.prims.set(id, prim);
    this.viewer.scene.groundPrimitives.add(prim);
  }

  private async loadLabels() {
    const { Cesium } = this;
    const res = await fetch("/api/geo/layer?name=points");
    if (!res.ok) throw new Error("Названия не загрузились");
    const rows = (await res.json()) as PointRow[];
    if (this.dead || this.labels.length) return;
    const labels: CesiumNS.LabelCollection = this.labelRoot.add(new Cesium.LabelCollection({ scene: this.viewer.scene }));
    const dots: CesiumNS.PointPrimitiveCollection = this.labelRoot.add(new Cesium.PointPrimitiveCollection());
    const col = Cesium.Color.fromCssColorString;
    // приоритет, дальность показа, размер, цвет, минимальная дистанция
    const styles: Record<string, [number, number, number, string, number?]> = {
      island: [0, 1.6e6, 21, "#fff7ea", 60000], city: [1, 170000, 18, "#fff7ea"], town: [2, 80000, 15, "#fff7ea"], airport: [3, 45000, 13, "#ffd9b5"], peak: [4, 38000, 13, "#ffc79a"],
      village: [5, 34000, 13, "#f6ecdc"], port: [6, 16000, 12, "#ffd9b5"], suburb: [7, 14000, 12, "#e9dfce"], hamlet: [7, 13000, 12, "#e9dfce"], viewpoint: [8, 7000, 12, "#bfeadf"],
      lighthouse: [8, 9000, 12, "#ffd9b5"], hospital: [8, 6000, 12, "#ffd9b5"], power: [9, 7000, 12, "#ffd9b5"], neighbourhood: [9, 5000, 11, "#e2d8c7"], islet: [9, 16000, 11, "#cfe9e6"], locality: [10, 4500, 11, "#d8d0c0"],
    };
    const seen = new Set<string>();
    for (const r of rows) {
      const key = r.k === "place" ? r.s! : r.k;
      const st = styles[key];
      if (!st || !r.n || (r.s === "helipad")) continue;
      const dupe = `${key}:${r.n}:${r.x.toFixed(2)}:${r.y.toFixed(2)}`;
      if (seen.has(dupe)) continue;
      seen.add(dupe);
      const height = Math.max(0, r.h ?? 0) + (key === "island" ? 900 : 14);
      const pos = Cesium.Cartesian3.fromDegrees(r.x, r.y, height);
      const text = r.k === "peak" ? `${r.n} ${Math.round(r.e ?? r.h ?? 0)} м` : r.n;
      const isle = islandOf(r.y, r.x);
      const id = { t: (key === "island" ? { kind: "island", id: isle, ...ISLANDS[isle] } : { kind: "feature", id: r.i, name: r.n, lat: r.y, lon: r.x }) satisfies Territory };
      const label = labels.add({
        id, position: pos, text, font: `${st[0] < 3 ? 600 : 500} ${st[2]}px ${FONT}`, fillColor: col(st[3]), outlineColor: col("rgba(6,28,38,0.9)"), outlineWidth: 4,
        style: Cesium.LabelStyle.FILL_AND_OUTLINE, horizontalOrigin: Cesium.HorizontalOrigin.CENTER, verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
        pixelOffset: new Cesium.Cartesian2(0, -9), disableDepthTestDistance: Number.POSITIVE_INFINITY, show: false,
      });
      const dot = dots.add({ id, position: pos, pixelSize: key === "peak" ? 6 : st[0] < 3 ? 6 : 4, color: col(key === "peak" ? "#d9743f" : st[3]), outlineColor: col("rgba(6,28,38,0.85)"), outlineWidth: 1.5, disableDepthTestDistance: Number.POSITIVE_INFINITY, show: false });
      this.labels.push({ label, dot, prio: st[0], max: st[1], min: st[4] ?? 0, w: text.length * st[2] * 0.56, pos });
    }
    this.labels.sort((a, b) => a.prio - b.prio);
    this.declutter(true);
  }

  /** Убирает наложения подписей, а после остановки камеры и закрытые горами. */
  private declutter(exact: boolean) {
    if (this.dead) return;
    const { Cesium } = this;
    const { scene, camera } = this.viewer;
    const [W, H] = [scene.canvas.clientWidth, scene.canvas.clientHeight];
    const taken: [number, number, number, number][] = [];
    const scratch = new Cesium.Cartesian2();
    if (this.layers.get("weather"))
      for (const c of this.chips) {
        const p = scene.cartesianToCanvasCoordinates(c.pos, scratch);
        const near = Cesium.Cartesian3.distance(camera.positionWC, c.pos) < 210000;
        const box: [number, number, number, number] | null = p && near ? [p.x - 23, p.y - 43, p.x + c.w - 16, p.y + 3] : null;
        c.b.show = !!box && !taken.some((t) => box[0] < t[2] && box[2] > t[0] && box[1] < t[3] && box[3] > t[1]);
        if (c.b.show) taken.push(box!);
      }
    if (!this.layers.get("labels")) return;
    const surface = Cesium.Cartesian3.magnitude(camera.positionWC);
    const horizon = Math.sqrt(Math.max(0, surface ** 2 - 6371000 ** 2)) + 160000;
    let shown = 0;
    for (const l of this.labels) {
      let ok = false;
      const d = Cesium.Cartesian3.distance(camera.positionWC, l.pos);
      if (d < l.max && d > l.min && d < horizon && shown < 70) {
        const p = scene.cartesianToCanvasCoordinates(l.pos, scratch);
        if (p && p.x > -40 && p.x < W + 40 && p.y > 0 && p.y < H + 20) {
          const box: [number, number, number, number] = [p.x - l.w / 2 - 6, p.y - 28, p.x + l.w / 2 + 6, p.y + 5];
          ok = !taken.some((t) => box[0] < t[2] && box[2] > t[0] && box[1] < t[3] && box[3] > t[1]);
          if (ok && exact && l.prio > 0) {
            const dir = Cesium.Cartesian3.normalize(Cesium.Cartesian3.subtract(l.pos, camera.positionWC, new Cesium.Cartesian3()), new Cesium.Cartesian3());
            const hit = scene.globe.pick(new Cesium.Ray(camera.positionWC, dir), scene);
            if (hit && Cesium.Cartesian3.distance(hit, camera.positionWC) < d - Math.max(120, d * 0.03)) ok = false;
          }
          if (ok) {
            taken.push(box);
            shown++;
          }
        }
      }
      if (l.label.show !== ok) {
        l.label.show = ok;
        l.dot.show = ok;
      }
    }
  }

  private async updateBuildings() {
    if (!this.layers.get("buildings") || this.dead) return;
    const { Cesium } = this;
    const { scene, camera } = this.viewer;
    const ground = Math.max(0, scene.globe.getHeight(camera.positionCartographic) ?? 0);
    const above = camera.positionCartographic.height - ground;
    // Уровни детализации: с орбиты здания не нужны, в городе грузим только ближние тайлы.
    if (above > 6000) return;
    const ray = camera.getPickRay(new Cesium.Cartesian2(scene.canvas.clientWidth / 2, scene.canvas.clientHeight * 0.58));
    const hit = ray && scene.globe.pick(ray, scene);
    if (!hit) return;
    const c = Cesium.Cartographic.fromCartesian(hit);
    const n = 2 ** 14;
    const fx = ((Cesium.Math.toDegrees(c.longitude) + 180) / 360) * n;
    const fy = (0.5 - Math.log(Math.tan(Math.PI / 4 + c.latitude / 2)) / (2 * Math.PI)) * n;
    const [x0, y0] = [Math.floor(fx), Math.floor(fy)];
    const want: [number, number][] = [];
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) want.push([x0 + dx, y0 + dy]);
    want.sort((a, b) => Math.hypot(a[0] + 0.5 - fx, a[1] + 0.5 - fy) - Math.hypot(b[0] + 0.5 - fx, b[1] + 0.5 - fy));
    // Издали достаточно центрального тайла; вблизи (квартал, отдельное здание) — до семи.
    const take = above > 2600 ? 1 : 7;
    await Promise.all(want.slice(0, take).map(([x, y]) => this.loadBuildings(x, y)));
    while (this.buildingTiles.size > 24) {
      const key = this.buildingTiles.keys().next().value!;
      const t = this.buildingTiles.get(key);
      t?.prims.forEach((p) => scene.primitives.remove(p));
      this.buildingTiles.delete(key);
    }
  }

  /**
   * Здания тайла из реальных данных. Стены — вертикальные полосы по контуру OpenStreetMap от земли до высоты здания
   * (без верхней крышки, чтобы цвет стены не выдавался за крышу). Крыши — настоящий снимок Esri World Imagery
   * в уровне 18 (около 0,5 м на пиксель), собранный в атлас 8×8 и натянутый на контуры по координатам.
   * Где снимок недоступен, крыша не рисуется и видна подложка: выдуманных крыш и фасадов нет.
   */
  private async loadBuildings(x: number, y: number) {
    const key = `${x}/${y}`;
    if (this.buildingTiles.has(key)) return;
    this.buildingTiles.set(key, { prims: [] });
    try {
      const res = await fetch(`/api/geo/buildings?x=${x}&y=${y}`);
      if (res.status === 400) return;
      if (!res.ok) throw new Error();
      const data = (await res.json()) as TilePayload;
      if (this.dead || !data.buildings.length) return;
      const { Cesium } = this;
      const entry = this.buildingTiles.get(key);
      if (!entry) return;
      const show = this.layers.get("buildings") ?? false;
      const css = (color: string | null, i: number) => {
        if (color) {
          try {
            return Cesium.Color.fromCssColorString(color);
          } catch {
            /* неизвестное название цвета: берём оттенок из палитры */
          }
        }
        return Cesium.Color.fromCssColorString(TwinScene.WALLS[i % TwinScene.WALLS.length]);
      };

      // 1. Стены. WallGeometry даёт только боковые поверхности: крышу рисует снимок, а не цвет стены.
      const walls = new Cesium.Primitive({
        geometryInstances: data.buildings.map((b, i) => {
          const base = b.b ?? 0;
          return new Cesium.GeometryInstance({
            geometry: new Cesium.WallGeometry({
              positions: Cesium.Cartesian3.fromDegreesArray(b.r.flat()),
              minimumHeights: b.r.map(() => base + b.m - 2),
              maximumHeights: b.r.map(() => base + b.h - 0.15),
              vertexFormat: Cesium.PerInstanceColorAppearance.VERTEX_FORMAT,
            }),
            attributes: { color: Cesium.ColorGeometryInstanceAttribute.fromColor(css(b.c, i)) },
          });
        }),
        appearance: new Cesium.PerInstanceColorAppearance({ translucent: false, closed: false }),
        asynchronous: true,
        allowPicking: false,
      });
      walls.show = show;
      entry.prims.push(walls);
      this.viewer.scene.primitives.add(walls);

      // 2. Крыши из настоящих тайлов Esri уровня 18, по одному аtlас-снимку на тайл зданий.
      const roofs = await this.buildRoofs(data.buildings).catch(() => null);
      if (roofs && this.buildingTiles.get(key) === entry && !this.dead) {
        roofs.show = show;
        entry.prims.push(roofs);
        this.viewer.scene.primitives.add(roofs);
      }
    } catch {
      this.buildingTiles.delete(key);
    }
  }

  /** Атлас 8×8 из тайлов снимка z18: до 64 плиток, отбираются плитки с наибольшим числом зданий. */
  private async buildRoofs(list: Building[]) {
    const { Cesium } = this;
    // Снимок берётся в том же уровне 19, в каком рисуется подложка: иначе крыши выглядят размытее земли.
    const Z = 19;
    const CELL = 256;
    const GRID = 6;
    const n = 2 ** Z;
    const tileX = (lon: number) => Math.floor(((lon + 180) / 360) * n);
    const tileY = (lat: number) => Math.floor(((0.5 - Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) / (2 * Math.PI)) * n));
    const lonOf = (tx: number) => (tx / n) * 360 - 180;
    const latOf = (ty: number) => (Math.atan(Math.sinh(Math.PI * (1 - (2 * ty) / n))) * 180) / Math.PI;

    const centroid = (b: Building): [number, number] => {
      let lon = 0;
      let lat = 0;
      const m = Math.max(1, b.r.length - 1);
      for (let i = 0; i < m; i++) {
        lon += b.r[i][0];
        lat += b.r[i][1];
      }
      return [lon / m, lat / m];
    };
    const groups = new Map<string, { tx: number; ty: number; items: { b: Building; lon: number; lat: number }[] }>();
    for (const b of list) {
      const [lon, lat] = centroid(b);
      const k = `${tileX(lon)}/${tileY(lat)}`;
      const g = groups.get(k) ?? { tx: tileX(lon), ty: tileY(lat), items: [] };
      g.items.push({ b, lon, lat });
      groups.set(k, g);
    }
    const chosen = [...groups.values()].sort((a, b) => b.items.length - a.items.length).slice(0, GRID * GRID);
    if (!chosen.length) return null;
    const canvas = document.createElement("canvas");
    canvas.width = GRID * CELL;
    canvas.height = GRID * CELL;
    const ctx = canvas.getContext("2d")!;
    const load = (tx: number, ty: number) =>
      new Promise<boolean>((resolve) => {
        const url = `https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${Z}/${ty}/${tx}`;
        fetch(url, { mode: "cors" })
          .then((r) => (r.ok ? r.blob() : Promise.reject(new Error(String(r.status)))))
          .then((blob) => createImageBitmap(blob))
          .then((bmp) => {
            const cell = cells.get(`${tx}/${ty}`)!;
            ctx.drawImage(bmp, cell.col * CELL, cell.row * CELL, CELL, CELL);
            bmp.close();
            resolve(true);
          })
          .catch(() => resolve(false));
      });
    const cells = new Map<string, { col: number; row: number }>();
    chosen.forEach((g, i) => cells.set(`${g.tx}/${g.ty}`, { col: i % GRID, row: Math.floor(i / GRID) }));
    // Загружаем плитки параллельно, по шесть за раз.
    const jobs = [...cells.entries()];
    for (let i = 0; i < jobs.length; i += 9) await Promise.all(jobs.slice(i, i + 9).map(([k]) => {
      const [tx, ty] = k.split("/").map(Number);
      return load(tx, ty);
    }));
    const ok = new Set<string>();
    for (const [k, c] of cells) {
      // Надёжность снимка: почти чёрная или однотонная серая плитка (так отвечает Esri там, где съёмки этого уровня нет,
      // например у Порту-Санту) считать нельзя: иначе на крышах появилась бы ровная заливка.
      const sample = [[8, 8], [248, 8], [128, 128], [8, 248], [248, 248]].map(([dx, dy]) => ctx.getImageData(c.col * CELL + dx, c.row * CELL + dy, 1, 1).data);
      const lum = sample.map((q) => 0.299 * q[0] + 0.587 * q[1] + 0.114 * q[2]);
      const clear = sample.every((q) => q[3] > 0) && Math.max(...lum) > 12;
      if (clear && Math.max(...lum) - Math.min(...lum) >= 10) ok.add(k);
    }
    if (!ok.size) return null;
    const instances: CesiumNS.GeometryInstance[] = [];
    for (const [k, c] of cells) {
      if (!ok.has(k)) continue;
      const [tx, ty] = k.split("/").map(Number);
      const west = lonOf(tx);
      const east = lonOf(tx + 1);
      const north = latOf(ty);
      const south = latOf(ty + 1);
      for (const { b, lon, lat } of groups.get(k)!.items) {
        const base = b.b ?? 0;
        const uv = b.r.map(([blon, blat]) => {
          const u = (blon - west) / (east - west);
          const v = (blat - south) / (north - south);
          return new Cesium.Cartesian2((c.col + Math.min(1, Math.max(0, u))) / GRID, 1 - (c.row + 1 - Math.min(1, Math.max(0, v))) / GRID);
        });
        // Центроид нужен только для отбора плитки; снимок натягивается по координатам вершин.
        void lon;
        void lat;
        instances.push(
          new Cesium.GeometryInstance({
            geometry: new Cesium.PolygonGeometry({
              polygonHierarchy: new Cesium.PolygonHierarchy(Cesium.Cartesian3.fromDegreesArray(b.r.flat())),
              height: base + b.h,
              // В типах Cesium здесь Cartesian3, но геометрия полигона читает из этой иерархии Cartesian2.
              textureCoordinates: new Cesium.PolygonHierarchy(uv as unknown as CesiumNS.Cartesian3[]),
              vertexFormat: Cesium.MaterialAppearance.MaterialSupport.TEXTURED.vertexFormat,
            }),
          }),
        );
      }
    }
    if (!instances.length) return null;
    const material = new Cesium.Material({ fabric: { type: "Image", uniforms: { image: canvas } }, translucent: false });
    return new Cesium.Primitive({
      geometryInstances: instances,
      appearance: new Cesium.MaterialAppearance({ material, materialSupport: Cesium.MaterialAppearance.MaterialSupport.TEXTURED, translucent: false, flat: true, closed: false }),
      asynchronous: true,
      allowPicking: false,
    });
  }

  // ---------- живые данные ----------

  private canvas(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) {
    const cv = document.createElement("canvas");
    cv.width = w * 2;
    cv.height = h * 2;
    const ctx = cv.getContext("2d")!;
    ctx.scale(2, 2);
    draw(ctx);
    return cv;
  }

  setLive(live: LiveBundle) {
    const { Cesium } = this;
    const { scene } = this.viewer;
    const swap = <T extends CesiumNS.PrimitiveCollection | CesiumNS.BillboardCollection | CesiumNS.PointPrimitiveCollection>(k: "weather" | "flights" | "quakes", next: T) => {
      const old = this.live[k];
      if (old) scene.primitives.remove(old);
      next.show = this.layers.get(k) ?? false;
      this.live[k] = scene.primitives.add(next) as never;
    };
    const DIR: Record<string, number> = { С: 0, СВ: 45, В: 90, ЮВ: 135, Ю: 180, ЮЗ: 225, З: 270, СЗ: 315 };
    const wx = new Cesium.BillboardCollection({ scene });
    this.chips = [];
    // Станции с ветром информативнее, при тесноте остаются они.
    const stations = [...(live["ipma-observations"].data ?? [])].sort((a, b) => Number(b.windSpeed != null) - Number(a.windSpeed != null));
    for (const s of stations) {
      if (s.temperature == null) continue;
      const txt = `${s.temperature.toFixed(0)}°`;
      const w = s.windDir && s.windSpeed ? 58 : 38;
      const image = this.canvas(w, 40, (c) => {
        c.fillStyle = "rgba(243,235,222,0.94)";
        c.beginPath();
        c.moveTo(6, 1);
        c.lineTo(w - 1, 1);
        c.lineTo(w - 1, 28);
        c.lineTo(23, 28);
        c.lineTo(19, 38);
        c.lineTo(15, 28);
        c.lineTo(1, 28);
        c.lineTo(1, 6);
        c.closePath();
        c.fill();
        c.fillStyle = "#1c2b31";
        c.font = `600 15px ${FONT}`;
        c.textBaseline = "middle";
        c.fillText(txt, 7, 15);
        if (s.windDir && s.windSpeed) {
          c.translate(44, 14.5);
          c.rotate(((DIR[s.windDir] + 180) * Math.PI) / 180);
          c.strokeStyle = "#a9562d";
          c.lineWidth = 2;
          c.beginPath();
          c.moveTo(0, 8);
          c.lineTo(0, -8);
          c.moveTo(-4, -3);
          c.lineTo(0, -8);
          c.lineTo(4, -3);
          c.stroke();
        }
      });
      const h = scene.globe.getHeight(Cesium.Cartographic.fromDegrees(s.lon, s.lat)) ?? 0;
      const b = wx.add({
        id: { t: { kind: "feature", id: `ipma:station/${s.id}`, name: `Станция ${s.name}`, lat: s.lat, lon: s.lon } satisfies Territory },
        position: Cesium.Cartesian3.fromDegrees(s.lon, s.lat, h + 10), image, scale: 0.5, verticalOrigin: Cesium.VerticalOrigin.BOTTOM, horizontalOrigin: Cesium.HorizontalOrigin.LEFT, pixelOffset: new Cesium.Cartesian2(-19, 0),
        heightReference: Cesium.HeightReference.RELATIVE_TO_GROUND, disableDepthTestDistance: Number.POSITIVE_INFINITY,
      });
      this.chips.push({ b, w, pos: Cesium.Cartesian3.fromDegrees(s.lon, s.lat, h + 10) });
    }
    swap("weather", wx);
    this.declutter(true);

    const q = new Cesium.PointPrimitiveCollection();
    for (const e of live["ipma-seismic"].data ?? [])
      q.add({
        id: { t: { kind: "point", id: `quake:${e.time}`, name: `Землетрясение ${e.magnitude == null ? "" : `M${e.magnitude}`} ${e.time.slice(0, 10)}`.replace("  ", " "), lat: e.lat, lon: e.lon } satisfies Territory },
        position: Cesium.Cartesian3.fromDegrees(e.lon, e.lat, 60), pixelSize: 9 + Math.max(0, e.magnitude ?? 0) * 5, color: Cesium.Color.fromCssColorString("rgba(217,92,48,0.4)"),
        outlineColor: Cesium.Color.fromCssColorString("#ffb48a"), outlineWidth: 2,
      });
    swap("quakes", q);
    this.setFlights(live["adsb-flights"].data ?? []);
  }

  setFlights(list: Flight[]) {
    const { Cesium } = this;
    const { scene } = this.viewer;
    const root = new Cesium.PrimitiveCollection();
    const icons: CesiumNS.BillboardCollection = root.add(new Cesium.BillboardCollection());
    const tags: CesiumNS.LabelCollection = root.add(new Cesium.LabelCollection());
    for (const f of list) {
      const pos = Cesium.Cartesian3.fromDegrees(f.lon, f.lat, f.altM ?? 80);
      const id = { t: { kind: "point", id: `flight:${f.hex}`, name: `Борт ${f.callsign}`, lat: f.lat, lon: f.lon } satisfies Territory };
      const image = this.canvas(26, 26, (c) => {
        c.translate(13, 13);
        c.fillStyle = "#fff4e2";
        c.strokeStyle = "rgba(6,28,38,0.9)";
        c.beginPath();
        for (const [i, p] of [[0, -11], [2, -4], [11, 3], [11, 5], [2, 3], [1.5, 8], [4, 10], [4, 11.5], [0, 10.5], [-4, 11.5], [-4, 10], [-1.5, 8], [-2, 3], [-11, 5], [-11, 3], [-2, -4]].entries())
          if (i) c.lineTo(p[0], p[1]);
          else c.moveTo(p[0], p[1]);
        c.closePath();
        c.fill();
        c.stroke();
      });
      icons.add({ id, position: pos, image, scale: 0.55, rotation: -Cesium.Math.toRadians(f.track ?? 0), alignedAxis: Cesium.Cartesian3.UNIT_Z });
      tags.add({ id, position: pos, text: f.callsign, font: `500 11px ${FONT}`, fillColor: Cesium.Color.fromCssColorString("#fff4e2"), outlineColor: Cesium.Color.fromCssColorString("rgba(6,28,38,0.9)"), outlineWidth: 3, style: Cesium.LabelStyle.FILL_AND_OUTLINE, pixelOffset: new Cesium.Cartesian2(14, 4), distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, 400000) });
    }
    if (this.live.flights) scene.primitives.remove(this.live.flights);
    root.show = this.layers.get("flights") ?? false;
    this.live.flights = scene.primitives.add(root);
  }

  /** Точки открытий на местности: цвет отличает подтверждённое от гипотезы. */
  setDiscoveries(list: DiscoveryPoint[]) {
    const { Cesium } = this;
    const { scene } = this.viewer;
    if (this.disc) scene.primitives.remove(this.disc);
    const root = new Cesium.PointPrimitiveCollection();
    for (const p of list) {
      const h = scene.globe.getHeight(Cesium.Cartographic.fromDegrees(p.lon, p.lat));
      const confirmed = p.confidence === "confirmed";
      root.add({
        id: { t: { kind: "feature", id: `disc:${p.id}`, name: p.title.ru, lat: p.lat, lon: p.lon } satisfies Territory },
        position: Cesium.Cartesian3.fromDegrees(p.lon, p.lat, (h ?? 0) + 25),
        pixelSize: confirmed ? 9 : 8,
        color: Cesium.Color.fromCssColorString(confirmed ? "#e58a52" : "#a7efe2"),
        outlineColor: Cesium.Color.fromCssColorString(confirmed ? "#fff4e2" : "#0b3f55"),
        outlineWidth: 2,
        disableDepthTestDistance: Number.POSITIVE_INFINITY,
      });
    }
    root.show = this.layers.get("discoveries") ?? true;
    this.disc = scene.primitives.add(root);
    this.discPoints = list;
  }

  /** Пересчитать высоты точек после загрузки рельефа. */
  researchLayer(on: boolean) {
    if (this.disc) this.disc.show = on;
  }

  // ---------- результат сценария на местности ----------

  /** Полупрозрачная картинка расчёта поверх рельефа. Это сетка сценарной оценки, а не наблюдение. */
  setSimOverlay(o: { bbox: [number, number, number, number]; image: string } | null, fly = false) {
    const { Cesium } = this;
    if (this.simOverlay) {
      this.viewer.imageryLayers.remove(this.simOverlay, true);
      this.simOverlay = null;
    }
    if (!o) return;
    const [w, s, e, n] = o.bbox;
    const provider = new Cesium.SingleTileImageryProvider({ url: o.image, rectangle: Cesium.Rectangle.fromDegrees(w, s, e, n), tileWidth: 256, tileHeight: 256 });
    const layer = this.viewer.imageryLayers.addImageryProvider(provider);
    layer.alpha = 0.88;
    this.simOverlay = layer;
    if (fly) this.viewer.camera.flyTo({ destination: Cesium.Rectangle.fromDegrees(w - (e - w) * 0.25, s - (n - s) * 0.25, e + (e - w) * 0.25, n + (n - s) * 0.25), duration: this.calm ? 0 : 1.6 });
  }

  // ---------- голос в самом мире ----------

  /** Круги на воде и рельефе вокруг места, о котором идёт речь. Их сила идёт от настоящей громкости голоса. */
  setVoice(mode: VoiceMode, at: Territory, read: () => { out: number; mic: number }) {
    const v = this.voice;
    v.mode = mode;
    v.read = read;
    if (mode === "none") return;
    const spot: Record<string, [number, number, number]> = { archipelago: [32.74, -16.95, 74000], madeira: [32.75, -16.97, 56000], "porto-santo": [33.07, -16.34, 17000], desertas: [32.5, -16.5, 22000], selvagens: [30.14, -15.87, 8000] };
    const [lat, lon, radius] = spot[at.id] ?? [at.lat, at.lon, { municipality: 15000, parish: 9000, feature: 5200, point: 5200, island: 40000, archipelago: 74000 }[at.kind]];
    const key = `${lat},${lon},${radius}`;
    if (key === v.key) return;
    v.key = key;
    void this.buildVoice(lat, lon, radius, key);
  }

  private async buildVoice(lat: number, lon: number, radius: number, key: string) {
    const { Cesium } = this;
    const v = this.voice;
    await Cesium.GroundPrimitive.initializeTerrainHeights();
    if (this.dead || v.key !== key || !Cesium.GroundPrimitive.supportsMaterials(this.viewer.scene)) return;
    if (v.prim) this.viewer.scene.groundPrimitives.remove(v.prim);
    v.mat = new Cesium.Material({
      translucent: true,
      fabric: {
        uniforms: { color: Cesium.Color.WHITE.clone(), t: 0, gain: 0, dir: 1, sweep: 0 },
        source: `czm_material czm_getMaterial(czm_materialInput m){
          czm_material r=czm_getDefaultMaterial(m);
          vec2 p=(m.st-0.5)*2.0; float d=length(p);
          float ph=fract(d*5.0-dir*t);
          float ring=smoothstep(0.0,0.05,ph)*(1.0-smoothstep(0.05,0.34,ph));
          float a=atan(p.y,p.x)/6.2831853+0.5;
          float beam=pow(fract(a+t*0.35),7.0);
          float v=mix(ring,max(beam*0.8,ring*0.22),sweep);
          float fade=(1.0-smoothstep(0.55,1.0,d))*smoothstep(0.04,0.26,d);
          r.diffuse=color.rgb; r.emission=color.rgb*0.55; r.alpha=v*fade*gain; return r; }`,
      },
    });
    v.prim = this.viewer.scene.groundPrimitives.add(
      new Cesium.GroundPrimitive({
        geometryInstances: new Cesium.GeometryInstance({ geometry: new Cesium.EllipseGeometry({ center: Cesium.Cartesian3.fromDegrees(lon, lat), semiMajorAxis: radius, semiMinorAxis: radius, vertexFormat: Cesium.EllipsoidSurfaceAppearance.VERTEX_FORMAT }) }),
        appearance: new Cesium.EllipsoidSurfaceAppearance({ material: v.mat }),
        classificationType: Cesium.ClassificationType.TERRAIN,
        allowPicking: false,
      }),
    );
  }

  private voiceFrame(dt: number) {
    const v = this.voice;
    if (!v.prim || !v.mat) return;
    const { out, mic } = v.mode === "none" ? { out: 0, mic: 0 } : v.read();
    const goal = { none: 0, rest: 0.07, hear: 0.1 + mic * 0.8, scan: 0.5, speak: 0.1 + out * 0.9 }[v.mode];
    v.gain += (goal - v.gain) * Math.min(1, dt * (goal > v.gain ? 14 : 5));
    v.prim.show = v.gain > 0.01;
    if (!v.prim.show) return;
    if (!this.calm) v.t += dt * { none: 0.2, rest: 0.12, hear: 0.7, scan: 0.7, speak: 0.55 + out * 0.5 }[v.mode];
    const u = v.mat.uniforms as { color: CesiumNS.Color; t: number; gain: number; dir: number; sweep: number };
    u.color = v.mode === "speak" ? this.tone.ember : this.tone.foam;
    u.t = v.t;
    u.gain = v.gain;
    u.dir = v.mode === "hear" ? -1 : 1;
    u.sweep = v.mode === "scan" ? 1 : 0;
  }

  // ---------- выбор ----------

  private click(pos: CesiumNS.Cartesian2) {
    const { Cesium } = this;
    const { scene, camera } = this.viewer;
    const picked = scene.pick(pos, 9, 9) as { id?: { t?: Territory } } | undefined;
    const ray = camera.getPickRay(pos);
    const hit = ray && scene.globe.pick(ray, scene);
    const t = picked?.id?.t ?? null;
    if (hit) {
      const c = Cesium.Cartographic.fromCartesian(hit);
      this.cb.onPick({ lat: Cesium.Math.toDegrees(c.latitude), lon: Cesium.Math.toDegrees(c.longitude) }, t);
    } else if (t) this.cb.onPick({ lat: t.lat, lon: t.lon }, t);
  }

  /** Метка выбранного места и бегущие линии к объектам, по которым собраны данные. */
  mark(t: Territory, info: Inspection | null) {
    const { Cesium } = this;
    const { scene } = this.viewer;
    if (this.selection) scene.primitives.remove(this.selection);
    this.selection = null;
    if (t.kind === "archipelago" || t.kind === "island") return;
    const root = new Cesium.PrimitiveCollection();
    const ground = (lat: number, lon: number) => Math.max(0, scene.globe.getHeight(Cesium.Cartographic.fromDegrees(lon, lat)) ?? info?.elevation ?? 0);
    const h = ground(t.lat, t.lon);
    const base = Cesium.Cartesian3.fromDegrees(t.lon, t.lat, h);
    const top = Cesium.Cartesian3.fromDegrees(t.lon, t.lat, h + 420);
    const line = (positions: CesiumNS.Cartesian3[], width: number, css: string, flow: boolean) =>
      root.add(
        new Cesium.Primitive({
          geometryInstances: new Cesium.GeometryInstance({ geometry: new Cesium.PolylineGeometry({ positions, width, vertexFormat: Cesium.PolylineMaterialAppearance.VERTEX_FORMAT, arcType: Cesium.ArcType.NONE }) }),
          appearance: new Cesium.PolylineMaterialAppearance({
            material: new Cesium.Material({
              fabric: {
                uniforms: { color: Cesium.Color.fromCssColorString(css), speed: flow && !this.calm ? 0.006 : 0 },
                source: `czm_material czm_getMaterial(czm_materialInput m){czm_material r=czm_getDefaultMaterial(m);float t=fract(m.st.s*3.0-czm_frameNumber*speed);float a=${flow ? "0.28+0.72*smoothstep(0.72,1.0,t)" : "1.0"};r.diffuse=color.rgb;r.emission=color.rgb*0.35;r.alpha=color.a*a;return r;}`,
              },
              translucent: true,
            }),
          }),
          asynchronous: false,
        }),
      );
    line([base, top], 2.5, "#e58a52", false);
    const pts: CesiumNS.PointPrimitiveCollection = root.add(new Cesium.PointPrimitiveCollection());
    pts.add({ position: top, pixelSize: 11, color: Cesium.Color.fromCssColorString("#e58a52"), outlineColor: Cesium.Color.fromCssColorString("#fff4e2"), outlineWidth: 2.5, disableDepthTestDistance: Number.POSITIVE_INFINITY });
    for (const n of Object.values(info?.nearest ?? {})) {
      if (!n || n.distanceM < 60 || n.distanceM > 9000) continue;
      const h2 = ground(n.lat, n.lon) + 25;
      const lift = Math.min(700, n.distanceM * 0.09) + 40;
      const arc = Array.from({ length: 33 }, (_, i) => {
        const u = i / 32;
        return Cesium.Cartesian3.fromDegrees(t.lon + (n.lon - t.lon) * u, t.lat + (n.lat - t.lat) * u, (h + 420) * (1 - u) + h2 * u + Math.sin(Math.PI * u) * lift);
      });
      line(arc, 2, "#a7efe2", true);
      pts.add({ position: arc[32], pixelSize: 5, color: Cesium.Color.fromCssColorString("#a7efe2") });
    }
    this.selection = scene.primitives.add(root);
  }

  async setOutline(lines: [number, number][][] | null) {
    const { Cesium } = this;
    if (this.outline) this.viewer.scene.groundPrimitives.remove(this.outline);
    this.outline = null;
    if (!lines?.length) return;
    await Cesium.GroundPolylinePrimitive.initializeTerrainHeights();
    if (this.dead) return;
    if (this.outline) this.viewer.scene.groundPrimitives.remove(this.outline);
    this.outline = this.viewer.scene.groundPrimitives.add(
      new Cesium.GroundPolylinePrimitive({
        geometryInstances: lines.filter((l) => l.length > 1).map((l) => new Cesium.GeometryInstance({ geometry: new Cesium.GroundPolylineGeometry({ positions: Cesium.Cartesian3.fromDegreesArray(l.flat()), width: 5 }) })),
        appearance: new Cesium.PolylineMaterialAppearance({ material: Cesium.Material.fromType("PolylineGlow", { color: Cesium.Color.fromCssColorString("#f0a068"), glowPower: 0.28 }) }),
        allowPicking: false,
      }),
    );
  }
}

export type { DiscoveryPoint as SceneDiscoveryPoint };
