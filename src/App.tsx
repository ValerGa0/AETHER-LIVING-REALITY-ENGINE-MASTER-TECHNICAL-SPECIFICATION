import { useEffect } from "react";
import { useAether } from "./core/store";
import { RealityView } from "./ui/RealityView";
import { Dock, MODES, TopBar } from "./ui/Chrome";
import { Inspector } from "./ui/Inspector";
import { useArenaBridge } from "./bridge/bridgeStore";
import { ConnectionPanel } from "./ui/panels/ConnectionPanel";
import { CreatePanel } from "./ui/panels/CreatePanel";
import { HelpPanel, ProcessPanel, RegistryPanel } from "./ui/panels/SidePanels";
import { ChatPanel } from "./ui/panels/ChatPanel";
import { EvolutionPanel } from "./ui/panels/EvolutionPanel";
import { ComparePanel, Timeline } from "./ui/Timeline";
import { CommandPalette, Intro, Narration, StateLegend, Toasts, TracePanel } from "./ui/Overlays";

/** The autonomous heartbeat of the Intelligence Engine and ARENA Persistent Connection Bridge. */
function useSimulation() {
  useEffect(() => {
    if (window.location.search.includes("bridge=live")) {
      void useArenaBridge.getState().probeLocalGateway();
    }
    const simId = setInterval(() => useAether.getState().tick(200), 200);
    const bridgeId = setInterval(() => useArenaBridge.getState().stepBridge(), 650);
    return () => {
      clearInterval(simId);
      clearInterval(bridgeId);
    };
  }, []);
}

function useShortcuts() {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const s = useAether.getState();
      if ((e.ctrlKey || e.metaKey) && e.code === "KeyK") {
        e.preventDefault();
        useAether.setState({ paletteOpen: !s.paletteOpen });
        return;
      }
      const t = e.target as HTMLElement;
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || e.ctrlKey || e.metaKey || e.altKey) return;
      const onButton = t.tagName === "BUTTON";
      const selected = s.selection?.type === "entity" ? s.selection.id : null;
      switch (e.code) {
        case "Escape":
          if (s.paletteOpen) useAether.setState({ paletteOpen: false });
          else if (s.openedId) s.setOpened(null);
          else if (s.traceId) s.setTrace(null);
          else if (s.selection) s.select(null);
          else if (s.panel) s.setPanel(null);
          else if (s.timeView.kind !== "live") s.setTimeView({ kind: "live" });
          break;
        case "Enter":
          if (selected && !onButton) s.setOpened(selected);
          break;
        case "KeyF":
          if (selected) s.focus(selected);
          break;
        case "KeyC":
          s.setPanel(s.panel === "connection" ? null : "connection");
          break;
        case "KeyA":
          s.setPanel(s.panel === "chat" ? null : "chat");
          break;
        case "KeyT":
          if (selected) s.setTrace(s.traceId ? null : selected);
          break;
        case "Digit0":
          s.camera("overview");
          break;
        case "Digit1":
        case "Digit2":
        case "Digit3":
        case "Digit4":
          s.setMode(MODES[Number(e.code.at(-1)) - 1].id);
          break;
        case "Space":
          if (onButton) return;
          e.preventDefault();
          useAether.setState({ simSpeed: s.simSpeed ? 0 : 1 });
          break;
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
}

const PANELS = {
  connection: ConnectionPanel,
  create: CreatePanel,
  processes: ProcessPanel,
  evolution: EvolutionPanel,
  registry: RegistryPanel,
  help: HelpPanel,
  chat: ChatPanel,
};

export default function App() {
  useSimulation();
  useShortcuts();
  const panel = useAether((s) => s.panel);
  const hasSelection = useAether((s) => !!s.selection);
  const comparing = useAether((s) => s.timeView.kind === "compare");
  const Left = panel ? PANELS[panel] : null;

  return (
    <main className="relative h-dvh w-screen select-none overflow-hidden bg-[#04060c] font-sans text-slate-200">
      <RealityView />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#04060c] via-[#04060c]/60 to-transparent" />
      <TopBar />
      <Dock />
      {Left && (
        <aside
          className={`absolute bottom-[218px] left-2 right-2 top-[36%] z-20 sm:right-auto sm:w-[376px] lg:bottom-[92px] lg:left-[92px] lg:top-[76px] ${
            panel === "connection" ? "lg:w-[380px]" : "lg:w-[340px]"
          }`}
        >
          <Left />
        </aside>
      )}
      {(hasSelection || comparing) && (
        <aside
          className={`absolute bottom-[218px] left-2 right-2 top-[42%] sm:left-auto sm:w-[360px] lg:bottom-[92px] lg:right-3 lg:top-[76px] lg:w-[370px] ${Left ? "z-[25] max-sm:top-[48%]" : "z-20"}`}
        >
          {hasSelection ? <Inspector /> : <ComparePanel />}
        </aside>
      )}
      <TracePanel />
      <StateLegend />
      <Timeline />
      <Narration />
      <Toasts />
      <CommandPalette />
      <Intro />
    </main>
  );
}
