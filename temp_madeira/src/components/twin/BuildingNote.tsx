"use client";

import { useState } from "react";
import type { Coverage } from "@/lib/buildings";
import { api } from "./store";
import { useLoad } from "./ui";

/** Что известно о зданиях: источник, покрытие по районам и чем модель упрощена. */
export default function BuildingNote() {
  const [open, setOpen] = useState(false);
  const cov = useLoad(open ? "coverage" : null, () => api<Coverage>("/api/geo/buildings?coverage=1"));
  return (
    <div className="mt-2 text-[13px] leading-snug text-ash">
      <p>
        Здания: контуры и высоты из OpenStreetMap, стены — цвет из тега <span lang="pt">colour</span>, крыши — настоящий снимок Esri z19. Это упрощённые модели (LoD1): фасады, окна и балконы не восстанавливаются.
      </p>
      <button onClick={() => setOpen(!open)} aria-expanded={open} className="mt-1 min-h-8 text-[14px] font-medium text-copper underline decoration-copper/40 underline-offset-4">
        {open ? "Скрыть покрытие" : "Где есть покрытие и какие источники проверены"}
      </button>
      {open && (
        <div className="mt-1.5">
          {cov.loading && <div className="dataline" />}
          {cov.error && <p>Замер недоступен: {cov.error}</p>}
          {cov.data && (
            <>
              <p>
                Замер {new Date(cov.data.measuredAt).toLocaleDateString("ru-RU")}. Слой зданий источника есть только на уровне z14 (около 2 км на тайл); z15–z17 пусты. Всего в выборке {cov.data.totals.buildings} контуров, цвет указан у {cov.data.totals.coloured}.
              </p>
              <ul className="mt-1 space-y-0.5">
                {cov.data.towns.map((t) => (
                  <li key={t.name} className="flex justify-between gap-3">
                    <span>{t.name}</span>
                    <span className="num shrink-0">{t.buildings} {t.heights !== "нет" ? `· ${t.heights}` : ""}</span>
                  </li>
                ))}
              </ul>
              <ul className="mt-1.5 space-y-1">
                {cov.data.sources.map((s) => (
                  <li key={s.id}>
                    <a href={s.url} target="_blank" rel="noreferrer" className="underline underline-offset-2">{s.name}</a>
                    {" — "}
                    <span style={{ color: s.status === "ok" ? "#3d7a52" : s.status === "paid" ? "#b7791f" : "#9c4d26" }}>{s.status === "ok" ? "работает" : s.status === "paid" ? "платно, не подключено" : "недоступно"}</span>
                    {": "}{s.note}
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}
    </div>
  );
}
