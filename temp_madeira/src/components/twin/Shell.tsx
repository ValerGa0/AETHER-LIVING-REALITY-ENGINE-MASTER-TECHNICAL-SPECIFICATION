"use client";

import { CloudSun, Compass, Database, FlaskConical, History, Home, Map as MapIcon, MessageSquareText, Mic, Minus, Mountain, Plus, Search, Telescope, X, type LucideIcon } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ARCHIPELAGO, KIND_LABEL, SUBKIND_LABEL } from "@/lib/geo/util";
import { TwinScene, type CameraInfo } from "../scene/engine";
import { useVoice } from "../voice/VoiceProvider";
import { VoiceStage } from "../voice/VoiceStage";
import DiscoveryCard from "./DiscoveryCard";
import AiPanel from "./sections/Ai";
import DiscoveriesPanel from "./sections/Discoveries";
import SimPanel from "./sections/Sim";
import GeoPanel from "./sections/Geo";
import HistoryPanel from "./sections/History";
import IslandPanel from "./sections/Island";
import LivePanel from "./sections/Live";
import NetworkPanel from "./sections/Network";
import { api, SECTIONS, useTwin, type SectionId } from "./store";
import { Btn, dist, num, toTerritory, type FeatureItem } from "./ui";

const PANELS: Record<SectionId, () => React.ReactElement> = { island: IslandPanel, live: LivePanel, geo: GeoPanel, discoveries: DiscoveriesPanel, sim: SimPanel, ai: AiPanel, network: NetworkPanel, history: HistoryPanel };
const WIDTH: Record<SectionId, number> = { island: 420, live: 450, geo: 460, discoveries: 500, sim: 520, ai: 480, network: 540, history: 520 };
const ICON: Record<SectionId, LucideIcon> = { island: Mountain, live: CloudSun, geo: MapIcon, discoveries: Telescope, sim: FlaskConical, ai: MessageSquareText, network: Database, history: History };
const SHORT: Record<SectionId, string> = { island: "Место", live: "Погода", geo: "Анализ", discoveries: "Открытия", sim: "Сценарии", ai: "Диалог", network: "Данные", history: "История" };

/** Поиск по географической базе. */
function SearchBox() {
  const { select, setSection, setOpen } = useTwin();
  const [q, setQ] = useState("");
  const [items, setItems] = useState<FeatureItem[] | null>(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    if (q.trim().length < 2) return;
    let alive = true;
    const t = setTimeout(() => {
      api<{ items: FeatureItem[] }>(`/api/geo/features?limit=8&kinds=place,peak,municipality,parish,airport,port,viewpoint,water,beach,levada,protected,lighthouse,hospital&q=${encodeURIComponent(q)}`)
        .then((r) => {
          if (!alive) return;
          setItems(r.items);
          setError(false);
        })
        .catch(() => {
          if (!alive) return;
          setItems([]);
          setError(true);
        });
    }, 220);
    return () => {
      alive = false;
      clearTimeout(t);
    };
  }, [q]);
  const pick = (f: FeatureItem) => {
    select(toTerritory(f));
    setSection("island");
    setOpen(false);
    setQ("");
  };
  return (
    <form
      role="search"
      className="relative w-[220px] max-[899px]:w-[42vw]"
      onSubmit={(e) => {
        e.preventDefault();
        if (items?.[0]) pick(items[0]);
      }}
    >
      <Search size={15} className="pointer-events-none absolute left-0 top-3 text-stone/85" aria-hidden />
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        onKeyDown={(e) => e.key === "Escape" && setQ("")}
        placeholder="Найти место"
        aria-label="Поиск по географической базе"
        className="on-scene h-10 w-full border-b border-stone/40 bg-transparent pl-6 pr-7 text-[16px] text-stone placeholder:text-stone/80 focus:border-ember focus:outline-none"
      />
      {q && (
        <button type="button" onClick={() => setQ("")} aria-label="Очистить поиск" className="absolute right-0 top-2 p-1 text-stone/80">
          <X size={15} />
        </button>
      )}
      {items && q.trim().length >= 2 && (
        <ul className="sheet-scroll absolute right-0 top-11 z-30 max-h-80 w-[300px] max-w-[88vw] bg-stone/95 py-1">
          {!items.length && <li className="px-3 py-2 text-[14px] text-ash">{error ? "Поиск недоступен. Попробуйте позже." : "Ничего не найдено. Попробуйте название на португальском."}</li>}
          {items.map((f) => (
            <li key={f.id}>
              <button type="button" onClick={() => pick(f)} className="block w-full px-3 py-2 text-left hover:bg-basalt/8">
                <span className="block text-[15px] font-medium">{f.name}</span>
                <span className="block text-[13px] text-ash">
                  {(f.subkind && SUBKIND_LABEL[f.subkind]) ?? KIND_LABEL[f.kind]?.toLowerCase()}
                  {f.municipality && f.municipality !== f.name ? `, ${f.municipality}` : ""}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </form>
  );
}

/** Живые значения под названием: видны всегда, но тихо. */
function Ribbon() {
  const { live, setSection, territory } = useTwin();
  if (!live) return null;
  const obs = live["ipma-observations"].data ?? [];
  const ref = territory.kind === "archipelago" ? { lat: 32.648, lon: -16.888 } : territory;
  const near = obs
    .filter((s) => s.temperature != null)
    .map((s) => ({ s, d: Math.hypot(s.lat - ref.lat, s.lon - ref.lon) }))
    .sort((a, b) => a.d - b.d)[0]?.s;
  const sea = [...(live["openmeteo-marine"].data ?? [])].sort((a, b) => Math.hypot(a.lat - ref.lat, a.lon - ref.lon) - Math.hypot(b.lat - ref.lat, b.lon - ref.lon))[0];
  const warn = live["ipma-warnings"].data;
  return (
    <button onClick={() => setSection("live")} className="on-scene num mt-1.5 block max-w-[46vw] text-left text-[14px] leading-snug text-stone/95 min-[900px]:max-w-none">
      {near ? `${near.name}: ${num(near.temperature)} °C${near.windSpeed != null ? `, ветер ${num(near.windSpeed)} м/с` : ""}` : "Станции IPMA не отвечают"}
      {sea?.waveHeight != null && `, море ${num(sea.waveHeight, 1)} м`}
      <span className={`block ${warn?.length ? "font-semibold text-[#ffc48a]" : "text-stone/80"}`}>{warn ? (warn.length ? `Предупреждений: ${warn.length}` : "Предупреждений нет") : "Предупреждения недоступны"}</span>
    </button>
  );
}

/** Первый кадр: остров уже виден, и с ним можно сразу заговорить. */
function Intro({ close }: { close: () => void }) {
  const { session, view } = useVoice();
  const talk = () => {
    close();
    void session.start();
  };
  return (
    <div className="pointer-events-none absolute inset-0 z-30 flex flex-col items-center justify-end bg-[linear-gradient(0deg,rgb(4_26_37/0.94),rgb(4_26_37/0.62)_34%,transparent_68%)] pb-[7vh] text-center text-stone">
      <div className="panel-in pointer-events-auto max-w-[640px] px-6">
        <h1 className="on-scene serif text-[clamp(60px,10vw,132px)] leading-[0.9] text-white">Madeira</h1>
        <p className="on-scene mx-auto mt-4 max-w-[520px] text-[18px] leading-relaxed">Спросите остров вслух, что на нём сейчас происходит. Он проверит станции, море и карту и ответит голосом.</p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-x-7 gap-y-3">
          <button onClick={talk} className="inline-flex min-h-13 items-center gap-2.5 rounded-full bg-ember px-7 text-[18px] font-semibold text-abyss hover:bg-white">
            <Mic size={20} aria-hidden />
            Поговорить
          </button>
          <button onClick={close} className="on-scene min-h-13 text-[17px] underline decoration-stone/50 underline-offset-[6px] hover:decoration-ember">
            Осмотреться молча
          </button>
        </div>
        <p className="mx-auto mt-5 max-w-[540px] text-[13px] leading-snug text-stone/75">
          {view.engine?.phase === "downloading" ? `Голос загружается на сервер впервые: ${Math.round(view.engine.progress * 100)} %. ` : ""}
          Понадобится микрофон. Речь распознаёт наш сервер, звук не сохраняется. Текст вопроса уходит языковой модели Pollinations.
        </p>
      </div>
    </div>
  );
}

/** Карточка места рядом со сценой, пока панель закрыта. */
function PlaceCard() {
  const { territory: a, inspection: p, inspecting, section, open, setSection, select } = useTwin();
  const { session, view } = useVoice();
  if (open || section !== "island" || a.kind === "archipelago" || a.kind === "island") return null;
  const peak = p?.nearest.peak;
  const summit = peak && peak.id === a.id ? peak.elevation : null;
  const h = summit ?? p?.elevation ?? null;
  const shore = h != null && Math.abs(h) < 1;
  return (
    <section aria-label="Выбранное место" className={`panel-in absolute bottom-[58px] left-6 z-20 w-[330px] max-w-[calc(100vw-48px)] max-[899px]:inset-x-3 max-[899px]:bottom-[232px] max-[899px]:w-auto ${view.active ? "max-[899px]:hidden" : ""}`}>
      <div className="sheet px-6 pb-5 pt-5 text-basalt">
        <div className="flex items-start justify-between gap-3">
          <h2 className="serif pl-3 text-[28px] leading-[1.05]">{a.name}</h2>
          <button onClick={() => select(ARCHIPELAGO)} aria-label="Снять выбор" className="-mr-3 -mt-2 grid size-10 shrink-0 place-items-center hover:bg-basalt/8">
            <X size={17} />
          </button>
        </div>
        <p className="mt-2 text-[15px]">
          {h == null ? (inspecting ? "Узнаём высоту и границы" : "Рельеф недоступен") : shore ? "У самой кромки воды" : p?.onLand ? `${num(h)} м над морем` : `Океан, глубина около ${num(-h)} м`}
          {p?.parish && `, приход ${p.parish}`}
        </p>
        {peak && !summit && (
          <p className="mt-1 text-[15px] text-ash">
            Ближайшая вершина {peak.name}, {dist(peak.distanceM)}
          </p>
        )}
        <div className="mt-4 flex flex-wrap gap-2">
          <Btn tone="fill" onClick={() => session.start({ text: { ru: "Расскажи об этом месте.", pt: "Conta-me sobre este lugar.", en: "Tell me about this place." }[view.lang], lang: view.lang })}>
            <Mic size={16} aria-hidden />
            Расскажи
          </Btn>
          <Btn onClick={() => setSection("island")}>Подробнее</Btn>
          <Btn onClick={() => setSection("live")}>Погода</Btn>
        </div>
      </div>
    </section>
  );
}

export default function Shell() {
  const t = useTwin();
  const voice = useVoice();
  const host = useRef<HTMLDivElement>(null);
  const credits = useRef<HTMLDivElement>(null);
  const [cam, setCam] = useState<CameraInfo | null>(null);
  const [fatal, setFatal] = useState<string | null>(null);
  const [intro, setIntro] = useState(true);
  const handler = useRef(t);
  useEffect(() => {
    handler.current = t;
  });

  const { attach, detach } = t;
  useEffect(() => {
    let scene: TwinScene | null = null;
    let gone = false;
    TwinScene.create(host.current!, credits.current!, {
      onCamera: setCam,
      onProblem: (m) => handler.current.setNotice(m),
      onPick: (p, feature) => {
        const s = handler.current;
        setIntro(false);
        if (s.picking) {
          s.setPin({ ...p, name: feature?.name ?? "выбранная точка" });
          s.setPicking(false);
          s.setOpen(true);
          return;
        }
        s.select(feature ?? { kind: "point", id: `point:${p.lat.toFixed(5)},${p.lon.toFixed(5)}`, name: `Точка ${p.lat.toFixed(4)}, ${p.lon.toFixed(4)}`, ...p }, { fly: false });
        // Открытие на карте показывает карточку у сцены, поэтому панель уступает ей место.
        if (feature?.id.startsWith("disc:")) s.setOpen(false);
        if (s.section === "network" || s.section === "history" || !s.open) {
          s.setSection("island");
          s.setOpen(false);
        }
      },
    })
      .then((s) => {
        if (gone) return s.destroy();
        scene = s;
        attach(s);
        if (process.env.NODE_ENV !== "production") (window as unknown as { __scene: TwinScene }).__scene = s;
      })
      .catch((e: Error) => setFatal(e.message));
    return () => {
      gone = true;
      detach();
      scene?.destroy();
    };
  }, [attach, detach]);

  useEffect(() => {
    if (!t.notice) return;
    const id = setTimeout(() => t.setNotice(null), 7000);
    return () => clearTimeout(id);
  }, [t]);

  const Panel = PANELS[t.section];
  const active = SECTIONS.find((s) => s.id === t.section)!;
  const talking = voice.view.active;
  const showIntro = intro && t.sceneReady && !t.open;

  return (
    <main className="fixed inset-0 overflow-hidden bg-abyss" style={{ "--drawer": t.open ? `${WIDTH[t.section] + 20}px` : "0px" } as CSSProperties}>
      <div ref={host} className="absolute inset-0" aria-label="Трёхмерная сцена архипелага Мадейра" />
      <div className="vignette" />
      <div className={`pointer-events-none absolute inset-x-0 bottom-0 h-[62vh] bg-[linear-gradient(0deg,rgb(4_26_37/0.88),rgb(4_26_37/0.5)_45%,transparent)] transition-opacity duration-700 ${talking ? "opacity-100" : "opacity-45"}`} />

      {!t.sceneReady && (
        <div className="absolute inset-0 grid place-items-center bg-abyss px-6 text-center text-stone">
          {fatal ? (
            <div className="max-w-md pb-40">
              <p className="serif text-[34px]">3D-сцена не запустилась</p>
              <p className="mt-3 text-[16px] text-stone/85">Нужен браузер с поддержкой WebGL 2. Голос и остальные разделы работают и без сцены. Причина: {fatal}</p>
            </div>
          ) : (
            <div className="w-64">
              <p className="serif text-[30px]">Поднимаем острова</p>
              <div className="dataline mt-4" />
            </div>
          )}
        </div>
      )}

      <header className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start justify-between gap-4 p-6 max-[899px]:p-4">
        <div className={`min-w-0 transition-opacity duration-500 ${showIntro ? "opacity-0" : "pointer-events-auto"}`}>
          <button onClick={() => t.select(ARCHIPELAGO)} aria-label="Показать весь архипелаг" className="on-scene serif block text-left text-[36px] leading-none text-white max-[899px]:text-[28px]">
            Madeira
          </button>
          <Ribbon />
        </div>
        <div className="pointer-events-auto shrink-0">
          <SearchBox />
        </div>
      </header>

      <div className="absolute left-6 top-[38%] z-10 flex -translate-y-1/2 flex-col items-start gap-1.5 max-[899px]:hidden">
        {(
          [
            [Plus, "Приблизить", () => t.scene.current?.zoom(0.55)],
            [Minus, "Отдалить", () => t.scene.current?.zoom(1.8)],
            [Home, "Весь архипелаг", () => t.select(ARCHIPELAGO)],
          ] as const
        ).map(([Icon, label, fn]) => (
          <button key={label} onClick={fn} aria-label={label} title={label} className="grid size-10 place-items-center rounded-full border border-stone/20 bg-abyss/45 text-stone backdrop-blur-sm hover:bg-abyss/75">
            <Icon size={17} />
          </button>
        ))}
        <button onClick={() => t.scene.current?.north()} aria-label="Повернуть на север" title="Повернуть на север" className="grid size-10 place-items-center rounded-full border border-stone/20 bg-abyss/45 text-stone backdrop-blur-sm hover:bg-abyss/75">
          <Compass size={17} style={{ transform: `rotate(${-(cam?.heading ?? 0) - 45}deg)` }} />
        </button>
        {cam && <span className="on-scene num mt-1 text-[13px] text-stone/90">{cam.height > 10000 ? `${num(cam.height / 1000)} км` : `${num(cam.height)} м`}</span>}
      </div>

      {showIntro ? <Intro close={() => setIntro(false)} /> : t.territory.id.startsWith("disc:") ? <DiscoveryCard /> : <PlaceCard />}

      {(t.notice || t.picking) && (
        <div role="status" className="absolute left-1/2 top-24 z-30 flex max-w-[90vw] -translate-x-1/2 items-center gap-3 bg-abyss/92 px-4 py-2 text-[15px] text-stone">
          {t.picking ? "Нажмите на вторую точку в сцене" : t.notice}
          <button onClick={() => (t.picking ? t.setPicking(false) : t.setNotice(null))} aria-label="Закрыть" className="p-1">
            <X size={15} />
          </button>
        </div>
      )}

      {/* Голос и разделы: всё управление внизу, по центру свободной части мира. */}
      <div className={`pointer-events-none absolute bottom-4 left-[calc((100vw-var(--drawer))/2)] z-20 flex -translate-x-1/2 flex-col items-center gap-3 transition-[left] duration-500 max-[899px]:bottom-[34px] max-[899px]:left-1/2 ${showIntro ? "invisible" : ""}`}>
        <div className={t.open && !talking ? "max-[899px]:hidden" : ""}>
          <VoiceStage compact={t.open && talking} />
        </div>
        <nav aria-label="Разделы" className="pointer-events-auto">
          <ul className="flex items-center gap-0.5 rounded-full border border-stone/15 bg-abyss/72 p-1 backdrop-blur-md max-[899px]:rounded-[18px]">
            {SECTIONS.map((s) => {
              const on = s.id === t.section && t.open;
              const Icon = ICON[s.id];
              return (
                <li key={s.id}>
                  <button
                    onClick={() => (on ? t.setOpen(false) : t.setSection(s.id))}
                    aria-expanded={on}
                    title={s.title}
                    className={`flex min-h-10 items-center gap-2 rounded-full px-3.5 text-[15px] transition-colors max-[899px]:min-h-12 max-[899px]:min-w-[44px] max-[899px]:flex-col max-[899px]:justify-center max-[899px]:gap-0.5 max-[899px]:rounded-[14px] max-[899px]:px-0.5 max-[899px]:text-[11px] ${on ? "bg-stone text-abyss" : "text-stone/90 hover:bg-stone/12 hover:text-white"}`}
                  >
                    <Icon size={17} aria-hidden />
                    <span className={`whitespace-nowrap ${t.open ? "min-[900px]:max-[1500px]:sr-only" : ""}`}>{SHORT[s.id]}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      {t.open && (
        <aside
          aria-label={active.title}
          className={`panel-in absolute z-10 flex flex-col max-[899px]:inset-x-2 max-[899px]:top-[116px] min-[900px]:bottom-5 min-[900px]:right-5 min-[900px]:top-[84px] min-[900px]:w-[calc(var(--drawer)-20px)] ${talking ? "max-[899px]:bottom-[212px]" : "max-[899px]:bottom-[100px]"}`}
        >
          <div className="sheet flex min-h-0 flex-1 flex-col">
            <div className="flex items-start justify-between gap-3 pb-3 pl-10 pr-4 pt-4">
              <h2 className="serif min-w-0 text-[30px] leading-none">
                {active.title}
                <span className="mt-1.5 block font-sans text-[14px] font-normal tracking-normal text-ash">{active.hint}</span>
              </h2>
              <button onClick={() => t.setOpen(false)} aria-label="Закрыть панель" className="grid size-10 shrink-0 place-items-center hover:bg-basalt/8">
                <X size={18} />
              </button>
            </div>
            <Panel />
          </div>
        </aside>
      )}

      <div ref={credits} className={`credits absolute bottom-2 left-6 z-10 w-[calc((100vw-var(--drawer))/2-330px)] min-w-[230px] max-[899px]:inset-x-3 max-[899px]:bottom-1 max-[899px]:w-auto max-[899px]:text-center ${showIntro ? "opacity-70" : ""}`} />
    </main>
  );
}
