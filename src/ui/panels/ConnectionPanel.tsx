// ARENA — AETHER Persistent Connection Bridge · Integrated CONNECTION Section
// Aesthetic: AETHER Dark Obsidian + Emerald (#10b981/#34d399) + Sterling Silver (#cbd5e1/#f1f5f9) + Live Network Stream.

import { useEffect, useState } from "react";
import {
  Activity,
  Check,
  FileText,
  FolderLock,
  GitBranch,
  History,
  KeyRound,
  LoaderCircle,
  Lock,
  Play,
  Plug,
  PowerOff,
  Radio,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Terminal,
  TriangleAlert,
  Undo2,
  Waypoints,
  WifiOff,
  X,
} from "lucide-react";
import { cn } from "../../utils/cn";
import { useAether } from "../../core/store";
import { useArenaBridge } from "../../bridge/bridgeStore";
import { BRIDGE_ENTITY_IDS } from "../../bridge/realityProjection";
import { ALLOWED_CMD_PRESETS, VERIFIED_TEST_REPORT } from "../../bridge/specData";
import type { BridgeConnectionState, PermissionLevel } from "../../bridge/types";
import { formatTime } from "../common";

type ConnTab = "stream" | "tasks" | "workspace" | "security" | "spec";

const STATE_STYLE: Record<
  BridgeConnectionState,
  { label: string; sub: string; dot: string; badge: string; accent: string }
> = {
  CONNECTED: {
    label: "CONNECTED",
    sub: "Исходящий канал защищён",
    dot: "bg-emerald-400 shadow-[0_0_10px_#34d399]",
    badge: "border-emerald-400/45 bg-emerald-500/15 text-emerald-200",
    accent: "#34d399",
  },
  RECONNECTING: {
    label: "RECONNECTING",
    sub: "Экспоненциальный backoff",
    dot: "bg-amber-300 shadow-[0_0_10px_#fcd34d] animate-ping",
    badge: "border-amber-300/45 bg-amber-400/15 text-amber-200",
    accent: "#fbbf24",
  },
  DISCONNECTED: {
    label: "DISCONNECTED",
    sub: "Канал разомкнут · очередь сохранена",
    dot: "bg-slate-400",
    badge: "border-slate-400/35 bg-slate-400/10 text-slate-300",
    accent: "#94a3b8",
  },
  REVOKED: {
    label: "ACCESS REVOKED",
    sub: "Ключи сессии аннулированы",
    dot: "bg-rose-400 shadow-[0_0_10px_#fb7185]",
    badge: "border-rose-400/50 bg-rose-500/15 text-rose-200",
    accent: "#fb7185",
  },
};

const LEVEL_BADGE: Record<PermissionLevel, string> = {
  READ: "border-slate-400/35 bg-slate-300/10 text-slate-200",
  WRITE: "border-emerald-400/40 bg-emerald-400/15 text-emerald-200",
  EXECUTE: "border-amber-300/45 bg-amber-400/15 text-amber-200",
};

/** Live emerald & silver network stream visualizer between ChatGPT MCP, AETHER Gateway and Windows Node. */
function LiveNetworkStream() {
  const connectionState = useArenaBridge((s) => s.connectionState);
  const packets = useArenaBridge((s) => s.packets);
  const rtt = useArenaBridge((s) => s.heartbeatRttMs);
  const seq = useArenaBridge((s) => s.heartbeatSeq);
  const runningCount = useArenaBridge((s) => s.tasks.filter((t) => t.status === "RUNNING").length);

  const online = connectionState === "CONNECTED";
  const reconnecting = connectionState === "RECONNECTING";
  const strokeMain = online ? "#34d399" : reconnecting ? "#fbbf24" : connectionState === "REVOKED" ? "#fb7185" : "#64748b";

  // Build RTT spark path from last 16 packets
  const recent = packets.slice(-16);
  const rttPath = recent
    .map((p, i) => {
      const x = 12 + (i / Math.max(1, recent.length - 1)) * 296;
      const y = 58 - Math.min(20, Math.max(2, p.rttMs)) * 1.9;
      return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  return (
    <div className="relative mb-3 overflow-hidden rounded-lg border border-emerald-400/20 bg-gradient-to-br from-[#061116]/95 via-[#070d18]/95 to-[#0b1322]/95 p-2.5 shadow-inner">
      <div className="mb-1.5 flex items-center justify-between font-mono text-[10px]">
        <span className="tracking-wider text-slate-300">
          ПОТОК: <span className="text-emerald-300">AES-256-GCM</span> · <span className="text-slate-200">Ed25519</span>
        </span>
        <span className="text-emerald-300/90">
          HB #{seq} · {online ? `${rtt} мс` : connectionState}
        </span>
      </div>

      <svg viewBox="0 0 320 68" className="h-16 w-full" aria-label="Живой сетевой поток ARENA">
        <defs>
          <linearGradient id="arenaLineGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#cbd5e1" stopOpacity="0.65" />
            <stop offset="50%" stopColor={strokeMain} stopOpacity="0.95" />
            <stop offset="100%" stopColor="#34d399" stopOpacity="0.8" />
          </linearGradient>
        </defs>

        {/* Subtle silver/emerald grid */}
        <line x1="12" y1="22" x2="308" y2="22" stroke="#334155" strokeOpacity="0.4" strokeDasharray="2 4" />
        <line x1="12" y1="56" x2="308" y2="56" stroke="#1e293b" strokeOpacity="0.6" />

        {/* Conduit backbone: ChatGPT MCP <-> AETHER Gateway <-> WIN E:\AETHER */}
        <path
          d="M 34 22 C 95 8, 125 36, 160 22 C 195 8, 225 36, 286 22"
          fill="none"
          stroke="url(#arenaLineGrad)"
          strokeWidth={online ? "1.8" : "1.2"}
          strokeDasharray={online ? undefined : "4 4"}
        />

        {/* Animated live stream pulses when connected */}
        {online && (
          <>
            <circle r={runningCount ? "3.2" : "2.4"} fill="#34d399">
              <animateMotion
                dur={runningCount ? "1.2s" : "2.4s"}
                repeatCount="indefinite"
                path="M 286 22 C 225 36, 195 8, 160 22 C 125 36, 95 8, 34 22"
              />
            </circle>
            <circle r="2.1" fill="#e2e8f0">
              <animateMotion
                dur={runningCount ? "1.5s" : "2.9s"}
                repeatCount="indefinite"
                path="M 34 22 C 95 8, 125 36, 160 22 C 195 8, 225 36, 286 22"
              />
            </circle>
          </>
        )}

        {/* Three topology endpoints */}
        {[
          { x: 34, label: "ChatGPT MCP", tone: "#cbd5e1" },
          { x: 160, label: "AETHER GW", tone: strokeMain },
          { x: 286, label: "E:\\AETHER", tone: online ? "#34d399" : "#64748b" },
        ].map((n) => (
          <g key={n.label} transform={`translate(${n.x}, 22)`}>
            <circle r="6.5" fill="#060b14" stroke={n.tone} strokeWidth="1.5" />
            <circle r="2.4" fill={n.tone} />
            <text y="-10" textAnchor="middle" fill="#cbd5e1" fontSize="7.5" fontFamily="monospace">
              {n.label}
            </text>
          </g>
        ))}

        {/* Heartbeat RTT trace */}
        {rttPath && <path d={rttPath} fill="none" stroke={strokeMain} strokeOpacity="0.65" strokeWidth="1.2" />}
      </svg>

      <div className="mt-1 flex items-center justify-between font-mono text-[9.5px] text-slate-400">
        <span>Входящие порты: 0 (outbound-only)</span>
        <span className="text-emerald-300/80">{runningCount ? `Активный обмен (${runningCount})` : "Канал стабилен"}</span>
      </div>
    </div>
  );
}

export function ConnectionPanel() {
  const [tab, setTab] = useState<ConnTab>("stream");
  const [nowTick, setNowTick] = useState(() => Date.now());
  const [confirmRevoke, setConfirmRevoke] = useState(false);

  const connectionState = useArenaBridge((s) => s.connectionState);
  const lastHeartbeatAt = useArenaBridge((s) => s.lastHeartbeatAt);
  const heartbeatSeq = useArenaBridge((s) => s.heartbeatSeq);
  const heartbeatRttMs = useArenaBridge((s) => s.heartbeatRttMs);
  const agent = useArenaBridge((s) => s.agent);
  const permissions = useArenaBridge((s) => s.permissions);
  const tasks = useArenaBridge((s) => s.tasks);
  const files = useArenaBridge((s) => s.files);
  const backups = useArenaBridge((s) => s.backups);
  const events = useArenaBridge((s) => s.events);
  const errors = useArenaBridge((s) => s.errors);
  const projectIn3D = useArenaBridge((s) => s.projectIn3D);

  const checkConnection = useArenaBridge((s) => s.checkConnection);
  const disconnectBridge = useArenaBridge((s) => s.disconnectBridge);
  const connectBridge = useArenaBridge((s) => s.connectBridge);
  const simulateNetworkDrop = useArenaBridge((s) => s.simulateNetworkDrop);
  const simulateAgentRestart = useArenaBridge((s) => s.simulateAgentRestart);
  const revokeAccess = useArenaBridge((s) => s.revokeAccess);
  const reissueCredentials = useArenaBridge((s) => s.reissueCredentials);
  const setPermission = useArenaBridge((s) => s.setPermission);
  const setProjectIn3D = useArenaBridge((s) => s.setProjectIn3D);
  const enqueueTask = useArenaBridge((s) => s.enqueueTask);
  const approveTask = useArenaBridge((s) => s.approveTask);
  const cancelTask = useArenaBridge((s) => s.cancelTask);
  const restoreBackup = useArenaBridge((s) => s.restoreBackup);
  const clearErrors = useArenaBridge((s) => s.clearErrors);

  // Workspace editor local state
  const filePaths = Object.keys(files);
  const [selectedPath, setSelectedPath] = useState<string>(filePaths[1] ?? "E:\\AETHER\\workspace\\telemetry_config.json");
  const [editorText, setEditorText] = useState<string>(() => files[filePaths[1]]?.content ?? "");
  const [customPath, setCustomPath] = useState<string>("");
  const [customCmd, setCustomCmd] = useState<string>("git status --short");

  useEffect(() => {
    const id = setInterval(() => setNowTick(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (files[selectedPath]) setEditorText(files[selectedPath].content);
  }, [selectedPath, files]);

  const meta = STATE_STYLE[connectionState];
  const hbAgoSec = Math.max(0, Math.round((nowTick - lastHeartbeatAt) / 1000));
  const activeTasks = tasks.filter((t) => t.status === "RUNNING" || t.status === "PAUSED_DISCONNECTED");
  const queuedTasks = tasks.filter((t) => t.status === "QUEUED" || t.status === "AWAITING_APPROVAL");
  const pendingApprovals = tasks.filter((t) => t.status === "AWAITING_APPROVAL");

  const focusBridgeIn3D = () => {
    if (!projectIn3D) setProjectIn3D(true);
    const s = useAether.getState();
    s.select({ type: "entity", id: BRIDGE_ENTITY_IDS.CONNECTOR });
    setTimeout(() => useAether.getState().focus(BRIDGE_ENTITY_IDS.DOMAIN), 60);
  };

  return (
    <section className="ae-rise flex h-full min-h-0 flex-col rounded-xl border border-emerald-400/25 bg-[#060b14]/90 shadow-[0_22px_60px_-20px_rgba(0,0,0,0.92),inset_0_1px_0_rgba(203,213,225,0.08)] backdrop-blur-xl">
      {/* Header */}
      <header className="border-b border-emerald-400/15 bg-gradient-to-r from-emerald-500/[0.08] via-slate-300/[0.03] to-transparent px-4 pb-3 pt-3.5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-emerald-300/80">
              <span>CONNECTION · ARENA BRIDGE</span>
              <span className="rounded border border-slate-400/25 bg-slate-300/10 px-1 py-0.2 text-[9px] text-slate-300">
                PROTOTYPE v1.0
              </span>
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              <span className={cn("inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 font-mono text-[11px] font-bold tracking-wider", meta.badge)}>
                <span className={cn("h-2 w-2 rounded-full", meta.dot)} />
                {meta.label}
              </span>
              <span className="text-[11px] text-slate-400">{meta.sub}</span>
            </div>
          </div>
          <button
            type="button"
            aria-label="Закрыть панель соединения"
            onClick={() => useAether.getState().setPanel(null)}
            className="rounded p-1 text-slate-400 hover:bg-slate-300/10 hover:text-slate-100"
          >
            <X size={15} />
          </button>
        </div>

        {/* Navigation sub-tabs */}
        <div className="mt-3 grid grid-cols-5 gap-1 rounded-lg border border-slate-400/15 bg-[#040810]/80 p-1">
          {(
            [
              ["stream", "Статус", Radio, 0],
              ["tasks", "Очередь", Activity, activeTasks.length + queuedTasks.length],
              ["workspace", "E:\\AETHER", FolderLock, backups.length],
              ["security", "Доступ", ShieldCheck, pendingApprovals.length + errors.length],
              ["spec", "Отчёт ТЗ", FileText, 0],
            ] as const
          ).map(([id, label, Icon, count]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={cn(
                "relative flex flex-col items-center gap-0.5 rounded-md py-1.5 text-[10px] font-semibold transition-colors",
                tab === id
                  ? "bg-gradient-to-b from-emerald-300 to-emerald-400 text-slate-950 shadow-sm"
                  : "text-slate-300/80 hover:bg-slate-300/10 hover:text-slate-100",
              )}
            >
              <Icon size={13} />
              <span className="truncate">{label}</span>
              {count > 0 && tab !== id && (
                <span className="absolute right-1 top-0.5 rounded-full bg-emerald-400/90 px-1 font-mono text-[8.5px] font-bold text-slate-950">
                  {count}
                </span>
              )}
            </button>
          ))}
        </div>
      </header>

      {/* Scrollable Content */}
      <div className="ae-scroll min-h-0 flex-1 overflow-y-auto px-4 py-3 text-xs text-slate-200">
        {tab === "stream" && (
          <>
            <LiveNetworkStream />

            {/* Primary Action Buttons: Check Connection + Disconnect/Connect + 3D Focus */}
            <div className="mb-3 grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={checkConnection}
                className="inline-flex items-center justify-center gap-1.5 rounded-md bg-emerald-300 px-2.5 py-2 text-xs font-bold text-slate-950 transition hover:bg-emerald-200"
              >
                <RefreshCw size={13} /> Проверить соединение
              </button>

              {connectionState === "CONNECTED" || connectionState === "RECONNECTING" ? (
                <button
                  type="button"
                  onClick={disconnectBridge}
                  className="inline-flex items-center justify-center gap-1.5 rounded-md border border-slate-400/35 bg-slate-300/10 px-2.5 py-2 text-xs font-semibold text-slate-100 transition hover:border-slate-300/60 hover:bg-slate-300/20"
                >
                  <PowerOff size={13} /> Отключить
                </button>
              ) : (
                <button
                  type="button"
                  onClick={connectBridge}
                  className="inline-flex items-center justify-center gap-1.5 rounded-md border border-emerald-400/45 bg-emerald-400/15 px-2.5 py-2 text-xs font-semibold text-emerald-200 transition hover:bg-emerald-400/25"
                >
                  <Plug size={13} /> Подключить агент
                </button>
              )}
            </div>

            {/* Local Agent Status & Heartbeat Telemetry */}
            <div className="mb-3 rounded-lg border border-slate-400/20 bg-slate-950/60 p-3">
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
                  Статус локального агента
                </span>
                <button
                  type="button"
                  title="Проверить живой локальный процесс gateway.mjs (127.0.0.1:4577)"
                  onClick={() => {
                    void useArenaBridge
                      .getState()
                      .probeLocalGateway()
                      .then((ok) =>
                        useAether
                          .getState()
                          .toast(
                            ok
                              ? "Подключён локальный шлюз 127.0.0.1:4577"
                              : "Шлюз :4577 не запущен — активен изолированный прототип",
                            ok ? "success" : "info",
                          ),
                      );
                  }}
                  className="rounded border border-emerald-400/30 bg-emerald-400/10 px-1.5 py-0.5 font-mono text-[9.5px] text-emerald-300 hover:bg-emerald-400/20"
                >
                  {agent.transportMode === "LIVE_LOCAL_GATEWAY" ? "127.0.0.1:4577 LIVE" : "Прототип · проверить :4577"}
                </button>
              </div>
              <dl className="grid grid-cols-2 gap-1.5 font-mono text-[11px]">
                <div className="rounded border border-slate-500/15 bg-slate-900/50 px-2 py-1.5">
                  <dt className="font-sans text-[10px] text-slate-500">Последний Heartbeat</dt>
                  <dd className="text-slate-100">
                    {formatTime(lastHeartbeatAt)} <span className="text-slate-400">({hbAgoSec}с назад)</span>
                  </dd>
                </div>
                <div className="rounded border border-slate-500/15 bg-slate-900/50 px-2 py-1.5">
                  <dt className="font-sans text-[10px] text-slate-500">Задержка / Канал</dt>
                  <dd className="text-emerald-300">
                    {connectionState === "CONNECTED" ? `${heartbeatRttMs} мс · #${heartbeatSeq}` : connectionState}
                  </dd>
                </div>
                <div className="rounded border border-slate-500/15 bg-slate-900/50 px-2 py-1.5">
                  <dt className="font-sans text-[10px] text-slate-500">Узел Windows / PID</dt>
                  <dd className="truncate text-slate-200">
                    {agent.host} · {agent.pid}
                  </dd>
                </div>
                <div className="rounded border border-slate-500/15 bg-slate-900/50 px-2 py-1.5">
                  <dt className="font-sans text-[10px] text-slate-500">Рабочий корень</dt>
                  <dd className="text-slate-200">{agent.rootPath}</dd>
                </div>
                <div className="rounded border border-slate-500/15 bg-slate-900/50 px-2 py-1.5">
                  <dt className="font-sans text-[10px] text-slate-500">Локальный ИИ (Ollama)</dt>
                  <dd className="text-emerald-200">
                    {agent.ollamaModel} · {agent.ollamaStatus}
                  </dd>
                </div>
                <div className="rounded border border-slate-500/15 bg-slate-900/50 px-2 py-1.5">
                  <dt className="font-sans text-[10px] text-slate-500">SQLite-память AETHER</dt>
                  <dd className="text-slate-200">
                    WAL · {agent.sqliteRecords} узлов
                  </dd>
                </div>
              </dl>

              {connectionState === "RECONNECTING" && agent.nextRetryInMs !== null && (
                <div className="mt-2 flex items-center gap-2 rounded border border-amber-300/35 bg-amber-400/10 px-2.5 py-1.5 text-[11px] text-amber-200">
                  <LoaderCircle size={13} className="animate-spin shrink-0" />
                  <span>
                    Попытка переподключения #{agent.reconnectAttempt} через {(agent.nextRetryInMs / 1000).toFixed(1)} с…
                  </span>
                </div>
              )}

              <div className="mt-2.5 flex items-center justify-between border-t border-slate-600/20 pt-2">
                <label className="flex cursor-pointer items-center gap-2 text-[11px] text-slate-300">
                  <input
                    type="checkbox"
                    checked={projectIn3D}
                    onChange={(e) => setProjectIn3D(e.target.checked)}
                    className="accent-emerald-400"
                  />
                  Отображать мост в 3D-среде
                </label>
                <button
                  type="button"
                  onClick={focusBridgeIn3D}
                  className="inline-flex items-center gap-1 rounded border border-emerald-400/35 bg-emerald-400/10 px-2 py-1 text-[11px] font-semibold text-emerald-200 hover:bg-emerald-400/20"
                >
                  <Waypoints size={12} /> Показать в 3D
                </button>
              </div>
            </div>

            {/* Resilience Testing Controls (Stage 5 & Stage 9) */}
            <div className="mb-3 rounded-lg border border-slate-400/15 bg-slate-950/40 p-2.5">
              <div className="mb-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
                Проверка отказоустойчивости (Этап 9)
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={simulateNetworkDrop}
                  disabled={connectionState === "REVOKED"}
                  className="inline-flex items-center justify-center gap-1 rounded border border-amber-300/30 bg-amber-400/10 px-2 py-1.5 text-[11px] font-semibold text-amber-200 hover:bg-amber-400/20 disabled:opacity-40"
                >
                  <WifiOff size={12} /> Обрыв связи (тест)
                </button>
                <button
                  type="button"
                  onClick={simulateAgentRestart}
                  disabled={connectionState === "REVOKED"}
                  className="inline-flex items-center justify-center gap-1 rounded border border-slate-400/30 bg-slate-300/10 px-2 py-1.5 text-[11px] font-semibold text-slate-200 hover:bg-slate-300/20 disabled:opacity-40"
                >
                  <RotateCcw size={12} /> Перезапуск агента
                </button>
              </div>
            </div>

            {/* Active & Queued Summary */}
            <div className="mb-3">
              <div className="mb-1.5 flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
                  Активные задачи ({activeTasks.length}) · Очередь ({queuedTasks.length})
                </span>
                <button type="button" onClick={() => setTab("tasks")} className="text-[11px] text-emerald-300 hover:underline">
                  Управление →
                </button>
              </div>
              {activeTasks.length === 0 && queuedTasks.length === 0 ? (
                <div className="rounded-md border border-slate-500/15 bg-slate-950/40 px-3 py-2 text-[11px] text-slate-400">
                  Очередь свободна. Поставьте длительную задачу или команду во вкладке «Очередь».
                </div>
              ) : (
                <ul className="space-y-1.5">
                  {[...activeTasks, ...queuedTasks].slice(0, 3).map((t) => {
                    const pct = t.checkpoint ? Math.round((t.checkpoint.completedStep / t.checkpoint.totalSteps) * 100) : 0;
                    return (
                      <li key={t.id} className="rounded-md border border-emerald-400/25 bg-slate-950/60 p-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate font-semibold text-slate-100">{t.title}</span>
                          <span className="font-mono text-[10px] text-emerald-300">{t.status}</span>
                        </div>
                        <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-slate-800">
                          <div className="h-full bg-emerald-400 transition-all" style={{ width: `${pct}%` }} />
                        </div>
                        {t.status === "AWAITING_APPROVAL" && (
                          <div className="mt-1.5 flex gap-1.5">
                            <button
                              type="button"
                              onClick={() => approveTask(t.id)}
                              className="rounded bg-emerald-300 px-2 py-0.5 text-[10px] font-bold text-slate-950"
                            >
                              Подтвердить
                            </button>
                            <button
                              type="button"
                              onClick={() => cancelTask(t.id)}
                              className="rounded border border-slate-500/40 px-2 py-0.5 text-[10px] text-slate-300"
                            >
                              Отклонить
                            </button>
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Recent Events Feed */}
            <div className="mb-3">
              <div className="mb-1.5 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
                <History size={11} /> Последние события ({events.length})
              </div>
              <ul className="space-y-1.5">
                {events.slice(0, 6).map((ev) => (
                  <li key={ev.seq} className="rounded-md border border-slate-500/15 bg-slate-950/50 px-2.5 py-1.5">
                    <div className="flex items-center justify-between gap-1 font-mono text-[9.5px] text-slate-400">
                      <span>
                        #{ev.seq} · {formatTime(ev.ts)} · {ev.actor}
                      </span>
                      <span className={cn("rounded border px-1", LEVEL_BADGE[ev.level])}>{ev.level}</span>
                    </div>
                    <div className="mt-0.5 text-[11px] leading-snug text-slate-200">{ev.detail}</div>
                  </li>
                ))}
              </ul>
            </div>

            {/* Errors Summary */}
            {errors.length > 0 && (
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.16em] text-rose-300">
                    <TriangleAlert size={11} /> Журнал ошибок и предупреждений ({errors.length})
                  </span>
                  <button type="button" onClick={clearErrors} className="text-[10px] text-slate-400 hover:text-slate-200">
                    Очистить
                  </button>
                </div>
                <ul className="space-y-1">
                  {errors.slice(0, 3).map((er) => (
                    <li key={er.id} className="rounded-md border border-rose-400/30 bg-rose-500/10 px-2.5 py-1.5 text-[11px]">
                      <div className="font-semibold text-rose-200">{er.title}</div>
                      <div className="text-[10.5px] text-rose-200/80">{er.detail}</div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </>
        )}

        {tab === "tasks" && (
          <>
            <div className="mb-3 rounded-lg border border-emerald-400/20 bg-slate-950/60 p-2.5">
              <div className="mb-2 text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-300">
                Task Engine · Постановка операций и MCP-команд
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    enqueueTask({
                      title: "Синхронизация SQLite ↔ Qwen3:8b (6 этапов)",
                      type: "long_pipeline",
                      level: "READ",
                      priority: 2,
                      source: "ChatGPT MCP",
                      target: "E:\\AETHER\\memory\\aether_memory.db",
                      totalSteps: 6,
                    })
                  }
                  className="flex items-center justify-center gap-1 rounded-md bg-emerald-300 px-2 py-1.5 text-[11px] font-bold text-slate-950 hover:bg-emerald-200"
                >
                  <Play size={12} /> Длительная задача
                </button>
                <button
                  type="button"
                  onClick={() =>
                    enqueueTask({
                      opId: "OP-FIXED-DEDUP-DEMO",
                      title: "Проверка идемпотентности (фиксированный opId)",
                      type: "sys_diagnostics",
                      level: "READ",
                      priority: 1,
                      source: "ChatGPT MCP",
                      target: "E:\\AETHER",
                    })
                  }
                  className="flex items-center justify-center gap-1 rounded-md border border-slate-400/30 bg-slate-300/10 px-2 py-1.5 text-[11px] font-semibold text-slate-200 hover:bg-slate-300/20"
                >
                  <KeyRound size={12} /> Тест защиты opId
                </button>
              </div>

              {/* Allowed command presets */}
              <div className="mt-2.5">
                <span className="mb-1 block text-[10px] font-semibold text-slate-400">
                  Разрешённые команды EXECUTE (белый список):
                </span>
                <div className="mb-2 flex flex-wrap gap-1">
                  {ALLOWED_CMD_PRESETS.map((p) => (
                    <button
                      key={p.cmd}
                      type="button"
                      onClick={() => setCustomCmd(p.cmd)}
                      className={cn(
                        "rounded border px-1.5 py-0.5 font-mono text-[10px]",
                        customCmd === p.cmd
                          ? "border-emerald-400/60 bg-emerald-400/15 text-emerald-200"
                          : "border-slate-500/25 text-slate-400 hover:text-slate-200",
                      )}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
                <div className="flex gap-1.5">
                  <input
                    value={customCmd}
                    onChange={(e) => setCustomCmd(e.target.value)}
                    placeholder="git status --short"
                    className="min-w-0 flex-1 rounded-md border border-slate-500/30 bg-slate-950 px-2 py-1 font-mono text-[11px] text-slate-100 outline-none focus:border-emerald-400/60"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      enqueueTask({
                        title: `Команда: ${customCmd}`,
                        type: "cmd_execute",
                        level: "EXECUTE",
                        priority: 1,
                        source: "ChatGPT MCP",
                        target: "E:\\AETHER",
                        commandOrContent: customCmd,
                      })
                    }
                    className="shrink-0 rounded-md border border-emerald-400/40 bg-emerald-400/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-200 hover:bg-emerald-400/25"
                  >
                    <Terminal size={12} className="inline mr-1" />
                    Выполнить
                  </button>
                </div>
                <div className="mt-1.5 flex gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      enqueueTask({
                        title: "Тест запрещённого автозапуска (schtasks)",
                        type: "cmd_execute",
                        level: "EXECUTE",
                        target: "E:\\AETHER",
                        commandOrContent: "schtasks /create /tn ArenaAuto /tr cmd.exe",
                      })
                    }
                    className="text-[10px] text-amber-300/90 hover:underline"
                  >
                    Проверить блокировку автозапуска
                  </button>
                  <span className="text-slate-600">·</span>
                  <button
                    type="button"
                    onClick={() =>
                      enqueueTask({
                        title: "Тест зависшей операции (таймаут 4.5с)",
                        type: "sys_diagnostics",
                        level: "READ",
                        target: "E:\\AETHER",
                        simulateHang: true,
                        preApproved: true,
                      })
                    }
                    className="text-[10px] text-slate-400 hover:underline"
                  >
                    Проверить детектор зависаний
                  </button>
                </div>
              </div>
            </div>

            {/* Full Queue & Execution History */}
            <div className="mb-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
              Очередь и журнал задач ({tasks.length})
            </div>
            {tasks.length === 0 ? (
              <p className="rounded-md border border-dashed border-slate-600/40 p-4 text-center text-[11px] text-slate-500">
                Задач пока нет. Запустите длительную операцию, чтобы проверить сохранение контрольных точек при обрыве или перезапуске.
              </p>
            ) : (
              <ul className="space-y-2">
                {tasks.map((t) => {
                  const pct = t.checkpoint ? Math.round((t.checkpoint.completedStep / t.checkpoint.totalSteps) * 100) : 0;
                  return (
                    <li key={t.id} className="rounded-lg border border-slate-400/20 bg-slate-950/60 p-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="truncate font-semibold text-slate-100">{t.title}</div>
                          <div className="mt-0.5 font-mono text-[9.5px] text-slate-400">
                            {t.id} · {t.opId} · P{t.priority} · {t.source}
                          </div>
                        </div>
                        <span className={cn("shrink-0 rounded border px-1.5 py-0.5 font-mono text-[9.5px]", LEVEL_BADGE[t.level])}>
                          {t.level} · {t.status}
                        </span>
                      </div>

                      {t.checkpoint && (
                        <div className="mt-2">
                          <div className="h-1.5 overflow-hidden rounded-full bg-slate-800">
                            <div
                              className={cn(
                                "h-full transition-all duration-300",
                                t.status === "FAILED" || t.status === "CANCELLED"
                                  ? "bg-rose-400"
                                  : t.status === "PAUSED_DISCONNECTED"
                                    ? "bg-amber-300"
                                    : "bg-emerald-400",
                              )}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <div className="mt-1 font-mono text-[10px] text-slate-400">{t.checkpoint.note}</div>
                        </div>
                      )}

                      {t.resultSummary && <p className="mt-1.5 text-[11px] text-emerald-200">{t.resultSummary}</p>}
                      {t.resultDetail && (
                        <pre className="ae-scroll mt-1 max-h-24 overflow-auto rounded border border-slate-600/25 bg-[#04070e] p-1.5 font-mono text-[10px] text-slate-300">
                          {t.resultDetail}
                        </pre>
                      )}
                      {t.error && <p className="mt-1.5 text-[11px] text-rose-300">{t.error}</p>}

                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {t.status === "AWAITING_APPROVAL" && (
                          <>
                            <button
                              type="button"
                              onClick={() => approveTask(t.id)}
                              className="inline-flex items-center gap-1 rounded bg-emerald-300 px-2.5 py-1 text-[11px] font-bold text-slate-950"
                            >
                              <Check size={12} /> Подтвердить запуск
                            </button>
                            <button
                              type="button"
                              onClick={() => cancelTask(t.id)}
                              className="rounded border border-rose-400/35 bg-rose-500/10 px-2 py-1 text-[11px] text-rose-200"
                            >
                              Отклонить
                            </button>
                          </>
                        )}
                        {(t.status === "RUNNING" || t.status === "QUEUED" || t.status === "PAUSED_DISCONNECTED") && (
                          <button
                            type="button"
                            onClick={() => cancelTask(t.id)}
                            className="rounded border border-slate-500/35 px-2 py-0.5 text-[10.5px] text-slate-300 hover:bg-slate-400/15"
                          >
                            Безопасная отмена
                          </button>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </>
        )}

        {tab === "workspace" && (
          <>
            <div className="mb-3 rounded-lg border border-emerald-400/20 bg-slate-950/60 p-2.5">
              <div className="mb-1 flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-300">
                  Разрешённые области Windows
                </span>
                <span className="font-mono text-[10px] text-slate-400">SHA-256 + .bak</span>
              </div>
              <p className="mb-2 text-[11px] text-slate-400">
                Доступ строго ограничен <code className="text-slate-200">E:\AETHER</code> и{" "}
                <code className="text-slate-200">E:\AETHER\workspace</code>. Перед любой записью создаётся резервная копия.
              </p>

              {/* File selector */}
              <div className="mb-2 space-y-1">
                {Object.values(files).map((f) => (
                  <button
                    key={f.path}
                    type="button"
                    onClick={() => setSelectedPath(f.path)}
                    className={cn(
                      "flex w-full items-center justify-between gap-2 rounded border px-2 py-1 text-left font-mono text-[10.5px]",
                      selectedPath === f.path
                        ? "border-emerald-400/50 bg-emerald-400/15 text-emerald-100"
                        : "border-slate-500/20 bg-slate-900/40 text-slate-300 hover:border-slate-400/40",
                    )}
                  >
                    <span className="truncate">{f.path}</span>
                    <span className="shrink-0 text-[9.5px] text-slate-400">{f.sizeBytes}B</span>
                  </button>
                ))}
              </div>

              <textarea
                value={editorText}
                onChange={(e) => setEditorText(e.target.value)}
                className="ae-scroll h-32 w-full rounded-md border border-slate-500/30 bg-[#04070f] p-2 font-mono text-[11px] leading-relaxed text-emerald-100 outline-none focus:border-emerald-400/60"
              />
              <div className="mt-1 font-mono text-[9.5px] text-slate-500">
                SHA-256: {files[selectedPath]?.sha256.slice(0, 28)}…
              </div>

              <div className="mt-2 flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    enqueueTask({
                      title: `Чтение ${selectedPath.split("\\").pop()}`,
                      type: "fs_read",
                      level: "READ",
                      target: selectedPath,
                    })
                  }
                  className="rounded border border-slate-400/30 bg-slate-300/10 px-2.5 py-1 text-[11px] font-semibold text-slate-200 hover:bg-slate-300/20"
                >
                  Прочитать (READ)
                </button>
                <button
                  type="button"
                  onClick={() =>
                    enqueueTask({
                      title: `Запись ${selectedPath.split("\\").pop()} (+ .bak)`,
                      type: "fs_write",
                      level: "WRITE",
                      target: selectedPath,
                      commandOrContent: editorText,
                    })
                  }
                  className="rounded bg-emerald-300 px-2.5 py-1 text-[11px] font-bold text-slate-950 hover:bg-emerald-200"
                >
                  Сохранить с .bak (WRITE)
                </button>
              </div>
            </div>

            {/* Security Path Jail Test */}
            <div className="mb-3 rounded-lg border border-slate-500/20 bg-slate-950/50 p-2.5">
              <div className="mb-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
                Проверка изоляции диска
              </div>
              <div className="flex gap-1.5">
                <input
                  value={customPath}
                  onChange={(e) => setCustomPath(e.target.value)}
                  placeholder="C:\Windows\System32\drivers\etc\hosts"
                  className="min-w-0 flex-1 rounded border border-slate-500/30 bg-slate-950 px-2 py-1 font-mono text-[10.5px] text-slate-200 outline-none"
                />
                <button
                  type="button"
                  onClick={() =>
                    enqueueTask({
                      title: `Запрос пути ${customPath || "C:\\Windows\\System32\\drivers\\etc\\hosts"}`,
                      type: "fs_read",
                      level: "READ",
                      source: "ChatGPT MCP",
                      target: customPath || "C:\\Windows\\System32\\drivers\\etc\\hosts",
                    })
                  }
                  className="shrink-0 rounded border border-amber-300/35 bg-amber-400/10 px-2 py-1 text-[10.5px] font-semibold text-amber-200 hover:bg-amber-400/20"
                >
                  Проверить путь
                </button>
              </div>
            </div>

            {/* Backups list */}
            <div>
              <div className="mb-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
                Резервные копии перед изменениями ({backups.length})
              </div>
              {backups.length === 0 ? (
                <p className="text-[11px] text-slate-500">
                  Измените и сохраните любой файл выше — здесь появится верифицированная `.bak`-копия.
                </p>
              ) : (
                <ul className="space-y-1.5">
                  {backups.map((b) => (
                    <li key={b.id} className="flex items-center justify-between gap-2 rounded border border-slate-500/20 bg-slate-950/50 px-2.5 py-1.5">
                      <div className="min-w-0">
                        <div className="truncate font-mono text-[10px] text-emerald-200">{b.backupPath}</div>
                        <div className="font-mono text-[9.5px] text-slate-500">
                          {formatTime(b.createdAt)} · sha256:{b.sha256.slice(0, 12)}…
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => restoreBackup(b.id)}
                        className="inline-flex shrink-0 items-center gap-1 rounded border border-slate-400/30 px-2 py-1 text-[10px] font-semibold text-slate-200 hover:bg-slate-300/15"
                      >
                        <Undo2 size={11} /> Откатить
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </>
        )}

        {tab === "security" && (
          <>
            {/* 3-Tier Permission Controls */}
            <div className="mb-3 rounded-lg border border-emerald-400/20 bg-slate-950/60 p-3">
              <div className="mb-2 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-300">
                <Lock size={11} /> Уровни разрешений (Минимальные привилегии)
              </div>

              <div className="space-y-2">
                {(
                  [
                    ["READ", "READ — Чтение и диагностика", "Чтение разрешённых файлов E:\\AETHER, Git status/diff, метрики"],
                    ["WRITE", "WRITE — Изменение файлов", "Создание и правка в E:\\AETHER с обязательным .bak"],
                    ["EXECUTE", "EXECUTE — Запуск команд", "Только белый список команд с контролем времени выполнения"],
                  ] as const
                ).map(([lvl, title, desc]) => (
                  <label key={lvl} className="flex cursor-pointer items-start justify-between gap-2 rounded border border-slate-500/20 bg-slate-900/40 p-2">
                    <div>
                      <div className="font-semibold text-slate-100">{title}</div>
                      <div className="text-[10.5px] text-slate-400">{desc}</div>
                    </div>
                    <input
                      type="checkbox"
                      checked={permissions[lvl]}
                      disabled={permissions.revoked}
                      onChange={(e) => setPermission({ [lvl]: e.target.checked })}
                      className="mt-1 accent-emerald-400"
                    />
                  </label>
                ))}

                <label className="flex cursor-pointer items-center justify-between gap-2 rounded border border-slate-500/15 px-2 py-1.5 text-[11px] text-slate-300">
                  <span>Требовать ручное подтверждение WRITE</span>
                  <input
                    type="checkbox"
                    checked={permissions.requireWriteConfirmation}
                    onChange={(e) => setPermission({ requireWriteConfirmation: e.target.checked })}
                    className="accent-emerald-400"
                  />
                </label>

                <label className="flex cursor-pointer items-center justify-between gap-2 rounded border border-slate-500/15 px-2 py-1.5 text-[11px] text-slate-300">
                  <span>Требовать подтверждение перед EXECUTE</span>
                  <input
                    type="checkbox"
                    checked={permissions.requireExecuteConfirmation}
                    onChange={(e) => setPermission({ requireExecuteConfirmation: e.target.checked })}
                    className="accent-emerald-400"
                  />
                </label>
              </div>
            </div>

            {/* Device Identity & Allowed Scopes */}
            <div className="mb-3 rounded-lg border border-slate-400/20 bg-slate-950/60 p-3">
              <div className="mb-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
                Ключ устройства и контур доступа
              </div>
              <div className="font-mono text-[10.5px] text-slate-300">
                <div>Device ID: {agent.deviceId}</div>
                <div className="truncate text-emerald-300">Ed25519: {agent.fingerprint}</div>
                <div>Шифрование: {agent.encryption}</div>
                <div>Автозапуск Windows: ОТКЛЮЧЁН (до согласования)</div>
              </div>
              <div className="mt-2 flex flex-wrap gap-1">
                {permissions.allowedRoots.map((r) => (
                  <span key={r} className="rounded border border-emerald-400/30 bg-emerald-400/10 px-1.5 py-0.5 font-mono text-[10px] text-emerald-200">
                    {r}
                  </span>
                ))}
              </div>
            </div>

            {/* Immediate Access Revocation Kill-Switch */}
            <div className="mb-3 rounded-lg border border-rose-400/35 bg-rose-500/[0.08] p-3">
              <div className="mb-1 flex items-center gap-1.5 text-xs font-bold text-rose-200">
                <ShieldAlert size={14} /> Экстренный отзыв доступа
              </div>
              <p className="mb-2 text-[11px] text-rose-200/80">
                Немедленно аннулирует сессионный ключ устройства, обрывает канал с ChatGPT/шлюзом и останавливает все активные задачи.
              </p>
              {permissions.revoked ? (
                <button
                  type="button"
                  onClick={reissueCredentials}
                  className="w-full rounded-md bg-emerald-300 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-emerald-200"
                >
                  Перевыпустить ключ Ed25519 (восстановить)
                </button>
              ) : confirmRevoke ? (
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmRevoke(false);
                      revokeAccess();
                    }}
                    className="flex-1 rounded-md bg-rose-500 py-1.5 text-xs font-bold text-white hover:bg-rose-400"
                  >
                    Подтверждаю отзыв доступа
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmRevoke(false)}
                    className="rounded-md border border-slate-400/30 px-3 py-1.5 text-xs text-slate-200"
                  >
                    Отмена
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmRevoke(true)}
                  className="w-full rounded-md border border-rose-400/50 bg-rose-500/20 py-1.5 text-xs font-bold text-rose-100 hover:bg-rose-500/30"
                >
                  Немедленно отозвать доступ
                </button>
              )}
            </div>
          </>
        )}

        {tab === "spec" && (
          <>
            <div className="mb-3 rounded-lg border border-emerald-400/25 bg-slate-950/60 p-3">
              <div className="mb-1 text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-300">
                Архитектура ARENA Bridge v1.0
              </div>
              <p className="text-[11px] leading-relaxed text-slate-300">
                Четырёхзвенный локальный мост без открытия входящих интернет-портов и без модификации основного ядра AETHER:
              </p>
              <ul className="mt-2 space-y-1.5 text-[11px] text-slate-300">
                <li>
                  <b className="text-emerald-300">1. ARENA Connector</b> (<code className="text-[10px]">connector.mjs</code>) — пользовательский процесс Windows, исходящий канал AES-256-GCM + Ed25519, песочница <code className="text-[10px]">E:\AETHER</code>, копии <code className="text-[10px]">.bak</code>.
                </li>
                <li>
                  <b className="text-emerald-300">2. AETHER Gateway</b> (<code className="text-[10px]">gateway.mjs</code>) — локальный API <code className="text-[10px]">127.0.0.1:4577</code>, проверка nonce/подписей, адаптеры Ollama (<code className="text-[10px]">qwen3:8b</code>) и SQLite.
                </li>
                <li>
                  <b className="text-emerald-300">3. ChatGPT MCP Interface</b> (<code className="text-[10px]">/mcp</code>) — JSON-RPC 2.0 инструменты чтения, записи, команд, статуса и возобновления задач.
                </li>
                <li>
                  <b className="text-emerald-300">4. Task Engine</b> (<code className="text-[10px]">sqlite-store.mjs</code>) — SQLite WAL очередь, приоритеты, контрольные точки, детектор зависаний и защита <code className="text-[10px]">opId</code>.
                </li>
              </ul>
            </div>

            <div className="mb-3">
              <div className="mb-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
                Результаты реальных автотестов прототипа (8/8 PASS)
              </div>
              <ul className="space-y-1.5">
                {VERIFIED_TEST_REPORT.map((r) => (
                  <li key={r.id} className="rounded-md border border-emerald-400/20 bg-slate-950/50 p-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-slate-100">
                        <span className="mr-1.5 font-mono text-[10px] text-emerald-300">{r.id}</span>
                        {r.title}
                      </span>
                      <span className="shrink-0 rounded bg-emerald-400/20 px-1.5 py-0.5 font-mono text-[9.5px] font-bold text-emerald-300">
                        PASS
                      </span>
                    </div>
                    <div className="mt-0.5 font-mono text-[10px] text-slate-400">{r.summary}</div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-lg border border-slate-400/20 bg-slate-950/60 p-3 text-[11px] leading-relaxed text-slate-300">
              <div className="mb-1 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-300">
                <GitBranch size={11} /> План безопасной интеграции в E:\AETHER
              </div>
              <ol className="list-decimal space-y-1 pl-4 text-slate-400">
                <li>Сделать полную резервную копию <code className="text-slate-200">E:\AETHER</code> и текущей SQLite-памяти.</li>
                <li>Разместить изолированный каталог <code className="text-slate-200">prototype/arena-bridge</code> рядом с AETHER без замены ядра.</li>
                <li>Запустить <code className="text-slate-200">start-isolated.mjs --root E:\AETHER</code> вручную и проверить связку с локальной Ollama (<code className="text-slate-200">qwen3:8b</code>).</li>
                <li>Подключить внешний TLS-туннель для удалённого MCP только после отдельного подтверждения пользователя (автозапуск отключён).</li>
              </ol>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
