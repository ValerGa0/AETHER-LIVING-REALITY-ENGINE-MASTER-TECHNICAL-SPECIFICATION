// Hosts the Reality Engine and feeds it the declarative scene model.

import { useEffect, useMemo, useRef, useState } from "react";
import { RealityEngine } from "../engines/reality/RealityEngine";
import { buildSceneModel } from "../engines/reality/scene";
import { liveProgress } from "../engines/intelligence/scheduler";
import { runtime, useAether } from "../core/store";
import { CATEGORY_META } from "../core/meta";
import { useArenaBridge } from "../bridge/bridgeStore";
import { BRIDGE_ENTITY_IDS, buildBridgeProjection } from "../bridge/realityProjection";

export function RealityView() {
  const host = useRef<HTMLDivElement>(null);
  const engine = useRef<RealityEngine | null>(null);
  const framed = useRef(false);
  const [error, setError] = useState<string | null>(null);

  const world = useAether((s) => s.world);
  const events = useAether((s) => s.events);
  const timeView = useAether((s) => s.timeView);
  const selection = useAether((s) => s.selection);
  const openedId = useAether((s) => s.openedId);
  const traceId = useAether((s) => s.traceId);
  const mode = useAether((s) => s.mode);
  const preview = useAether((s) => s.preview);
  const sandbox = useAether((s) => s.evolution.sandbox);
  const panel = useAether((s) => s.panel);
  const focusRequest = useAether((s) => s.focusRequest);
  const cameraRequest = useAether((s) => s.cameraRequest);
  const lastSeq = useRef(events[events.length - 1]?.seq ?? 0);

  const projectIn3D = useArenaBridge((s) => s.projectIn3D);
  const connectionState = useArenaBridge((s) => s.connectionState);
  const heartbeatSeq = useArenaBridge((s) => s.heartbeatSeq);
  const heartbeatRttMs = useArenaBridge((s) => s.heartbeatRttMs);
  const lastHeartbeatAt = useArenaBridge((s) => s.lastHeartbeatAt);
  const agent = useArenaBridge((s) => s.agent);
  const permissions = useArenaBridge((s) => s.permissions);
  const bridgeTasks = useArenaBridge((s) => s.tasks);
  const bridgePackets = useArenaBridge((s) => s.packets);
  const bridgeBackups = useArenaBridge((s) => s.backups);
  const bridgePulseSeq = useArenaBridge((s) => s.lastPulseSeq);

  useEffect(() => {
    try {
      engine.current = new RealityEngine(host.current!, {
        onPick: (p) => {
          if (p?.id.startsWith("PREVIEW")) return; // holograms are not objects yet
          useAether.getState().select(p);
        },
        onActivate: (p) => {
          if (p.id.startsWith("PREVIEW")) return;
          const s = useAether.getState();
          s.select(p);
          if (p.type === "entity") s.setOpened(p.id);
        },
        progressOf: (id) => liveProgress(useAether.getState().world, runtime, id),
      });
    } catch (err) {
      setError((err as Error).message);
    }
    return () => {
      engine.current?.dispose();
      engine.current = null;
      framed.current = false;
    };
  }, []);

  const inspectorOpen = !!selection || timeView.kind === "compare";
  useEffect(() => {
    const apply = () => {
      const wide = window.innerWidth >= 1024;
      if (wide) engine.current?.setInsets(panel ? 430 : 90, inspectorOpen ? 390 : 0, 60, 90);
      else engine.current?.setInsets(0, 0, 110, panel || inspectorOpen ? Math.round(window.innerHeight * 0.5) : 220);
    };
    apply();
    window.addEventListener("resize", apply);
    return () => window.removeEventListener("resize", apply);
  }, [panel, inspectorOpen]);

  const bridgeOverlay = useMemo(
    () =>
      buildBridgeProjection(world, {
        projectIn3D,
        connectionState,
        heartbeatSeq,
        heartbeatRttMs,
        lastHeartbeatAt,
        agent,
        permissions,
        tasks: bridgeTasks,
        packets: bridgePackets,
        backups: bridgeBackups,
      }),
    [
      world,
      projectIn3D,
      connectionState,
      heartbeatSeq,
      heartbeatRttMs,
      lastHeartbeatAt,
      agent,
      permissions,
      bridgeTasks,
      bridgePackets,
      bridgeBackups,
    ],
  );

  const model = useMemo(
    () =>
      buildSceneModel({
        world,
        events,
        timeView,
        sandbox,
        bridgeOverlay,
        preview,
        selection,
        openedId,
        traceId,
        mode,
      }),
    [world, events, timeView, sandbox, bridgeOverlay, preview, selection, openedId, traceId, mode],
  );

  // Live pulses on 3D ARENA Bridge nodes when packets/tasks flow.
  useEffect(() => {
    if (timeView.kind !== "live" || !projectIn3D) return;
    const tone =
      connectionState === "CONNECTED"
        ? "#34d399"
        : connectionState === "RECONNECTING"
          ? "#fbbf24"
          : "#fb7185";
    engine.current?.pulse([BRIDGE_ENTITY_IDS.CONNECTOR, BRIDGE_ENTITY_IDS.GATEWAY], tone);
  }, [bridgePulseSeq, connectionState, projectIn3D, timeView]);

  useEffect(() => {
    const e = engine.current;
    if (!e) return;
    e.update(model);
    if (!framed.current) {
      framed.current = true;
      e.overview();
    }
  }, [model]);

  // Events ripple through reality.
  useEffect(() => {
    const newest = events[events.length - 1]?.seq ?? 0;
    if (newest < lastSeq.current) lastSeq.current = newest;
    const fresh = events.filter((ev) => ev.seq > lastSeq.current);
    lastSeq.current = newest;
    if (timeView.kind !== "live") return;
    for (const ev of fresh.slice(-4)) engine.current?.pulse(ev.refs.slice(0, 2), CATEGORY_META[ev.category].color);
  }, [events, timeView]);

  // While travelling through history, the current moment lights up the objects it touched.
  useEffect(() => {
    if (timeView.kind !== "past") return;
    const ev = useAether.getState().events.find((x) => x.seq === timeView.seq);
    if (ev) engine.current?.pulse(ev.refs.slice(0, 3), CATEGORY_META[ev.category].color);
  }, [timeView]);

  useEffect(() => {
    if (focusRequest) engine.current?.focus(focusRequest.id);
  }, [focusRequest]);

  useEffect(() => {
    if (!openedId) return;
    // Opening a component is an immersive view: fold the side panel away first.
    if (useAether.getState().panel) useAether.getState().setPanel(null);
    engine.current?.focus(openedId, true);
  }, [openedId]);

  useEffect(() => {
    if (cameraRequest) engine.current?.overview(cameraRequest.type === "top");
  }, [cameraRequest]);

  // Tracing a route frames it.
  useEffect(() => {
    if (traceId && model.focus) engine.current?.frameEntities(model.focus.entities);
  }, [traceId]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <div ref={host} className="absolute inset-0 touch-none" />
      {error && (
        <div className="absolute inset-0 grid place-items-center p-6 text-center">
          <div className="glass max-w-md rounded-xl p-6">
            <h2 className="mb-2 text-lg font-bold">Reality Engine не запустился</h2>
            <p className="text-sm text-slate-400">Нужен браузер с поддержкой WebGL 2. {error}</p>
          </div>
        </div>
      )}
    </>
  );
}
