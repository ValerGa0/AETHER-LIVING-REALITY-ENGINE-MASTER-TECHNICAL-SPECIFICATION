"use client";

import { ISLANDS, KIND_LABEL, SUBKIND_LABEL } from "@/lib/geo/util";
import type { IslandId, NearItem } from "@/lib/types";
import type { BaseId, LayerId, LightId } from "../../scene/engine";
import BuildingNote from "../BuildingNote";
import { api, useTwin } from "../store";
import { Block, Btn, Choice, dist, num, Problem, toTerritory, type FeatureItem } from "../ui";

const LAYERS: { id: LayerId; label: string }[] = [
  { id: "labels", label: "Названия" },
  { id: "buildings", label: "Здания вблизи" },
  { id: "roads", label: "Дороги" },
  { id: "levadas", label: "Левады" },
  { id: "streams", label: "Ручьи" },
  { id: "admin", label: "Границы приходов" },
  { id: "protected", label: "Охраняемые зоны" },
  { id: "landcover", label: "Землепользование" },
  { id: "weather", label: "Метеостанции" },
  { id: "flights", label: "Самолёты" },
  { id: "quakes", label: "Землетрясения" },
];
const NEAR: [keyof NonNullable<ReturnType<typeof useTwin>["inspection"]>["nearest"], string][] = [
  ["settlement", "Населённое место"], ["peak", "Вершина"], ["road", "Дорога"], ["levada", "Левада"], ["stream", "Ручей"], ["viewpoint", "Смотровая точка"], ["coastline", "Берег"], ["station", "Метеостанция"],
];

export default function IslandPanel() {
  const t = useTwin();
  const { territory, inspection: p, select, setSection, sources } = t;
  const wide = territory.kind === "archipelago" || territory.kind === "island";
  // У вершины официальная отметка с карты точнее, чем сглаженная модель рельефа.
  const summit = p?.nearest.peak && p.nearest.peak.id === territory.id ? p.nearest.peak.elevation : null;
  const height = summit ?? p?.elevation ?? null;
  const ortho = sources?.find((s) => s.id === "irig-ortho");

  const down = (id: string) => sources?.find((s) => s.id === id)?.status === "disabled";

  const openAdmin = async (kind: "parish" | "municipality", name: string) => {
    try {
      const r = await api<{ items: FeatureItem[] }>(`/api/geo/features?kinds=${kind}&limit=10&q=${encodeURIComponent(name)}`);
      const hit = r.items.find((i) => i.name === name);
      if (hit) select(toTerritory(hit));
    } catch (e) {
      t.setNotice((e as Error).message);
    }
  };
  const go = (n: NearItem) => select({ kind: "feature", id: n.id, name: n.name ?? KIND_LABEL[n.kind] ?? "Объект", lat: n.lat, lon: n.lon });

  return (
    <div className="sheet-scroll min-h-0 flex-1 space-y-5 pb-6 pl-10 pr-5">
      <div>
        <p className="display text-[25px] text-copper">{territory.name}</p>
        {wide && (
          <p className="mt-1.5 text-[15px] leading-relaxed">
            {territory.kind === "archipelago" ? "Нажмите на любое место в сцене, чтобы узнать о нём всё, что известно двойнику. Или начните с острова:" : "Нажмите на склон, посёлок или дорогу, чтобы изучить место."}
          </p>
        )}
        <div className="mt-2 flex flex-wrap gap-x-4">
          {(Object.keys(ISLANDS) as IslandId[]).map((id) => (
            <button key={id} onClick={() => select({ kind: "island", id, ...ISLANDS[id] })} className={`min-h-9 border-b-2 text-[15px] ${territory.id === id || (p?.island === id && !wide) ? "border-copper font-semibold" : "border-transparent text-ash hover:text-basalt"}`}>
              {ISLANDS[id].name}
            </button>
          ))}
        </div>
      </div>

      {t.inspecting && <div className="dataline" aria-label="Собираем сведения о месте" />}
      {t.inspectError && <Problem retry={t.retryInspect}>{t.inspectError}</Problem>}

      {p && (
        <div>
          {(territory.kind === "municipality" || territory.kind === "parish") && <p className="text-[14px] text-ash">Сведения о центральной точке. Данные по всей территории находятся в анализе.</p>}
          <div className="flex items-end gap-6">
            <p className="whitespace-nowrap">
              <span className="display num text-[48px]">{height == null ? "?" : num(Math.abs(height))}</span>
              <span className="ml-1.5 text-[15px]">{p.elevation != null && !p.onLand ? "м глубины" : "м над морем"}</span>
            </p>
            {p.onLand && p.slopeDeg != null && (
              <p className="pb-2 text-[15px]">
                уклон {num(p.slopeDeg)}°{p.aspect && `, склон на ${p.aspect}`}
              </p>
            )}
          </div>
          {summit != null && p.elevation != null && <p className="text-[13px] text-ash">Высота с карты OpenStreetMap. Модель рельефа даёт {num(p.elevation)} м.</p>}
          {p.elevationError && <Problem>Рельеф недоступен: {p.elevationError}</Problem>}
          <dl className="mt-3 space-y-1.5 text-[15px]">
            {p.parish && (
              <div className="flex gap-2">
                <dt className="w-32 shrink-0 text-ash">Приход</dt>
                <dd>
                  <button className="text-left font-medium underline decoration-copper/50 underline-offset-4" onClick={() => openAdmin("parish", p.parish!)}>{p.parish}</button>
                </dd>
              </div>
            )}
            {p.municipality && (
              <div className="flex gap-2">
                <dt className="w-32 shrink-0 text-ash">Муниципалитет</dt>
                <dd>
                  <button className="text-left font-medium underline decoration-copper/50 underline-offset-4" onClick={() => openAdmin("municipality", p.municipality!)}>{p.municipality}</button>
                </dd>
              </div>
            )}
            {(p.landCover || p.landCoverError) && (
              <div className="flex gap-2">
                <dt className="w-32 shrink-0 text-ash">Земля, 2018</dt>
                <dd lang={p.landCover ? "pt" : undefined}>{p.landCover?.label ?? `Нет ответа iRIG: ${p.landCoverError}`}</dd>
              </div>
            )}
            <div className="flex gap-2">
              <dt className="w-32 shrink-0 text-ash">Координаты</dt>
              <dd className="num">{p.lat.toFixed(5)}, {p.lon.toFixed(5)}</dd>
            </div>
          </dl>
          <div className="mt-4 flex flex-wrap gap-2">
            <Btn tone="fill" onClick={() => setSection("ai")}>Спросить об этом месте</Btn>
            <Btn onClick={() => setSection("live")}>Погода здесь</Btn>
            <Btn onClick={() => setSection("geo")}>Анализ</Btn>
          </div>
        </div>
      )}

      {p && Object.values(p.nearest).some(Boolean) && (
        <Block title="Ближайшее">
          <ul className="space-y-0.5">
            {NEAR.map(([k, label]) => {
              const n = p.nearest[k];
              if (!n) return null;
              return (
                <li key={k}>
                  <button onClick={() => go(n)} className="flex min-h-9 w-full items-baseline justify-between gap-3 text-left text-[15px] hover:text-copper">
                    <span className="min-w-0">
                      <span className="mr-2 text-ash">{label}</span>
                      <span className="font-medium">{n.name ?? (n.subkind && SUBKIND_LABEL[n.subkind]) ?? ""}</span>
                    </span>
                    <span className="num shrink-0 text-ash">{dist(n.distanceM)}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </Block>
      )}

      <Block title="Поверхность">
        <Choice<BaseId>
          label="Подложка"
          value={t.base}
          onChange={t.setBase}
          options={[
            { id: "esri", label: "Детальные снимки", off: down("esri") },
            { id: "sentinel", label: "Sentinel-2", off: down("sentinel") },
            { id: "relief", label: "Рельеф и дно океана", off: down("terrain") },
            { id: "viirs", label: "Вчера из космоса", off: down("viirs") },
            { id: "irig-ortho", label: "Ортофото iRIG", off: ortho?.status !== "ok" },
          ]}
        />
        {ortho && ortho.status !== "ok" && ortho.status !== "pending" && (
          <p className="mt-2 text-[13px] text-ash">Ортофотоплан iRIG {ortho.status === "disabled" ? "отключён вами" : "сейчас не отвечает"}. Он станет доступен, когда сервис восстановится.</p>
        )}
      </Block>

      <Block title="Слои">
        <div className="grid grid-cols-2 gap-x-4">
          {LAYERS.map((l) => (
            <label key={l.id} className="flex min-h-9 cursor-pointer items-center gap-2.5 text-[15px]">
              <input type="checkbox" checked={t.layers[l.id]} onChange={(e) => void t.setLayer(l.id, e.target.checked)} className="size-4 accent-[#9c4d26]" />
              {l.label}
            </label>
          ))}
        </div>
        <BuildingNote />
      </Block>

      <Block title="Свет и рельеф">
        <Choice<LightId> label="Освещение" value={t.light} onChange={t.setLight} options={[{ id: "now", label: "Солнце сейчас" }, { id: "morning", label: "Утро" }, { id: "day", label: "День" }, { id: "evening", label: "Вечер" }]} />
        <label className="mt-3 flex items-center gap-3 text-[15px]">
          <span className="shrink-0">Высота гор</span>
          <input type="range" min={1} max={3} step={0.25} value={t.relief} onChange={(e) => t.setRelief(+e.target.value)} className="min-w-0 flex-1 accent-[#9c4d26]" />
          <span className="num w-20 shrink-0 text-right text-ash">{t.relief === 1 ? "реальная" : `×${num(t.relief, 2)}`}</span>
        </label>
      </Block>
    </div>
  );
}
