"use client";

import { useEffect, useState, type ReactNode } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { islandOf, ISLANDS } from "@/lib/geo/util";
import type { Citation, LiveId, SourceView, Territory } from "@/lib/types";
import { useTwin } from "./store";

const nf = (d: number) => new Intl.NumberFormat("ru-RU", { maximumFractionDigits: d });
export const num = (v: number | null | undefined, d = 0) => (v == null ? "нет данных" : nf(d).format(v));
export const dist = (m: number) => (m < 1000 ? `${num(m)} м` : `${num(m / 1000, 1)} км`);

const TZ = "Atlantic/Madeira";
export const stamp = (iso: string) => new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: TZ }).format(new Date(iso));
export const hour = (iso: string) => new Intl.DateTimeFormat("ru-RU", { hour: "2-digit", minute: "2-digit", timeZone: TZ }).format(new Date(iso));
export const dayName = (date: string) => new Intl.DateTimeFormat("ru-RU", { weekday: "short", day: "numeric", timeZone: "UTC" }).format(new Date(`${date}T12:00:00Z`));

export function ago(iso: string) {
  const s = (Date.now() - +new Date(iso)) / 1000;
  if (s < 60) return "только что";
  if (s < 3600) return `${Math.round(s / 60)} мин назад`;
  if (s < 86400) return `${Math.round(s / 3600)} ч назад`;
  if (s < 86400 * 60) return `${Math.round(s / 86400)} дн. назад`;
  return new Intl.DateTimeFormat("ru-RU", { month: "short", year: "numeric" }).format(new Date(iso));
}

export const STATUS: Record<SourceView["status"], { label: string; color: string }> = {
  ok: { label: "Работает", color: "#3d7a52" },
  stale: { label: "Не отвечает, показана копия", color: "#b7791f" },
  error: { label: "Недоступен", color: "#b03a2a" },
  pending: { label: "Проверяем", color: "#6c7a7a" },
  disabled: { label: "Отключён вами", color: "#6c7a7a" },
};

export function Block({ title, children, aside }: { title: string; children: ReactNode; aside?: ReactNode }) {
  return (
    <section className="border-t border-basalt/15 pt-4">
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <h3 className="display text-[20px]">{title}</h3>
        {aside}
      </div>
      {children}
    </section>
  );
}

export function Btn({ children, onClick, tone = "line", disabled, type = "button", label }: { children: ReactNode; onClick?: () => void; tone?: "line" | "fill" | "text"; disabled?: boolean; type?: "button" | "submit"; label?: string }) {
  const c = {
    fill: "bg-copper text-stone px-4 hover:bg-basalt",
    line: "border border-basalt/35 px-3.5 hover:border-basalt hover:bg-basalt/5",
    text: "text-copper underline decoration-copper/40 underline-offset-4 hover:decoration-copper",
  }[tone];
  return (
    <button type={type} aria-label={label} onClick={onClick} disabled={disabled} className={`inline-flex min-h-10 items-center justify-center gap-2 text-left text-[15px] font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-45 ${c}`}>
      {children}
    </button>
  );
}

export function Choice<T extends string>({ value, options, onChange, label }: { value: T; options: { id: T; label: string; off?: boolean }[]; onChange: (v: T) => void; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-x-4 gap-y-1">
      {options.map((o) => (
        <button
          key={o.id}
          role="radio"
          aria-checked={value === o.id}
          disabled={o.off}
          onClick={() => onChange(o.id)}
          className={`min-h-9 border-b-2 text-[15px] transition-colors disabled:cursor-not-allowed disabled:line-through disabled:opacity-50 ${value === o.id ? "border-copper font-semibold" : "border-transparent text-ash hover:text-basalt"}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Problem({ children, retry }: { children: ReactNode; retry?: () => void }) {
  return (
    <div role="alert" className="border-l-4 border-[#b03a2a] bg-[#b03a2a]/10 px-3 py-2 text-[14px]">
      {children}
      {retry && (
        <button onClick={retry} className="ml-2 font-medium underline underline-offset-4">
          Повторить
        </button>
      )}
    </div>
  );
}

/** Подпись под каждым набором живых данных: источник, время, состояние. */
export function SourceNote({ id }: { id: LiveId }) {
  const { live, sources } = useTwin();
  const e = live?.[id];
  const s = sources?.find((x) => x.id === id);
  if (!e || !s) return null;
  const st = STATUS[e.status];
  return (
    <p className="mt-2.5 text-[13px] text-ash">
      <span className="mr-1.5 inline-block size-2 align-middle" style={{ background: st.color }} />
      {e.status !== "ok" && `${st.label}. `}
      <a href={s.url} target="_blank" rel="noreferrer" className="underline decoration-ash/40 underline-offset-2 hover:text-basalt">
        {s.name}
      </a>
      {e.dataTime ? `, данные от ${stamp(e.dataTime)}` : e.fetchedAt ? `, проверено ${ago(e.fetchedAt)}` : ""}
      {s.group === "model" && ". Это расчёт, а не измерение"}
      {e.error && e.status !== "ok" && `. ${e.error}`}
    </p>
  );
}

/** График одного ряда с подписанными пределами. */
export function Series({ points, unit, label, height = 84, floor }: { points: { x: number; y: number }[]; unit: string; label: string; height?: number; floor?: number }) {
  if (points.length < 2) return <p className="text-[14px] text-ash">Для графика пока мало наблюдений.</p>;
  const ys = points.map((p) => p.y);
  const lo = floor ?? Math.min(...ys);
  const hi = Math.max(...ys, lo + 1);
  const x0 = points[0].x;
  const x1 = points[points.length - 1].x;
  const X = (x: number) => ((x - x0) / (x1 - x0 || 1)) * 400;
  const Y = (y: number) => height - 4 - ((y - lo) / (hi - lo)) * (height - 10);
  const d = points.map((p, i) => `${i ? "L" : "M"}${X(p.x).toFixed(1)} ${Y(p.y).toFixed(1)}`).join("");
  return (
    <figure>
      <div className="flex gap-2">
        <svg viewBox={`0 0 400 ${height}`} preserveAspectRatio="none" className="min-w-0 flex-1" style={{ height }} role="img" aria-label={`${label}: от ${num(Math.min(...ys), 1)} до ${num(Math.max(...ys), 1)} ${unit}`}>
          <path d={`${d}L400 ${height}L0 ${height}Z`} fill="#0f6977" opacity="0.16" />
          <path d={d} fill="none" stroke="#0f6977" strokeWidth="2" vectorEffect="non-scaling-stroke" />
        </svg>
        <div className="num flex w-16 flex-col justify-between text-[13px] text-ash">
          <span>
            {num(hi, 1)} {unit}
          </span>
          <span>
            {num(lo, 1)} {unit}
          </span>
        </div>
      </div>
      <figcaption className="mt-1 text-[13px] text-ash">{label}</figcaption>
    </figure>
  );
}

export function Md({ text, citations = [] }: { text: string; citations?: Citation[] }) {
  // Номера [1] и [1, 2] превращаем в ссылки на источники.
  const linked = text.replace(/\[(\d+(?:\s*,\s*\d+)*)\](?!\()/g, (_, list: string) =>
    list
      .split(",")
      .map((s) => {
        const c = citations.find((x) => x.n === Number(s));
        return c ? `[${c.n}](${c.url} "${c.name}")` : `\\[${s.trim()}\\]`;
      })
      .join(" "),
  );
  return (
    <div className="prose-twin">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          a: ({ href, title, children }) => (
            <a href={href} title={title} target="_blank" rel="noreferrer" className={/^\d+$/.test(String(children)) ? "cite" : "underline underline-offset-2"}>
              {children}
            </a>
          ),
          img: () => null,
        }}
      >
        {linked}
      </ReactMarkdown>
    </div>
  );
}

export function useLoad<T>(key: string | null, fn: () => Promise<T>) {
  const [state, set] = useState<{ key: string | null; data: T | null; error: string | null }>({ key: null, data: null, error: null });
  const [turn, setTurn] = useState(0);
  useEffect(() => {
    if (!key) return;
    let alive = true;
    fn()
      .then((data) => alive && set({ key, data, error: null }))
      .catch((e: Error) => alive && set((s) => ({ key, data: s.key === key ? s.data : null, error: e.message })));
    return () => {
      alive = false;
    };
    // fn пересоздаётся на каждом рендере, ключ полностью описывает запрос.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, turn]);
  const fresh = state.key === key;
  return { data: fresh ? state.data : null, error: fresh ? state.error : null, loading: !!key && (!fresh || (!state.data && !state.error)), reload: () => setTurn((t) => t + 1) };
}

export interface FeatureItem {
  id: string;
  kind: string;
  subkind: string | null;
  name: string | null;
  island: string;
  municipality: string | null;
  parish: string | null;
  lat: number;
  lon: number;
  elevation: number | null;
  lengthM: number | null;
}
export function toTerritory(f: Pick<FeatureItem, "id" | "kind" | "name" | "lat" | "lon"> & { subkind?: string | null }): Territory {
  if (f.kind === "place" && f.subkind === "island") {
    const id = islandOf(f.lat, f.lon);
    return { kind: "island", id, ...ISLANDS[id] };
  }
  return { kind: f.kind === "parish" || f.kind === "municipality" ? f.kind : "feature", id: f.id, name: f.name ?? "Объект без названия", lat: f.lat, lon: f.lon };
}
