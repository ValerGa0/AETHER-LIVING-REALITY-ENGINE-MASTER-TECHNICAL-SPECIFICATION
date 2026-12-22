// Guided DEMO scenario — uses exactly the same actions a user would.

import { runtime, useAether } from "../core/store";
import { materialize } from "../core/actions";
import { draftData, draftLaunch, draftProcess } from "../engines/intelligence/factory";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function say(text: string | null) {
  useAether.setState({ narration: text });
}

function launch(id: string) {
  const s = useAether.getState();
  runtime.elapsed.delete(id);
  const d = draftLaunch(s.world, id);
  if (d) s.commit(d);
}

async function waitFor(id: string, isAlive: () => boolean, timeoutMs = 90_000) {
  const start = Date.now();
  while (isAlive() && Date.now() - start < timeoutMs) {
    const e = useAether.getState().world.entities[id];
    if (!e || e.state === "COMPLETED" || e.state === "ERROR") return e;
    await sleep(250);
  }
  return undefined;
}

export async function runDemoScenario() {
  const s = useAether.getState();
  if (s.demoRunning) return;
  const marker = s.events[0];
  const alive = () => useAether.getState().demoRunning && useAether.getState().events[0] === marker;
  useAether.setState({ demoRunning: true, timeView: { kind: "live" }, traceId: null, openedId: null, panel: null, simSpeed: s.simSpeed || 1, introOpen: false });

  try {
    say("1/5 · Новый источник данных (DEMO) материализуется в области Памяти");
    const data = materialize(draftData(useAether.getState().world, { name: "Сенсорный поток Δ", shape: "spikes", purpose: "Показания датчика с редкими всплесками" }), { select: false });
    if (!data) return;
    await sleep(2600);
    if (!alive()) return;

    say("2/5 · Задача анализа: агент получает маршрут к данным и летит выполнять");
    const analyze = materialize(
      draftProcess(useAether.getState().world, { name: "Анализ потока Δ", operation: "analyze", goal: "Найти аномалии потока Δ", inputs: [data], dependencies: [], faultInjection: false }),
      { select: false },
    );
    if (!analyze) return;
    launch(analyze);
    await sleep(3200);
    if (!alive()) return;

    say("3/5 · Генератор кода ждёт результат анализа (WAITING → ACTIVE)");
    const code = materialize(
      draftProcess(useAether.getState().world, { name: "Фильтр для потока Δ", operation: "codegen", goal: "Написать фильтр аномалий", inputs: [data], dependencies: [analyze], faultInjection: false }),
      { select: false },
    );
    if (!code) return;
    launch(code);
    await sleep(1800);
    if (!alive()) return;

    say("4/5 · Интеллект получит выводы анализа и кода и примет решение");
    const reason = materialize(
      draftProcess(useAether.getState().world, { name: "Решение по потоку Δ", operation: "reason", goal: "Что делать с потоком Δ", inputs: [], dependencies: [analyze, code], faultInjection: false }),
      { focus: false, select: false },
    );
    if (!reason) return;
    launch(reason);
    const done = await waitFor(reason, alive);
    if (!alive()) return;
    const result = done?.process?.outputs.at(-1);
    if (!result) {
      say("Сценарий остановлен: проверьте состояния процессов в панели «Процессы»");
      await sleep(4000);
      return;
    }

    say("5/5 · Трассировка: полный маршрут от источника до решения");
    const st = useAether.getState();
    st.select({ type: "entity", id: result });
    st.setTrace(result);
    await sleep(6000);
  } finally {
    say(null);
    useAether.setState({ demoRunning: false });
  }
}
