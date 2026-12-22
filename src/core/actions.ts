// User intentions. All mutations flow through here so that "past" views stay read-only.

import { useAether, runtime, freshEvolution } from "./store";
import type { EventDraft, LinkType } from "./types";
import { makeId } from "./rng";
import {
  draftConnect,
  draftInstallTool,
  draftKnowledge,
  draftLaunch,
  draftLink,
  draftRemove,
  draftStop,
  draftUnlink,
  type Draft,
} from "../engines/intelligence/factory";
import { analyzeArchitecture } from "../engines/evolution/analyzer";
import { buildPrototype, CHECKS, proposeFor, type CheckContext, type Check } from "../engines/evolution/sandbox";

const store = () => useAether.getState();

export function writable(): boolean {
  const s = store();
  if (s.timeView.kind !== "live") {
    s.toast("Вы смотрите прошлое — вернитесь в LIVE, чтобы менять реальность", "warn");
    return false;
  }
  return true;
}

/** Commit a factory draft (a new entity) and bring the camera to it. */
export function materialize(d: Draft, opts: { focus?: boolean; select?: boolean } = {}): string | null {
  if (!writable()) return null;
  const s = store();
  s.commit(d.draft);
  if (opts.select !== false) s.select({ type: "entity", id: d.entity.id });
  if (opts.focus !== false) setTimeout(() => store().focus(d.entity.id), 60);
  return d.entity.id;
}

function run(draft: EventDraft | null | string): boolean {
  if (!writable()) return false;
  if (typeof draft === "string") {
    store().toast(draft, "warn");
    return false;
  }
  if (!draft) return false;
  store().commit(draft);
  return true;
}

export const actions = {
  launch(id: string) {
    runtime.elapsed.delete(id);
    if (run(draftLaunch(store().world, id))) store().toast("Задача запущена", "info");
  },
  stop(id: string) {
    runtime.elapsed.delete(id);
    run(draftStop(store().world, id));
  },
  retryWithoutFault(id: string) {
    if (!writable()) return;
    const s = store();
    s.commit({
      actor: "Пользователь",
      category: "process",
      title: `Fault injection отключён для «${s.world.entities[id]?.name}»`,
      refs: [id],
      ops: [{ op: "patch", id, patch: { process: { faultInjection: false }, state: "IDLE" } }],
    });
    actions.launch(id);
  },
  remove(id: string) {
    const e = store().world.entities[id];
    if (run(draftRemove(store().world, id))) store().toast(`«${e?.name}» удалён — пространство перестроено`, "info");
  },
  link(type: LinkType, from: string, to: string): boolean {
    const ok = run(draftLink(store().world, type, from, to));
    if (ok) store().toast("Связь проложена в нейроткани", "success");
    return ok;
  },
  unlink(id: string) {
    if (run(draftUnlink(store().world, id))) store().select(null);
  },
  connect(id: string, connected: boolean) {
    if (run(draftConnect(store().world, id, connected)) && connected) store().toast("Эмуляция подключена (DEMO)", "info");
  },
  installTool(resultId: string) {
    const d = draftInstallTool(store().world, resultId);
    if (d && materialize(d)) store().toast("Новый инструмент встроен в структуру", "success");
  },
  rememberAsKnowledge(resultId: string) {
    const r = store().world.entities[resultId];
    if (!r) return;
    const d = draftKnowledge(store().world, {
      name: `Знание из ${r.name}`.slice(0, 60),
      text: r.payload?.text ?? r.purpose,
      relatedTo: [resultId],
    });
    materialize(d);
  },
};

// ---------------------------------------------------------------- evolution cycle

const patchEvolution = (patch: Partial<ReturnType<typeof freshEvolution>>) =>
  useAether.setState((s) => ({ evolution: { ...s.evolution, ...patch } }));

let checkRun = 0;

export const evolution = {
  analyze() {
    checkRun++;
    const findings = analyzeArchitecture(store().world);
    useAether.setState({ evolution: { ...freshEvolution(), stage: "analyzed", findings } });
    if (store().timeView.kind === "live") {
      store().commit({
        actor: "Evolution Engine",
        category: "evolution",
        title: `Анализ архитектуры: ${findings.length} находок`,
        refs: [...new Set(findings.flatMap((f) => f.refs))].slice(0, 8),
        ops: [],
      });
    }
  },
  propose(findingId: string) {
    checkRun++;
    const s = store();
    const f = s.evolution.findings.find((x) => x.id === findingId);
    if (!f) return;
    const proposal = proposeFor(s.world, f);
    if (!proposal) {
      s.toast("Для этой находки нет автоматического предложения — исправьте вручную", "warn");
      return;
    }
    patchEvolution({ stage: "proposed", findingId, proposal, sandbox: null, checks: [], baseSim: null, protoSim: null });
  },
  prototype() {
    const s = store();
    const { proposal } = s.evolution;
    if (!proposal) return;
    patchEvolution({ stage: "prototyped", sandbox: buildPrototype(s.world, proposal), checks: [] });
    const first = proposal.ops.find((o) => o.op === "add" || o.op === "patch" || o.op === "link");
    const target = first?.op === "add" ? first.entity.id : first?.op === "patch" ? first.id : first?.op === "link" ? first.link.to : null;
    if (target) setTimeout(() => store().focus(target), 80);
  },
  async check() {
    const s = store();
    const { proposal } = s.evolution;
    if (!proposal) return;
    const token = ++checkRun;
    const base = s.world;
    const proto = buildPrototype(base, proposal);
    const checks: Check[] = CHECKS.map((c) => ({ id: c.id, title: c.title, status: "pending", detail: "" }));
    patchEvolution({ stage: "checking", checks: [...checks], sandbox: proto });
    const ctx: CheckContext = { base, proto, proposal };
    for (let i = 0; i < CHECKS.length; i++) {
      checks[i] = { ...checks[i], status: "running" };
      patchEvolution({ checks: [...checks] });
      await new Promise((r) => setTimeout(r, 420));
      if (token !== checkRun) return;
      try {
        checks[i] = { ...checks[i], ...CHECKS[i].run(ctx) };
      } catch (err) {
        checks[i] = { ...checks[i], status: "fail", detail: (err as Error).message };
      }
      patchEvolution({ checks: [...checks], baseSim: ctx.baseSim ?? null, protoSim: ctx.protoSim ?? null });
    }
    patchEvolution({ stage: "checked" });
  },
  integrate() {
    if (!writable()) return;
    const s = store();
    const { proposal, checks, baseSim, protoSim } = s.evolution;
    if (!proposal || s.evolution.stage !== "checked" || checks.some((c) => c.status === "fail")) return;
    // Re-validate against the current world: it may have changed since the prototype was built.
    const proto = buildPrototype(s.world, proposal);
    const stale = CHECKS.filter((c) => c.id !== "load" && c.id !== "resolve").some(
      (c) => c.run({ base: s.world, proto, proposal }).status === "fail",
    );
    if (stale) {
      s.toast("Мир изменился — повторите проверки", "warn");
      patchEvolution({ stage: "prototyped", sandbox: proto, checks: [] });
      return;
    }
    const report = draftKnowledge(
      s.world,
      {
        name: `Отчёт эволюции: ${proposal.title}`.slice(0, 64),
        text: `Интегрировано: ${proposal.changes.join("; ")}. Симуляция: завершено ${baseSim?.completed ?? "?"} → ${protoSim?.completed ?? "?"}, ошибок ${baseSim?.errors ?? "?"} → ${protoSim?.errors ?? "?"}. Все проверки без отказов.`,
        relatedTo: [],
      },
      makeId("KNW"),
    );
    report.entity.domainId = Object.values(s.world.entities).find((e) => e.domain?.archetype === "evolution")?.id ?? report.entity.domainId;
    const touched = proposal.ops.flatMap((o) => (o.op === "add" ? [o.entity.id] : o.op === "patch" ? [o.id] : o.op === "link" ? [o.link.to] : []));
    const reportLinks = [...new Set(touched)].slice(0, 3).map((to) => ({
      op: "link" as const,
      link: { id: `LNK-EVO-${report.entity.id}-${to}`, type: "relates" as const, from: report.entity.id, to, createdAt: Date.now() },
    }));
    s.commit({
      actor: "Evolution Engine",
      category: "evolution",
      title: `Интегрировано после подтверждения: ${proposal.title}`,
      refs: [...new Set([...touched, report.entity.id])],
      ops: [...proposal.ops, { op: "add", entity: report.entity }, ...reportLinks],
    });
    patchEvolution({ stage: "integrated", sandbox: null });
    s.toast("Изменение интегрировано и зафиксировано в отчёте", "success");
  },
  reject() {
    const s = store();
    const { proposal } = s.evolution;
    if (!proposal) return;
    checkRun++;
    if (s.timeView.kind === "live") {
      s.commit({ actor: "Пользователь", category: "evolution", title: `Отклонено: ${proposal.title}`, refs: [], ops: [] });
    }
    patchEvolution({ stage: "rejected", sandbox: null });
    s.toast("Прототип уничтожен, основная система не менялась", "info");
  },
  close() {
    checkRun++;
    useAether.setState({ evolution: freshEvolution() });
  },
};
