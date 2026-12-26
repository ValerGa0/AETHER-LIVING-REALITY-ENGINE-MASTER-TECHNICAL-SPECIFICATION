export type IslandId = "madeira" | "porto-santo" | "desertas" | "selvagens";

export type TerritoryKind = "archipelago" | "island" | "municipality" | "parish" | "feature" | "point";

/** Территория, выбранная в сцене. Это общий контекст всех разделов. */
export interface Territory {
  kind: TerritoryKind;
  id: string;
  name: string;
  lat: number;
  lon: number;
}

export interface NearItem {
  id: string;
  name: string | null;
  kind: string;
  subkind: string | null;
  distanceM: number;
  lat: number;
  lon: number;
  elevation: number | null;
}

export interface Inspection {
  lat: number;
  lon: number;
  onLand: boolean;
  elevation: number | null;
  elevationError: string | null;
  slopeDeg: number | null;
  aspect: string | null;
  island: IslandId;
  municipality: string | null;
  parish: string | null;
  landCover: { label: string; code: string } | null;
  landCoverError: string | null;
  nearest: Partial<Record<"settlement" | "peak" | "road" | "stream" | "levada" | "coastline" | "viewpoint" | "station", NearItem>>;
}

export interface AreaStats {
  scope: string;
  areaKm2: number | null;
  relief: { min: number; mean: number; max: number; meanSlope: number; bands: { from: number; to: number; share: number }[] } | null;
  reliefError: string | null;
  counts: { kind: string; count: number; lengthKm: number | null }[];
  peaks: { id: string; name: string; elevation: number; lat: number; lon: number }[];
}

export interface SourceView {
  id: string;
  name: string;
  provider: string;
  group: "live" | "model" | "geo" | "imagery" | "ai";
  what: string;
  url: string;
  license: string;
  cadence: string;
  status: "ok" | "stale" | "error" | "pending" | "disabled";
  lastAttemptAt: string | null;
  lastSuccessAt: string | null;
  dataTime: string | null;
  latencyMs: number | null;
  records: number | null;
  lastError: string | null;
}

export interface StationReading {
  id: string;
  name: string;
  lat: number;
  lon: number;
  observedAt: string;
  temperature: number | null;
  humidity: number | null;
  pressure: number | null;
  windSpeed: number | null;
  windDir: string | null;
  rain: number | null;
  radiation: number | null;
}

export interface Warning {
  area: string;
  areaId: string;
  type: string;
  level: "yellow" | "orange" | "red";
  start: string;
  end: string;
  text: string;
}

export interface ForecastDay {
  place: string;
  date: string;
  tMin: number;
  tMax: number;
  rainProb: number;
  windDir: string;
  windClass: number;
  weather: string;
}

export interface SeaDay {
  place: string;
  lat: number;
  lon: number;
  date: string;
  waveMin: number;
  waveMax: number;
  periodMax: number;
  dir: string;
  sst: number;
}

export interface Quake {
  time: string;
  lat: number;
  lon: number;
  depthKm: number;
  magnitude: number | null;
  magType: string;
  region: string;
  felt: boolean;
}

export interface MarinePoint {
  place: string;
  lat: number;
  lon: number;
  time: string;
  waveHeight: number | null;
  waveDir: number | null;
  wavePeriod: number | null;
  sst: number | null;
  currentKmh: number | null;
  currentDir: number | null;
}

export interface AirPoint {
  place: string;
  lat: number;
  lon: number;
  time: string;
  aqi: number | null;
  pm10: number | null;
  pm25: number | null;
  dust: number | null;
  ozone: number | null;
}

export interface Flight {
  hex: string;
  callsign: string;
  type: string;
  lat: number;
  lon: number;
  altM: number | null;
  speedKmh: number | null;
  track: number | null;
  onGround: boolean;
}

export interface OsmChangeset {
  id: number;
  at: string;
  user: string;
  comment: string;
  changes: number;
  lat: number;
  lon: number;
}

export interface LivePayloads {
  "ipma-observations": StationReading[];
  "ipma-warnings": Warning[];
  "ipma-forecast": ForecastDay[];
  "ipma-sea": SeaDay[];
  "ipma-seismic": Quake[];
  "openmeteo-marine": MarinePoint[];
  "openmeteo-air": AirPoint[];
  "adsb-flights": Flight[];
  "osm-changesets": OsmChangeset[];
}
export type LiveId = keyof LivePayloads;

export interface LiveEntry<T> {
  data: T | null;
  status: SourceView["status"];
  dataTime: string | null;
  fetchedAt: string | null;
  error: string | null;
}
export type LiveBundle = { [K in LiveId]: LiveEntry<LivePayloads[K]> };

export interface Citation {
  n: number;
  sourceId: string;
  name: string;
  url: string;
  time: string | null;
}

export interface EvidenceBlock {
  title: string;
  cite: number[];
  lines: string[];
}

export interface AnswerMeta {
  engine: "llm" | "rules";
  provider: string | null;
  model: string | null;
  citations: Citation[];
  evidence: EvidenceBlock[];
  check: { total: number; verified: number; unverified: string[] } | null;
  note: string | null;
  /** Ответ дан вслух. */
  voice?: boolean;
  lang?: "ru" | "pt" | "en";
  /** Сколько первых предложений собрано из измерений кодом, без модели. */
  composed?: number;
  /** Предложения, которые показаны, но не произнесены: в них неподтверждённые числа. */
  unspoken?: number;
  interrupted?: boolean;
}

/** Находка двойника: сопоставление измерений, посчитанное кодом. */
export interface FindingView {
  id: string;
  title: Record<"ru" | "pt" | "en", string>;
  ask: Record<"ru" | "pt" | "en", string>;
  lat: number | null;
  lon: number | null;
}

export interface ChangeEvent {
  id: number;
  sourceId: string;
  kind: string;
  title: string;
  detail: string | null;
  entityId: string | null;
  lat: number | null;
  lon: number | null;
  url: string | null;
  occurredAt: string;
  detectedAt: string;
}
