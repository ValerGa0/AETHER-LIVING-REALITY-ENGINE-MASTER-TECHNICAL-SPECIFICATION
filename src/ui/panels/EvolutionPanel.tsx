// Self-evolution cycle: analyze → problem → proposal → isolated prototype → checks → human decision.

import { useState } from "react";
import { Check, CircleAlert, CircleCheck, CircleX, FlaskConical, LoaderCircle, Rocket, ScanSearch, ShieldCheck, Undo2 } from "lucide-react";
import { cn } from "../../utils/cn";
import { useAether, type EvolutionSession } from "../../core/store";
import { evolution } from "../../core/actions";
import type { CheckStatus, SimMetrics } from "../../engines/evolution/sandbox";
import type { Severity } from "../../engines/evolution/analyzer";
import { Button, EntityChip, formatTime, Panel, Section, useVisibleWorld } from "../common";

const STEPS = ["Анализ", "Проблема", "Предложение", "Прототип", "Проверки", "Решение"];

const stageIndex: Record<EvolutionSession["stage"], number> = {
  idle: 0,
  analyzed: 1,
  proposed: 2,
  prototyped: 3,
  checking: 4,
  checked: 5,
  integrated: 6,
  rejected: 6,
};

const SEVERITY: Record<Severity, { label: string; cls: string }> = {
  high: { label: "Критично", cls: "text-rose-300 border-rose-400/40" },
  medium: { label: "Важно", cls: "text-amber-300 border-amber-400/40" },
  low: { label: "Улучшение", cls: "text-sky-300 border-sky-400/40" },
};

function CheckIcon({ status }: { status: CheckStatus }) {
  if (status === "running") return <LoaderCircle size={14} className="animate-spin text-cyan-300" />;
  if (status === "pass") return <CircleCheck size={14} className="text-emerald-300" />;
  if (status === "warn") return <CircleAlert size={14} className="text-amber-300" />;
  if (status === "fail") return <CircleX size={14} className="text-rose-400" />;
  return <span className="block h-3.5 w-3.5 rounded-full border border-slate-600" />;
}

function Metrics({ base, proto }: { base: SimMetrics; proto: SimMetrics }) {
  const rows: [string, number, number, "up" | "down"][] = [
    ["Завершено задач", base.completed, proto.completed, "up"],
    ["Ошибки", base.errors, proto.errors, "down"],
    ["Заблокировано", base.blocked, proto.blocked, "down"],
    ["Время, с", base.seconds, proto.seconds, "down"],
    ["Слоты", base.capacity, proto.capacity, "up"],
    ["Находки", base.findings, proto.findings, "down"],
  ];
  return (
    <table className="w-full text-[11px]">
      <thead className="text-slate-500">
        <tr>
          <th className="py-1 text-left font-semibold">Симуляция</th>
          <th className="text-right font-semibold">Сейчас</th>
          <th className="text-right font-semibold text-fuchsia-300">Прототип</th>
        </tr>
      </thead>
      <tbody className="font-mono">
        {rows.map(([label, a, b, good]) => (
          <tr key={label} className="border-t border-slate-600/20">
            <td className="py-1 font-sans text-slate-400">{label}</td>
            <td className="text-right text-slate-300">{a}</td>
            <td
              className={cn(
                "text-right",
                // Durations are only comparable when both runs finished the same amount of work.
                a === b || (label === "Время, с" && base.completed !== proto.completed) ? "text-slate-300" : (good === "up" ? b > a : b < a) ? "text-emerald-300" : "text-rose-300",
              )}
            >
              {b}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function EvolutionPanel() {
  const session = useAether((s) => s.evolution);
  const events = useAether((s) => s.events);
  const world = useVisibleWorld();
  const [confirming, setConfirming] = useState(false);
  const idx = stageIndex[session.stage];
  const { proposal, checks, findings } = session;
  const failed = checks.some((c) => c.status === "fail");
  const history = events.filter((e) => e.category === "evolution").slice(-6).reverse();

  return (
    <Panel title="Само-эволюция" eyebrow="Evolution Engine · изменения только с подтверждением" onClose={() => useAether.getState().setPanel(null)} className="h-full">
      <ol className="mb-4 grid grid-cols-6 gap-1">
        {STEPS.map((s, i) => (
          <li key={s} className="text-center">
            <div className={cn("h-1 rounded-full", i < idx ? "bg-rose-300" : i === idx ? "bg-rose-300/50" : "bg-slate-700/60")} />
            <div className={cn("mt-1 truncate text-[9px]", i <= idx ? "text-slate-300" : "text-slate-600")}>{s}</div>
          </li>
        ))}
      </ol>

      <Button variant={session.stage === "idle" ? "primary" : "soft"} className="mb-4 w-full" onClick={() => evolution.analyze()} disabled={session.stage === "checking"}>
        <ScanSearch size={14} /> {session.stage === "idle" ? "Анализировать архитектуру" : "Повторить анализ"}
      </Button>

      {session.stage === "idle" && (
        <p className="text-xs leading-relaxed text-slate-400">
          Движок обходит граф реальности: ошибки процессов, циклы зависимостей, недостающие способности, единые точки отказа, изолированные объекты и узкие места. Предложения проверяются в копии мира — основная система не меняется без вашего решения.
        </p>
      )}

      {findings.length > 0 && session.stage !== "integrated" && session.stage !== "rejected" && (
        <Section title={`Диагностика · ${findings.length}`}>
          <ul className="space-y-1.5">
            {findings.map((f) => {
              const active = session.findingId === f.id;
              if (proposal && !active) return null;
              return (
                <li key={f.id} className={cn("rounded-lg border p-2.5", active ? "border-rose-300/50 bg-rose-400/[0.07]" : "border-slate-500/20 bg-slate-950/40")}>
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-100">{f.title}</span>
                    <span className={cn("shrink-0 rounded-sm border px-1 text-[9px]", SEVERITY[f.severity].cls)}>{SEVERITY[f.severity].label}</span>
                  </div>
                  <p className="mt-1 text-[11px] leading-snug text-slate-400">{f.detail}</p>
                  {f.refs.length > 0 && (
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      {f.refs.slice(0, 3).map((r) => (
                        <EntityChip key={r} id={r} world={world} />
                      ))}
                    </div>
                  )}
                  {!proposal && (
                    <Button className="mt-2 w-full" onClick={() => evolution.propose(f.id)}>
                      Сформировать предложение
                    </Button>
                  )}
                </li>
              );
            })}
          </ul>
        </Section>
      )}

      {proposal && session.stage !== "integrated" && session.stage !== "rejected" && (
        <Section title="Предложение">
          <div className="rounded-lg border border-fuchsia-400/30 bg-fuchsia-500/[0.07] p-2.5">
            <div className="text-xs font-bold text-fuchsia-100">{proposal.title}</div>
            <p className="mt-1 text-[11px] leading-snug text-slate-400">{proposal.rationale}</p>
            <ul className="mt-2 space-y-0.5 font-mono text-[11px] text-fuchsia-200">
              {proposal.changes.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </div>
          {session.stage === "proposed" && (
            <Button variant="primary" className="mt-2 w-full" onClick={() => evolution.prototype()}>
              <FlaskConical size={14} /> Создать изолированный прототип
            </Button>
          )}
          {session.stage === "prototyped" && (
            <>
              <p className="mt-2 text-[11px] text-fuchsia-300">Прототип построен в копии мира — новые элементы показаны в пространстве голограммами.</p>
              <Button variant="primary" className="mt-2 w-full" onClick={() => void evolution.check()}>
                <ShieldCheck size={14} /> Выполнить проверки
              </Button>
            </>
          )}
        </Section>
      )}

      {checks.length > 0 && session.stage !== "integrated" && session.stage !== "rejected" && (
        <Section title="Проверки прототипа">
          <ul className="space-y-1.5">
            {checks.map((c) => (
              <li key={c.id} className="flex gap-2 text-xs">
                <span className="mt-0.5">
                  <CheckIcon status={c.status} />
                </span>
                <span>
                  <span className={cn("font-semibold", c.status === "pending" ? "text-slate-500" : "text-slate-200")}>{c.title}</span>
                  {c.detail && <span className="block text-[11px] text-slate-500">{c.detail}</span>}
                </span>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {session.baseSim && session.protoSim && (session.stage === "checked" || session.stage === "integrated") && (
        <Section title="Результаты">
          <Metrics base={session.baseSim} proto={session.protoSim} />
        </Section>
      )}

      {(session.stage === "proposed" || session.stage === "prototyped" || session.stage === "checked") && (
        <div className="mb-4">
          {confirming && session.stage === "checked" ? (
            <div className="rounded-lg border border-emerald-400/40 bg-emerald-400/10 p-3 text-xs text-emerald-100">
              Интегрировать {proposal?.ops.length} операций в основную реальность? Это действие будет записано в истории.
              <div className="mt-2 flex gap-2">
                <Button
                  variant="success"
                  className="flex-1"
                  onClick={() => {
                    setConfirming(false);
                    evolution.integrate();
                  }}
                >
                  <Check size={13} /> Подтверждаю
                </Button>
                <Button className="flex-1" onClick={() => setConfirming(false)}>
                  Отмена
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex gap-2">
              {session.stage === "checked" && (
                <Button variant="success" className="flex-1" disabled={failed} onClick={() => setConfirming(true)}>
                  <Rocket size={13} /> Интегрировать…
                </Button>
              )}
              <Button variant="danger" className="flex-1" onClick={() => evolution.reject()}>
                <Undo2 size={13} /> Отклонить
              </Button>
            </div>
          )}
          {failed && <p className="mt-1.5 text-[11px] text-rose-300">Есть непройденные проверки — интеграция заблокирована.</p>}
        </div>
      )}

      {(session.stage === "integrated" || session.stage === "rejected") && (
        <div className={cn("mb-4 rounded-lg border p-3 text-xs", session.stage === "integrated" ? "border-emerald-400/40 bg-emerald-400/10 text-emerald-200" : "border-slate-500/30 bg-slate-500/10 text-slate-300")}>
          {session.stage === "integrated"
            ? "Изменение прошло проверки, подтверждено вами и интегрировано. Отчёт сохранён как знание в области «Эволюция»."
            : "Предложение отклонено. Изолированный прототип удалён, основная система не менялась."}
        </div>
      )}

      {history.length > 0 && (
        <Section title="Журнал эволюции">
          <ul className="space-y-1">
            {history.map((e) => (
              <li key={e.seq}>
                <button
                  type="button"
                  className="flex w-full gap-2 rounded px-1 py-0.5 text-left text-[11px] text-slate-400 hover:bg-slate-400/10"
                  onClick={() => useAether.getState().setTimeView({ kind: "past", seq: e.seq })}
                >
                  <span className="font-mono text-slate-600">{formatTime(e.t)}</span>
                  <span className="flex-1">{e.title}</span>
                </button>
              </li>
            ))}
          </ul>
        </Section>
      )}
    </Panel>
  );
}
