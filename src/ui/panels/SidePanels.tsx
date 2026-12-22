// Processes (autonomous mechanics), registry of every object, and help.

import { useMemo, useState } from "react";
import { Play, Plus, RotateCcw, Sparkles, Square } from "lucide-react";
import { cn } from "../../utils/cn";
import { runtime, useAether } from "../../core/store";
import { actions } from "../../core/actions";
import { KIND_META, STATE_META } from "../../core/meta";
import type { Entity, EntityState, World } from "../../core/types";
import { OPERATIONS } from "../../engines/intelligence/operations";
import { liveProgress } from "../../engines/intelligence/scheduler";
import { Button, goTo, inputCls, Panel, StateBadge, useVisibleWorld } from "../common";
import { runDemoScenario } from "../demo";

export function ProgressBar({ process, world }: { process: Entity; world: World }) {
  useAether((s) => s.simTick);
  const live = useAether((s) => s.timeView.kind === "live");
  const spec = process.process!;
  const steps = OPERATIONS[spec.operation].steps.length;
  const value = process.state === "COMPLETED" ? 1 : live ? liveProgress(world, runtime, process.id) : spec.step / steps;
  return (
    <div className="h-1 overflow-hidden rounded-full bg-slate-700/50">
      <div className="h-full rounded-full transition-[width] duration-200" style={{ width: `${value * 100}%`, background: STATE_META[process.state].color }} />
    </div>
  );
}

const ORDER: EntityState[] = ["ACTIVE", "WAITING", "ERROR", "NOT_CONNECTED", "IDLE", "COMPLETED", "DEMO"];

export function ProcessPanel() {
  const world = useVisibleWorld();
  const selection = useAether((s) => s.selection);
  const processes = Object.values(world.entities)
    .filter((e) => e.kind === "process")
    .sort((a, b) => ORDER.indexOf(a.state) - ORDER.indexOf(b.state) || b.createdAt - a.createdAt);
  const agents = Object.values(world.entities).filter((e) => e.kind === "agent");
  const busyAgents = agents.filter((a) => a.agent!.processId).length;

  return (
    <Panel title="Автономные процессы" eyebrow="Intelligence Engine" onClose={() => useAether.getState().setPanel(null)} className="h-full">
      <div className="mb-3 flex gap-1.5">
        <Button variant="primary" className="flex-1" onClick={() => useAether.getState().openCreate("process")}>
          <Plus size={13} /> Новая задача
        </Button>
        <Button className="flex-1 text-fuchsia-200" onClick={() => void runDemoScenario()}>
          <Sparkles size={13} /> Демо-сценарий
        </Button>
      </div>
      <p className="mb-3 text-[11px] text-slate-500">
        Агенты заняты: <b className="text-slate-300">{busyAgents}/{agents.length}</b>. Слоты и зависимости учитываются планировщиком.
      </p>
      <ul className="space-y-2">
        {processes.map((p) => {
          const spec = p.process!;
          const agent = spec.agentId ? world.entities[spec.agentId] : null;
          const output = spec.outputs.at(-1);
          const selected = selection?.id === p.id;
          return (
            <li key={p.id} className={cn("rounded-lg border p-2.5 transition-colors", selected ? "border-sky-300/50 bg-sky-300/10" : "border-slate-500/20 bg-slate-950/40 hover:border-slate-400/40")}>
              <button type="button" className="block w-full text-left" onClick={() => goTo(p.id)}>
                <div className="flex items-start justify-between gap-2">
                  <span className="text-[13px] font-semibold leading-tight text-slate-100">{p.name}</span>
                  <StateBadge state={p.state} />
                </div>
                <div className="mt-0.5 text-[11px] text-slate-500">
                  {OPERATIONS[spec.operation].label}
                  {agent && p.state === "ACTIVE" ? ` · исполняет ${agent.name}` : ""}
                </div>
              </button>
              <div className="mt-2">
                <ProgressBar process={p} world={world} />
              </div>
              {(spec.error && p.state === "ERROR") || (spec.waitReason && (p.state === "WAITING" || p.state === "NOT_CONNECTED")) ? (
                <p className={cn("mt-1.5 text-[11px] leading-snug", p.state === "ERROR" ? "text-rose-300" : "text-amber-200/80")}>
                  {p.state === "ERROR" ? spec.error : spec.waitReason}
                </p>
              ) : null}
              <div className="mt-2 flex flex-wrap gap-1.5">
                {p.state === "IDLE" && (
                  <Button variant="primary" onClick={() => actions.launch(p.id)}>
                    <Play size={12} /> Запустить
                  </Button>
                )}
                {spec.launched && p.state !== "COMPLETED" && p.state !== "ERROR" && (
                  <Button onClick={() => actions.stop(p.id)}>
                    <Square size={11} /> Остановить
                  </Button>
                )}
                {p.state === "ERROR" && (
                  <>
                    <Button onClick={() => actions.launch(p.id)}>
                      <RotateCcw size={12} /> Повторить
                    </Button>
                    {spec.faultInjection && <Button onClick={() => actions.retryWithoutFault(p.id)}>Без сбоя</Button>}
                  </>
                )}
                {p.state === "COMPLETED" && (
                  <Button onClick={() => actions.launch(p.id)}>
                    <RotateCcw size={12} /> Перезапуск
                  </Button>
                )}
                {output && world.entities[output] && (
                  <Button variant="ghost" className="text-emerald-300" onClick={() => goTo(output)}>
                    Результат →
                  </Button>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}

export function RegistryPanel() {
  const world = useVisibleWorld();
  const [query, setQuery] = useState("");
  const selection = useAether((s) => s.selection);
  const groups = useMemo(() => {
    const list = Object.values(world.entities);
    const q = query.trim().toLowerCase();
    const match = (e: Entity) => !q || `${e.name} ${e.id} ${KIND_META[e.kind].label} ${e.typeName ?? ""}`.toLowerCase().includes(q);
    return list
      .filter((e) => e.kind === "domain")
      .map((d) => ({ domain: d, items: list.filter((e) => e.domainId === d.id && match(e)).sort((a, b) => a.kind.localeCompare(b.kind)) }))
      .filter((g) => g.items.length || match(g.domain));
  }, [world, query]);
  return (
    <Panel
      title="Реестр объектов"
      eyebrow={`Neural Fabric · ${Object.keys(world.entities).length} объектов · ${Object.keys(world.links).length} связей`}
      onClose={() => useAether.getState().setPanel(null)}
      className="h-full"
    >
      <input className={cn(inputCls, "mb-3")} placeholder="Поиск по имени, ID, типу…" value={query} onChange={(e) => setQuery(e.target.value)} />
      {groups.map(({ domain, items }) => (
        <div key={domain.id} className="mb-3">
          <button type="button" onClick={() => goTo(domain.id)} className="mb-1 flex w-full items-center gap-2 text-left text-[11px] font-bold uppercase tracking-[0.14em]" style={{ color: domain.domain!.color }}>
            <span className="h-2 w-2 rotate-45" style={{ background: domain.domain!.color }} />
            {domain.name}
          </button>
          <ul className="border-l border-slate-600/30 pl-2">
            {items.map((e) => (
              <li key={e.id}>
                <button type="button" onClick={() => goTo(e.id)} className={cn("flex w-full items-center gap-2 rounded px-1.5 py-1 text-left text-xs", selection?.id === e.id ? "bg-sky-300/15 text-sky-100" : "text-slate-300 hover:bg-slate-400/10")}>
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: STATE_META[e.state].color }} />
                  <span className="min-w-0 flex-1 truncate">{e.name}</span>
                  <span className="font-mono text-[9px] text-slate-600">{e.id}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </Panel>
  );
}

const KEYS: [string, string][] = [
  ["ЛКМ + тянуть", "вращать камеру"],
  ["ПКМ + тянуть", "панорама"],
  ["Колесо", "масштаб к курсору"],
  ["W A S D · Q E", "свободный полёт (Shift — быстрее)"],
  ["Клик", "выбрать объект или связь"],
  ["Двойной клик / Enter", "открыть компонент"],
  ["F", "фокус на выбранном"],
  ["0", "обзор всей реальности"],
  ["1–4", "режимы отображения"],
  ["C", "раздел CONNECTION (Мост ARENA)"],
  ["T", "трассировка маршрута"],
  ["Пробел", "пауза симуляции"],
  ["Ctrl + K", "поиск и команды"],
  ["Esc", "закрыть"],
];

export function HelpPanel() {
  return (
    <Panel title="Как устроен AETHER" eyebrow="Справка" onClose={() => useAether.getState().setPanel(null)} className="h-full">
      <div className="space-y-3 text-xs leading-relaxed text-slate-400">
        <p>
          <b className="text-slate-200">Reality Engine</b> строит пространство из описаний: платформы областей, конструкции компонентов, маршруты нейроткани. Добавили объект — мир перестроился.
        </p>
        <p>
          <b className="text-slate-200">Intelligence Engine</b> исполняет процессы: агенты летят к задачам, инструменты и вычислительные узлы активируются, результаты становятся новыми объектами.
        </p>
        <p>
          <b className="text-slate-200">Evolution Engine</b> анализирует архитектуру, предлагает улучшения, проверяет их в изолированном прототипе и интегрирует только после вашего подтверждения.
        </p>
        <p>
          <b className="text-emerald-300">ARENA Connection Bridge</b> (раздел <code className="text-slate-200">Связь</code> / клавиша <code className="text-slate-200">C</code>) связывает ChatGPT (MCP), AETHER и локальный каталог <code className="text-slate-200">E:\AETHER</code> через защищённый исходящий канал без изменения основного ядра.
        </p>
        <p>
          <b className="text-slate-200">Время.</b> Любое изменение — событие. Перемещайтесь по шкале, воспроизводите историю, сравнивайте два состояния. История хранится локально в браузере.
        </p>
        <p className="rounded-md border border-sky-400/25 bg-sky-400/[0.07] p-2 text-sky-200/90">
          DEMO MODE: все данные, источники и «агенты» синтетические. Вычисления (статистика, корреляции, Monte Carlo, генерация и тест кода) выполняются по-настоящему в вашем браузере. Внешние модели не подключены.
        </p>
      </div>
      <table className="mt-3 w-full text-[11px]">
        <tbody>
          {KEYS.map(([k, v]) => (
            <tr key={k} className="border-t border-slate-600/20">
              <td className="whitespace-nowrap py-1 pr-3 font-mono text-slate-300">{k}</td>
              <td className="py-1 text-slate-500">{v}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Panel>
  );
}
