"use client";

import { useState } from "react";
import { KIND_LABEL } from "@/lib/geo/util";
import type { AreaStats } from "@/lib/types";
import { api, useTwin } from "../store";
import { Block, Btn, dist, num, Problem, Series, toTerritory, useLoad, type FeatureItem } from "../ui";

const BAND = ["#c9bb8a", "#a3a56c", "#6d8454", "#4f6b45", "#8a7350", "#a9643f"];

export default function GeoPanel() {
  const t = useTwin();
  const { territory: a, pin, picking, setPicking, setSection, setNotice } = t;
  const key = `${a.kind}|${a.id}|${a.lat}|${a.lon}`;
  const stats = useLoad(`stats:${key}`, () => api<AreaStats>(`/api/geo/stats?${new URLSearchParams({ kind: a.kind, id: a.id, name: a.name, lat: String(a.lat), lon: String(a.lon) })}`));
  const prof = useLoad(pin ? `prof:${key}:${pin.lat}:${pin.lon}` : null, () => api<{ distanceM: number; points: { t: number; h: number }[] }>(`/api/geo/profile?lat=${a.lat}&lon=${a.lon}&lat2=${pin!.lat}&lon2=${pin!.lon}`));
  const [kind, setKind] = useState<string | null>(null);
  const island = a.kind === "island" ? `&island=${a.id}` : "";
  const list = useLoad(kind ? `list:${kind}:${island}` : null, () => api<{ items: FeatureItem[] }>(`/api/geo/features?kinds=${kind}&limit=400${island}`));
  const [report, setReport] = useState<{ busy: boolean; error: string | null }>({ busy: false, error: null });
  const s = stats.data;
  // Для точки, прихода и муниципалитета показываем только объекты поблизости.
  const reach = a.kind === "archipelago" || a.kind === "island" ? 9 : a.kind === "municipality" ? 0.09 : 0.045;
  const named = [...new Map((list.data?.items ?? []).filter((i) => i.name && Math.hypot(i.lat - a.lat, i.lon - a.lon) < reach).map((i) => [i.name, i])).values()].slice(0, 40);

  const makeReport = async () => {
    setReport({ busy: true, error: null });
    try {
      await api("/api/reports", { body: { territory: a } });
      setReport({ busy: false, error: null });
      setNotice("Отчёт сохранён в разделе History");
      setSection("history");
    } catch (e) {
      setReport({ busy: false, error: (e as Error).message });
    }
  };

  return (
    <div className="sheet-scroll min-h-0 flex-1 space-y-5 pb-6 pl-10 pr-5">
      <div>
        <p className="display text-[25px] text-copper">{a.name}</p>
        {s && <p className="mt-1 text-[15px] text-ash">Область расчёта: {s.scope}</p>}
        {stats.loading && <div className="dataline mt-3" aria-label="Считаем статистику" />}
        {stats.error && <div className="mt-3"><Problem retry={stats.reload}>{stats.error}</Problem></div>}
      </div>

      {s && (
        <>
          {s.relief ? (
            <div>
              <dl className="num flex flex-wrap items-end gap-x-7 gap-y-2">
                {s.areaKm2 != null && (
                  <div>
                    <dd className="display text-[38px]">{num(s.areaKm2, 1)}</dd>
                    <dt className="text-[14px] text-ash">км² площади</dt>
                  </div>
                )}
                <div>
                  <dd className="display text-[38px]">{num(s.relief.max)}</dd>
                  <dt className="text-[14px] text-ash">м, верхняя точка сетки</dt>
                </div>
                <div>
                  <dd className="display text-[26px]">{num(s.relief.mean)} м</dd>
                  <dt className="text-[14px] text-ash">средняя высота</dt>
                </div>
                <div>
                  <dd className="display text-[26px]">{num(s.relief.meanSlope)}°</dd>
                  <dt className="text-[14px] text-ash">средний уклон</dt>
                </div>
              </dl>
              <div className="mt-4">
                <p className="mb-1.5 text-[14px] text-ash">Сколько территории на какой высоте</p>
                <ul className="space-y-1">
                  {[...s.relief.bands].reverse().map((b) => (
                    <li key={b.from} className="num grid grid-cols-[104px_1fr_44px] items-center gap-2 text-[14px]">
                      <span>{b.from}–{b.to} м</span>
                      <span className="h-3.5" style={{ width: `${Math.max(1, b.share * 100)}%`, background: BAND[[0, 200, 400, 700, 1000, 1400].indexOf(b.from)] }} />
                      <span className="text-right">{num(b.share * 100)} %</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-2 text-[13px] text-ash">Рельеф: сетка около 2500 точек по EU-DEM. Модель сглаживает острые вершины.</p>
              </div>
            </div>
          ) : (
            s.reliefError && <Problem retry={stats.reload}>Статистика рельефа: {s.reliefError}</Problem>
          )}

          <Block title="Объекты карты">
            {s.counts.length ? (
              <ul className="grid grid-cols-2 gap-x-5">
                {s.counts.map((c) => (
                  <li key={c.kind}>
                    <button aria-expanded={kind === c.kind} onClick={() => setKind(kind === c.kind ? null : c.kind)} className={`num flex min-h-9 w-full items-baseline justify-between gap-2 text-left text-[15px] hover:text-copper ${kind === c.kind ? "font-semibold text-copper" : ""}`}>
                      <span>{KIND_LABEL[c.kind] ?? c.kind}</span>
                      <span className="shrink-0 text-ash">{c.lengthKm ? `${num(c.lengthKm)} км` : num(c.count)}</span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-[15px]">Внутри территории нет объектов, или геобаза отключена.</p>
            )}
            {kind && (
              <div className="mt-3 border-l-2 border-copper pl-3">
                {list.loading && <div className="dataline" />}
                {list.error && <Problem retry={list.reload}>{list.error}</Problem>}
                {list.data && !named.length && <p className="text-[15px]">Рядом нет объектов с названием.</p>}
                <ul className="flex flex-wrap gap-x-4 gap-y-1">
                  {named.map((i) => (
                    <li key={i.id}>
                      <button onClick={() => t.select(toTerritory(i))} className="min-h-8 text-left text-[15px] underline decoration-copper/40 underline-offset-4 hover:text-copper">
                        {i.name}
                        {i.kind === "peak" && i.elevation != null && <span className="num text-ash"> {num(i.elevation)} м</span>}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </Block>

          {s.peaks.length > 0 && (
            <Block title="Высшие вершины">
              <ol className="num">
                {s.peaks.map((p) => (
                  <li key={p.id}>
                    <button onClick={() => t.select({ kind: "feature", id: p.id, name: p.name, lat: p.lat, lon: p.lon })} className="grid min-h-9 w-full grid-cols-[1fr_120px_64px] items-center gap-3 text-left text-[15px] hover:text-copper">
                      <span>{p.name}</span>
                      <span className="h-1 bg-copper" style={{ width: `${(p.elevation / s.peaks[0].elevation) * 100}%` }} />
                      <span className="text-right">{num(p.elevation)} м</span>
                    </button>
                  </li>
                ))}
              </ol>
            </Block>
          )}
        </>
      )}

      <Block title="Профиль рельефа">
        <p className="mb-3 text-[15px]">
          {pin ? `От «${a.name}» до точки ${pin.lat.toFixed(4)}, ${pin.lon.toFixed(4)}` : "Разрез по прямой от выбранного места до второй точки."}
        </p>
        {prof.loading && <div className="dataline mb-3" />}
        {prof.error && <Problem retry={prof.reload}>{prof.error}</Problem>}
        {prof.data && <div className="mb-3"><Series points={prof.data.points.map((p) => ({ x: p.t, y: Math.max(0, p.h) }))} unit="м" floor={0} height={120} label={`По прямой ${dist(prof.data.distanceM)}. Перепад показан без соблюдения масштаба.`} /></div>}
        <Btn onClick={() => setPicking(true)} disabled={picking || !t.sceneReady}>{picking ? "Нажмите на сцену" : pin ? "Выбрать другую точку" : "Указать вторую точку"}</Btn>
      </Block>

      <Block title="Аналитический отчёт">
        <p className="mb-3 text-[15px]">ИИ соберёт сведения о территории, обстановку и изменения за неделю. Обычно готово за минуту.</p>
        {report.busy && <div className="dataline mb-3" />}
        {report.error && <div className="mb-3"><Problem>{report.error}</Problem></div>}
        <Btn tone="fill" onClick={makeReport} disabled={report.busy}>{report.busy ? "Готовим отчёт" : "Составить отчёт"}</Btn>
      </Block>
    </div>
  );
}
