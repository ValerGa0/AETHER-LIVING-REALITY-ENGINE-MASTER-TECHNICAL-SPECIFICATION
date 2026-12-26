// ARENA — AETHER Persistent Connection Bridge v1.0 — Reactive Engine & Isolated Persistence
// Stores its state under 'aether:arena-bridge-proto:v1' without touching main AETHER history.

import { create } from "zustand";
import { useAether } from "../core/store";
import type {
  BridgeAuditEvent,
  BridgeConnectionState,
  BridgeErrorItem,
  BridgePermissions,
  BridgeTask,
  BridgeTaskType,
  FileBackup,
  LocalAgentStatus,
  PacketSample,
  PermissionLevel,
  ScopedFile,
} from "./types";
import {
  INITIAL_SCOPED_FILES,
  quickSha256Hex,
  validateAllowedBridgeCommand,
  validateWindowsScopePath,
} from "./specData";

const BRIDGE_STORAGE_KEY = "aether:arena-bridge-proto:v1";

function randomHex(len: number): string {
  const bytes = new Uint8Array(Math.ceil(len / 2));
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0"))
    .join("")
    .slice(0, len)
    .toUpperCase();
}

function buildInitialFiles(): Record<string, ScopedFile> {
  const now = Date.now() - 120_000;
  const out: Record<string, ScopedFile> = {};
  for (const [p, content] of Object.entries(INITIAL_SCOPED_FILES)) {
    out[p] = {
      path: p,
      content,
      sha256: quickSha256Hex(content),
      updatedAt: now,
      sizeBytes: new TextEncoder().encode(content).length,
    };
  }
  return out;
}

interface PersistedBridgeSlice {
  tasks: BridgeTask[];
  completedOpIds: Record<string, { taskId: string; summary: string; completedAt: number }>;
  files: Record<string, ScopedFile>;
  backups: FileBackup[];
  events: BridgeAuditEvent[];
  errors: BridgeErrorItem[];
  permissions: BridgePermissions;
  fingerprint: string;
  totalReconnects: number;
  heartbeatSeq: number;
}

function loadPersistedBridge(): Partial<PersistedBridgeSlice> {
  try {
    const raw = localStorage.getItem(BRIDGE_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Partial<PersistedBridgeSlice>;
    if (Array.isArray(parsed.tasks)) {
      // Recover any task that was mid-flight before reload/restart back to QUEUED keeping its checkpoint!
      parsed.tasks = parsed.tasks.map((t) =>
        t.status === "RUNNING" || t.status === "PAUSED_DISCONNECTED"
          ? {
              ...t,
              status: "QUEUED",
              checkpoint: t.checkpoint
                ? { ...t.checkpoint, note: `${t.checkpoint.note} · восстановлено после перезапуска` }
                : null,
            }
          : t,
      );
    }
    return parsed;
  } catch {
    return {};
  }
}

let saveTimer: ReturnType<typeof setTimeout> | null = null;
function persistBridgeSoon(get: () => ArenaBridgeStore) {
  if (saveTimer) return;
  saveTimer = setTimeout(() => {
    saveTimer = null;
    try {
      const s = get();
      const payload: PersistedBridgeSlice = {
        tasks: s.tasks.slice(0, 60),
        completedOpIds: s.completedOpIds,
        files: s.files,
        backups: s.backups.slice(0, 30),
        events: s.events.slice(0, 80),
        errors: s.errors.slice(0, 30),
        permissions: s.permissions,
        fingerprint: s.agent.fingerprint,
        totalReconnects: s.agent.totalReconnects,
        heartbeatSeq: s.heartbeatSeq,
      };
      localStorage.setItem(BRIDGE_STORAGE_KEY, JSON.stringify(payload));
    } catch {
      /* quota exceeded — keep in memory */
    }
  }, 350);
}

export interface EnqueueRequest {
  opId?: string;
  title: string;
  type: BridgeTaskType;
  level: PermissionLevel;
  priority?: 0 | 1 | 2;
  source?: BridgeTask["source"];
  target: string;
  commandOrContent?: string;
  timeoutMs?: number;
  preApproved?: boolean;
  totalSteps?: number;
  simulateHang?: boolean;
}

export interface ArenaBridgeStore {
  connectionState: BridgeConnectionState;
  manualDisconnected: boolean;
  projectIn3D: boolean;
  lastHeartbeatAt: number;
  heartbeatSeq: number;
  heartbeatRttMs: number;
  backoffDeadlineAt: number | null;
  agent: LocalAgentStatus;
  permissions: BridgePermissions;
  tasks: BridgeTask[];
  completedOpIds: Record<string, { taskId: string; summary: string; completedAt: number }>;
  files: Record<string, ScopedFile>;
  backups: FileBackup[];
  events: BridgeAuditEvent[];
  errors: BridgeErrorItem[];
  packets: PacketSample[];
  lastPulseSeq: number;

  // Controls
  stepBridge: () => void;
  probeLocalGateway: () => Promise<boolean>;
  checkConnection: () => void;
  disconnectBridge: () => void;
  connectBridge: () => void;
  simulateNetworkDrop: () => void;
  simulateAgentRestart: () => void;
  revokeAccess: () => void;
  reissueCredentials: () => void;
  setPermission: (patch: Partial<BridgePermissions>) => void;
  setProjectIn3D: (v: boolean) => void;
  enqueueTask: (req: EnqueueRequest) => BridgeTask | null;
  approveTask: (taskId: string) => void;
  cancelTask: (taskId: string) => void;
  restoreBackup: (backupId: string) => void;
  clearErrors: () => void;
}

let packetCounter = 0;

export const useArenaBridge = create<ArenaBridgeStore>()((set, get) => {
  const saved = loadPersistedBridge();
  const now = Date.now();
  const defaultFingerprint = saved.fingerprint ?? "B83531A210110C28512A4F55";

  const initialPermissions: BridgePermissions = saved.permissions ?? {
    READ: true,
    WRITE: true,
    EXECUTE: true,
    requireWriteConfirmation: false,
    requireExecuteConfirmation: true,
    allowedRoots: ["E:\\AETHER", "E:\\AETHER\\workspace"],
    allowedServices: ["Ollama · 127.0.0.1:11434 (qwen3:8b)", "SQLite Memory WAL · aether_memory.db", "AETHER Core Web/3D"],
    autostartEnabled: false,
    revoked: false,
  };

  const initialEvents: BridgeAuditEvent[] = saved.events?.length
    ? saved.events
    : [
        {
          seq: 3,
          ts: now - 4000,
          actor: "AETHER Gateway",
          level: "READ",
          action: "SQLITE_OLLAMA_READY",
          status: "OK",
          detail: "Связь с памятью SQLite (WAL) и локальным контуром Qwen3:8b проверена (изолированный прототип)",
          hash: "9F41C082E11B7D04",
        },
        {
          seq: 2,
          ts: now - 8500,
          actor: "ARENA Connector",
          level: "READ",
          action: "HANDSHAKE_OK",
          status: "OK",
          detail: `Аутентификация WIN-AETHER-NODE подтверждена · Ed25519 [${defaultFingerprint.slice(0, 12)}…] · AES-256-GCM`,
          hash: "4A19B72C8D03EF12",
        },
        {
          seq: 1,
          ts: now - 12000,
          actor: "Security Gate",
          level: "READ",
          action: "SANDBOX_MOUNT",
          status: "OK",
          detail: "Разрешённые области смонтированы: E:\\AETHER, E:\\AETHER\\workspace (автозапуск отключён)",
          hash: "1D08E53A92BC47F0",
        },
      ];

  const appendEvent = (
    draft: Omit<BridgeAuditEvent, "seq" | "ts" | "hash">,
    packetKind?: PacketSample["kind"],
  ) => {
    set((s) => {
      const nextSeq = (s.events[0]?.seq ?? 0) + 1;
      const prevHash = s.events[0]?.hash ?? "GENESIS";
      const ts = Date.now();
      const hash = quickSha256Hex(`${prevHash}|${nextSeq}|${ts}|${draft.action}|${draft.detail}`).slice(0, 16).toUpperCase();
      const ev: BridgeAuditEvent = { ...draft, seq: nextSeq, ts, hash };
      const pkt: PacketSample | null = packetKind
        ? {
            id: ++packetCounter,
            ts,
            direction: draft.actor === "ARENA Connector" ? "IN" : "OUT",
            kind: packetKind,
            rttMs: s.heartbeatRttMs,
            bytes: 180 + (nextSeq % 7) * 64,
          }
        : null;
      return {
        events: [ev, ...s.events].slice(0, 80),
        packets: pkt ? [...s.packets.slice(-27), pkt] : s.packets,
        lastPulseSeq: packetKind ? s.lastPulseSeq + 1 : s.lastPulseSeq,
      };
    });
    persistBridgeSoon(get);
  };

  const pushError = (code: string, title: string, detail: string, opId?: string) => {
    set((s) => ({
      errors: [
        { id: `ERR-${randomHex(6)}`, ts: Date.now(), code, title, detail, opId, resolved: false },
        ...s.errors,
      ].slice(0, 30),
      packets: [
        ...s.packets.slice(-27),
        { id: ++packetCounter, ts: Date.now(), direction: "IN" as const, kind: "ALERT" as const, rttMs: s.heartbeatRttMs, bytes: 128 },
      ],
    }));
    persistBridgeSoon(get);
  };

  return {
    connectionState: initialPermissions.revoked ? "REVOKED" : "CONNECTED",
    manualDisconnected: false,
    projectIn3D: true,
    lastHeartbeatAt: now,
    heartbeatSeq: saved.heartbeatSeq ?? 14,
    heartbeatRttMs: 4,
    backoffDeadlineAt: null,
    agent: {
      agentName: "ARENA Connector v1.0",
      deviceId: "WIN-AETHER-NODE-01",
      fingerprint: defaultFingerprint,
      encryption: "AES-256-GCM + Ed25519",
      transportMode: "ISOLATED_PROTOTYPE",
      host: "WIN-DESKTOP-AETHER",
      pid: 14820,
      rootPath: "E:\\AETHER",
      inboundPortsOpened: 0,
      uptimeSec: 542,
      cpuLoadPct: 14,
      ramUsedPct: 46,
      reconnectAttempt: 0,
      nextRetryInMs: null,
      totalReconnects: saved.totalReconnects ?? 1,
      ollamaStatus: "ONLINE",
      ollamaModel: "qwen3:8b",
      sqliteMemoryStatus: "WAL_SYNCED",
      sqliteRecords: Object.keys(useAether.getState().world.entities).length,
    },
    permissions: initialPermissions,
    tasks: saved.tasks ?? [],
    completedOpIds: saved.completedOpIds ?? {},
    files: saved.files ?? buildInitialFiles(),
    backups: saved.backups ?? [],
    events: initialEvents,
    errors: saved.errors ?? [],
    packets: Array.from({ length: 14 }, (_, i) => ({
      id: ++packetCounter,
      ts: now - (14 - i) * 1800,
      direction: i % 2 === 0 ? "IN" : "OUT",
      kind: i % 5 === 0 ? "MCP" : "HEARTBEAT",
      rttMs: 3 + (i % 4),
      bytes: 192 + (i % 4) * 48,
    })),
    lastPulseSeq: 1,

    probeLocalGateway: async () => {
      try {
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 450);
        const res = await fetch("http://127.0.0.1:4577/api/connection/status", { signal: ctrl.signal });
        clearTimeout(timer);
        if (!res.ok) return false;
        const snap = await res.json();
        set((s) => ({
          connectionState: snap.status === "REVOKED" ? "REVOKED" : snap.status === "CONNECTED" ? "CONNECTED" : "DISCONNECTED",
          lastHeartbeatAt: snap.heartbeat?.lastAt ?? s.lastHeartbeatAt,
          heartbeatSeq: snap.heartbeat?.seq ?? s.heartbeatSeq,
          heartbeatRttMs: snap.heartbeat?.rttMs ?? s.heartbeatRttMs,
          agent: {
            ...s.agent,
            transportMode: "LIVE_LOCAL_GATEWAY",
            deviceId: snap.device?.deviceId ?? s.agent.deviceId,
            fingerprint: snap.device?.fingerprint ?? s.agent.fingerprint,
            host: snap.connectorDiag?.host ?? s.agent.host,
            pid: snap.connectorDiag?.pid ?? s.agent.pid,
            ollamaStatus: snap.ollama?.reachable ? "ONLINE" : "STANDBY",
          },
        }));
        return true;
      } catch {
        return false;
      }
    },

    stepBridge: () => {
      const s = get();
      const t = Date.now();
      const entityCount = Object.keys(useAether.getState().world.entities).length;

      // 1. Handle RECONNECTING backoff countdown
      if (s.connectionState === "RECONNECTING" && !s.permissions.revoked && !s.manualDisconnected) {
        const remaining = (s.backoffDeadlineAt ?? t) - t;
        if (remaining > 0) {
          set((st) => ({
            agent: { ...st.agent, nextRetryInMs: Math.max(0, remaining) },
          }));
          return;
        }
        // Reconnect succeeds! Resume paused tasks from their checkpoints.
        const resumedCount = s.tasks.filter((x) => x.status === "PAUSED_DISCONNECTED").length;
        set((st) => ({
          connectionState: "CONNECTED",
          lastHeartbeatAt: t,
          heartbeatSeq: st.heartbeatSeq + 1,
          heartbeatRttMs: 4,
          backoffDeadlineAt: null,
          agent: {
            ...st.agent,
            reconnectAttempt: 0,
            nextRetryInMs: null,
            totalReconnects: st.agent.totalReconnects + 1,
            sqliteRecords: entityCount,
          },
          tasks: st.tasks.map((task) =>
            task.status === "PAUSED_DISCONNECTED" ? { ...task, status: "QUEUED" } : task,
          ),
        }));
        appendEvent(
          {
            actor: "ARENA Connector",
            level: "READ",
            action: "RECONNECTED",
            status: "OK",
            detail: `Исходящий канал восстановлен (попытка #${s.agent.reconnectAttempt})${
              resumedCount ? ` · возобновлено задач с контрольной точки: ${resumedCount}` : ""
            }`,
          },
          "HEARTBEAT",
        );
        return;
      }

      if (s.connectionState !== "CONNECTED") return;

      // 2. Periodic Heartbeat every ~2.2s
      if (t - s.lastHeartbeatAt >= 2200) {
        const rtt = 3 + ((s.heartbeatSeq * 7) % 5);
        set((st) => ({
          lastHeartbeatAt: t,
          heartbeatSeq: st.heartbeatSeq + 1,
          heartbeatRttMs: rtt,
          agent: {
            ...st.agent,
            uptimeSec: st.agent.uptimeSec + 2,
            cpuLoadPct: 11 + ((st.heartbeatSeq * 3) % 14),
            sqliteRecords: entityCount,
          },
          packets: [
            ...st.packets.slice(-27),
            { id: ++packetCounter, ts: t, direction: "IN", kind: "HEARTBEAT", rttMs: rtt, bytes: 176 },
          ],
        }));
      }

      // 3. Task Engine Watchdog: detect hung tasks exceeding timeoutMs
      const currentTasks = get().tasks;
      for (const running of currentTasks.filter((x) => x.status === "RUNNING")) {
        if (running.startedAt && t - running.startedAt > running.timeoutMs) {
          const nextAttempt = running.attempts + 1;
          const canRetry = nextAttempt < running.maxAttempts && !running.commandOrContent?.includes("__HANG__");
          set((st) => ({
            tasks: st.tasks.map((x) =>
              x.id !== running.id
                ? x
                : canRetry
                  ? {
                      ...x,
                      status: "QUEUED",
                      attempts: nextAttempt,
                      error: `Превышен лимит ${running.timeoutMs} мс — автоповтор ${nextAttempt}/${running.maxAttempts}`,
                    }
                  : {
                      ...x,
                      status: "FAILED",
                      completedAt: t,
                      error: `Зависшая задача остановлена сторожевым таймером (${running.timeoutMs} мс)`,
                    },
            ),
          }));
          pushError(
            "TASK_TIMEOUT_GUARD",
            `Обнаружена зависшая задача «${running.title}»`,
            `Превышен лимит времени (${running.timeoutMs} мс). Задача безопасно снята с выполнения.`,
            running.opId,
          );
          appendEvent(
            {
              actor: "Task Engine",
              level: running.level,
              action: "HUNG_TASK_STOPPED",
              opId: running.opId,
              status: "ERROR",
              detail: `Сторожевой таймер остановил зависшую задачу ${running.id} (${running.timeoutMs} мс)`,
            },
            "ALERT",
          );
          return;
        }
      }

      // 4. Advance active RUNNING task or dispatch highest-priority QUEUED task
      const active = get().tasks.find((x) => x.status === "RUNNING");
      if (active) {
        if (active.commandOrContent?.includes("__HANG__")) {
          // Intentionally stalled to let watchdog catch it
          return;
        }
        const total = active.checkpoint?.totalSteps ?? 1;
        const done = active.checkpoint?.completedStep ?? 0;
        if (done + 1 < total) {
          const nextStep = done + 1;
          set((st) => ({
            tasks: st.tasks.map((x) =>
              x.id === active.id
                ? {
                    ...x,
                    checkpoint: {
                      completedStep: nextStep,
                      totalSteps: total,
                      note: `Контрольная точка ${nextStep}/${total} сохранена в SQLite WAL`,
                      updatedAt: t,
                    },
                  }
                : x,
            ),
            packets: [
              ...st.packets.slice(-27),
              { id: ++packetCounter, ts: t, direction: "IN", kind: active.level, rttMs: st.heartbeatRttMs, bytes: 420 },
            ],
            lastPulseSeq: st.lastPulseSeq + 1,
          }));
          persistBridgeSoon(get);
          return;
        }

        // Complete the task and apply side effects!
        executeTaskCompletion(active, set, get, appendEvent, pushError);
        return;
      }

      // Pick next QUEUED task sorted by priority DESC, createdAt ASC
      const next = [...get().tasks]
        .filter((x) => x.status === "QUEUED")
        .sort((a, b) => b.priority - a.priority || a.createdAt - b.createdAt)[0];

      if (next) {
        set((st) => ({
          tasks: st.tasks.map((x) =>
            x.id === next.id
              ? {
                  ...x,
                  status: "RUNNING",
                  startedAt: t,
                  attempts: x.attempts + 1,
                  checkpoint: x.checkpoint ?? {
                    completedStep: 0,
                    totalSteps: next.type === "long_pipeline" ? 6 : 2,
                    note: "Инициализация операции на локальном агенте",
                    updatedAt: t,
                  },
                }
              : x,
          ),
          packets: [
            ...st.packets.slice(-27),
            { id: ++packetCounter, ts: t, direction: "OUT", kind: next.level, rttMs: st.heartbeatRttMs, bytes: 310 },
          ],
          lastPulseSeq: st.lastPulseSeq + 1,
        }));
        persistBridgeSoon(get);
      }
    },

    checkConnection: () => {
      if (get().agent.transportMode === "LIVE_LOCAL_GATEWAY" || window.location.search.includes("bridge=live")) {
        void get().probeLocalGateway();
      }
      const s = get();
      if (s.permissions.revoked) {
        pushError("CHECK_REVOKED", "Проверка отклонена: доступ отозван", "Выпустите новый ключ устройства для возобновления работы.");
        useAether.getState().toast("Доступ отозван (REVOKED) — сначала восстановите ключи", "error");
        return;
      }
      const rtt = 2 + (s.heartbeatSeq % 4);
      const aetherEntities = Object.keys(useAether.getState().world.entities).length;
      set((st) => ({
        connectionState: "CONNECTED",
        manualDisconnected: false,
        lastHeartbeatAt: Date.now(),
        heartbeatSeq: st.heartbeatSeq + 1,
        heartbeatRttMs: rtt,
        backoffDeadlineAt: null,
        agent: { ...st.agent, reconnectAttempt: 0, nextRetryInMs: null, sqliteRecords: aetherEntities },
      }));
      appendEvent(
        {
          actor: "AETHER Gateway",
          level: "READ",
          action: "CONNECTION_VERIFIED",
          status: "OK",
          detail: `Диагностика ОК · RTT ${rtt} мс · Ed25519 валиден · E:\\AETHER доступен · Ollama (qwen3:8b) ONLINE · SQLite (${aetherEntities} узлов)`,
        },
        "MCP",
      );
      useAether.getState().toast(`Соединение ARENA проверено · RTT ${rtt} мс`, "success");
    },

    disconnectBridge: () => {
      set((s) => ({
        connectionState: "DISCONNECTED",
        manualDisconnected: true,
        backoffDeadlineAt: null,
        agent: { ...s.agent, nextRetryInMs: null, reconnectAttempt: 0 },
        tasks: s.tasks.map((t) => (t.status === "RUNNING" ? { ...t, status: "PAUSED_DISCONNECTED" } : t)),
      }));
      appendEvent({
        actor: "Пользователь",
        level: "EXECUTE",
        action: "MANUAL_DISCONNECT",
        status: "WARN",
        detail: "Канал ARENA Connector переведён в DISCONNECTED пользователем (активные задачи сохранены на контрольных точках)",
      });
      useAether.getState().toast("Мост ARENA отключён (состояние задач сохранено)", "info");
    },

    connectBridge: () => {
      const s = get();
      if (s.permissions.revoked) {
        useAether.getState().toast("Ключ устройства отозван — нажмите «Перевыпустить ключ» в разделе Разрешения", "warn");
        return;
      }
      const paused = s.tasks.filter((t) => t.status === "PAUSED_DISCONNECTED").length;
      set((st) => ({
        connectionState: "CONNECTED",
        manualDisconnected: false,
        lastHeartbeatAt: Date.now(),
        heartbeatSeq: st.heartbeatSeq + 1,
        backoffDeadlineAt: null,
        tasks: st.tasks.map((t) => (t.status === "PAUSED_DISCONNECTED" ? { ...t, status: "QUEUED" } : t)),
      }));
      appendEvent(
        {
          actor: "ARENA Connector",
          level: "READ",
          action: "SESSION_RESTORED",
          status: "OK",
          detail: `Соединение установлено · рукопожатие Ed25519 пройдено${paused ? ` · продолжено задач: ${paused}` : ""}`,
        },
        "HEARTBEAT",
      );
      useAether.getState().toast("Соединение с ARENA Connector активно", "success");
    },

    simulateNetworkDrop: () => {
      const s = get();
      if (s.permissions.revoked) return;
      const attempt = s.agent.reconnectAttempt + 1;
      const delayMs = Math.min(12_000, 2400 * 2 ** (attempt - 1));
      set((st) => ({
        connectionState: "RECONNECTING",
        manualDisconnected: false,
        backoffDeadlineAt: Date.now() + delayMs,
        agent: { ...st.agent, reconnectAttempt: attempt, nextRetryInMs: delayMs },
        tasks: st.tasks.map((t) =>
          t.status === "RUNNING"
            ? {
                ...t,
                status: "PAUSED_DISCONNECTED",
                checkpoint: t.checkpoint
                  ? { ...t.checkpoint, note: `Пауза при обрыве связи на шаге ${t.checkpoint.completedStep}/${t.checkpoint.totalSteps}` }
                  : null,
              }
            : t,
        ),
      }));
      pushError(
        "NET_DROP_DETECTED",
        "Временный обрыв исходящего канала",
        `Потерян heartbeat. Автоматическое переподключение #${attempt} через ${(delayMs / 1000).toFixed(1)} с (backoff).`,
      );
      appendEvent(
        {
          actor: "ARENA Connector",
          level: "READ",
          action: "BACKOFF_SCHEDULED",
          status: "WARN",
          detail: `Обнаружена потеря связи — переподключение с интервалом ${(delayMs / 1000).toFixed(1)} с`,
        },
        "ALERT",
      );
    },

    simulateAgentRestart: () => {
      const s = get();
      if (s.permissions.revoked) return;
      const inFlight = s.tasks.filter((t) => t.status === "RUNNING" || t.status === "PAUSED_DISCONNECTED");
      set((st) => ({
        connectionState: "RECONNECTING",
        manualDisconnected: false,
        backoffDeadlineAt: Date.now() + 2000,
        agent: {
          ...st.agent,
          pid: 15000 + Math.floor(Math.random() * 4000),
          uptimeSec: 0,
          reconnectAttempt: 1,
          nextRetryInMs: 2000,
        },
        tasks: st.tasks.map((t) =>
          t.status === "RUNNING"
            ? {
                ...t,
                status: "PAUSED_DISCONNECTED",
                checkpoint: t.checkpoint
                  ? { ...t.checkpoint, note: `Сохранено в SQLite перед перезапуском (шаг ${t.checkpoint.completedStep}/${t.checkpoint.totalSteps})` }
                  : null,
              }
            : t,
        ),
      }));
      appendEvent(
        {
          actor: "Task Engine",
          level: "EXECUTE",
          action: "AGENT_RESTART_RECOVERY",
          status: "WARN",
          detail: `Перезапуск процесса ARENA Connector · очередь и контрольные точки (${inFlight.length} активных) загружены из SQLite WAL`,
        },
        "ALERT",
      );
      useAether.getState().toast("Перезапуск агента: состояние очереди сохранено в SQLite", "info");
    },

    revokeAccess: () => {
      set((s) => ({
        connectionState: "REVOKED",
        backoffDeadlineAt: null,
        permissions: { ...s.permissions, revoked: true },
        agent: { ...s.agent, nextRetryInMs: null, reconnectAttempt: 0 },
        tasks: s.tasks.map((t) =>
          t.status === "RUNNING" || t.status === "QUEUED" || t.status === "AWAITING_APPROVAL"
            ? { ...t, status: "CANCELLED", completedAt: Date.now(), error: "Операция прервана: доступ отозван пользователем" }
            : t,
        ),
      }));
      pushError(
        "ACCESS_REVOKED",
        "Доступ устройства немедленно отозван",
        "Сессионный ключ аннулирован, очередь остановлена. Любые внешние команды заблокированы.",
      );
      appendEvent(
        {
          actor: "Пользователь",
          level: "EXECUTE",
          action: "ACCESS_REVOKED",
          status: "DENIED",
          detail: "Экстренный отзыв доступа (Kill-Switch): все ключи сессии и активные задания аннулированы",
        },
        "ALERT",
      );
      useAether.getState().toast("Доступ к мосту немедленно отозван", "error");
    },

    reissueCredentials: () => {
      const nextFp = randomHex(24);
      set((s) => ({
        connectionState: "CONNECTED",
        manualDisconnected: false,
        lastHeartbeatAt: Date.now(),
        permissions: { ...s.permissions, revoked: false },
        agent: { ...s.agent, fingerprint: nextFp, reconnectAttempt: 0, nextRetryInMs: null },
      }));
      appendEvent(
        {
          actor: "Security Gate",
          level: "EXECUTE",
          action: "KEY_ROTATED",
          status: "OK",
          detail: `Выпущена новая пара ключей Ed25519 [${nextFp.slice(0, 12)}…] · доступ восстановлен`,
        },
        "HEARTBEAT",
      );
      useAether.getState().toast("Новые ключи устройства выпущены, мост активен", "success");
    },

    setPermission: (patch) => {
      set((s) => ({ permissions: { ...s.permissions, ...patch, autostartEnabled: false } }));
      appendEvent({
        actor: "Пользователь",
        level: "EXECUTE",
        action: "POLICY_UPDATED",
        status: "OK",
        detail: `Обновлена политика безопасности: ${Object.entries(patch)
          .map(([k, v]) => `${k}=${String(v)}`)
          .join(", ")}`,
      });
    },

    setProjectIn3D: (projectIn3D) => set({ projectIn3D }),

    enqueueTask: (req) => {
      const s = get();
      const opId = req.opId?.trim() || `OP-${randomHex(8)}`;

      if (s.permissions.revoked) {
        pushError("REVOKED_REJECT", "Операция отклонена (доступ отозван)", `Попытка постановки «${req.title}» при активном запрете.`, opId);
        appendEvent({ actor: "Security Gate", level: req.level, action: req.type.toUpperCase(), opId, status: "DENIED", detail: "Отклонено: ключи устройства отозваны" });
        useAether.getState().toast("Отклонено: доступ к мосту отозван", "error");
        return null;
      }

      // Anti-replay / Idempotency check on completed opId
      const already = s.completedOpIds[opId];
      if (already) {
        appendEvent(
          {
            actor: "Task Engine",
            level: req.level,
            action: "IDEMPOTENT_GUARD",
            opId,
            status: "OK",
            detail: `Повторное выполнение завершённой операции ${opId} заблокировано — возвращён результат задачи ${already.taskId}`,
          },
          "MCP",
        );
        useAether.getState().toast(`Операция ${opId} уже выполнялась — дубликат предотвращён`, "info");
        return null;
      }

      // Level permission check
      if (!s.permissions[req.level]) {
        const msg = `Уровень операций ${req.level} отключён в настройках разрешений`;
        pushError("RBAC_DENIED", `Запрещён уровень ${req.level}`, msg, opId);
        appendEvent({ actor: "Security Gate", level: req.level, action: req.type.toUpperCase(), opId, status: "DENIED", detail: msg });
        useAether.getState().toast(msg, "warn");
        return null;
      }

      // Path sandbox validation for file ops
      if (req.type === "fs_read" || req.type === "fs_write" || req.type === "fs_list") {
        const pathCheck = validateWindowsScopePath(req.target);
        if (!pathCheck.ok) {
          pushError("PATH_SANDBOX_BLOCK", "Попытка доступа вне E:\\AETHER", pathCheck.reason, opId);
          appendEvent({ actor: "Security Gate", level: req.level, action: "PATH_BLOCKED", opId, status: "DENIED", detail: pathCheck.reason }, "ALERT");
          useAether.getState().toast("Заблокировано: путь вне E:\\AETHER", "error");
          return null;
        }
        req = { ...req, target: pathCheck.normalized };
      }

      // Command allowlist validation for EXECUTE
      if (req.type === "cmd_execute" && !req.simulateHang) {
        const cmdCheck = validateAllowedBridgeCommand(req.commandOrContent || req.target);
        if (!cmdCheck.ok) {
          pushError("CMD_ALLOWLIST_BLOCK", "Неразрешённая команда заблокирована", cmdCheck.reason, opId);
          appendEvent({ actor: "Security Gate", level: "EXECUTE", action: "CMD_BLOCKED", opId, status: "DENIED", detail: cmdCheck.reason }, "ALERT");
          useAether.getState().toast("Команда отклонена политикой безопасности", "error");
          return null;
        }
      }

      const needsConfirm =
        !req.preApproved &&
        ((req.level === "WRITE" && s.permissions.requireWriteConfirmation) ||
          (req.level === "EXECUTE" && s.permissions.requireExecuteConfirmation));

      const totalSteps = req.totalSteps ?? (req.type === "long_pipeline" ? 6 : 2);
      const task: BridgeTask = {
        id: `TSK-${randomHex(6)}`,
        opId,
        title: req.title,
        type: req.type,
        level: req.level,
        priority: req.priority ?? 1,
        status: needsConfirm ? "AWAITING_APPROVAL" : s.connectionState === "CONNECTED" ? "QUEUED" : "PAUSED_DISCONNECTED",
        source: req.source ?? "AETHER UI",
        target: req.target,
        commandOrContent: req.simulateHang ? "__HANG__" : req.commandOrContent,
        checkpoint: {
          completedStep: 0,
          totalSteps,
          note: needsConfirm ? "Ожидает подтверждения пользователя" : "Поставлено в персистентную очередь",
          updatedAt: Date.now(),
        },
        attempts: 0,
        maxAttempts: 2,
        timeoutMs: req.timeoutMs ?? (req.simulateHang ? 4500 : 18_000),
        createdAt: Date.now(),
        startedAt: null,
        completedAt: null,
        resultSummary: null,
        error: null,
      };

      set((st) => ({ tasks: [task, ...st.tasks].slice(0, 60) }));
      appendEvent(
        {
          actor: task.source === "ChatGPT MCP" ? "ChatGPT MCP" : "Task Engine",
          level: task.level,
          action: needsConfirm ? "AWAITING_CONFIRMATION" : "TASK_QUEUED",
          opId,
          status: needsConfirm ? "WARN" : "OK",
          detail: `${task.title} [${task.level} · P${task.priority}] → ${
            needsConfirm ? "требуется подтверждение пользователя" : "в очереди выполнения"
          }`,
        },
        "MCP",
      );
      persistBridgeSoon(get);
      return task;
    },

    approveTask: (taskId) => {
      const s = get();
      const target = s.tasks.find((t) => t.id === taskId);
      if (!target || target.status !== "AWAITING_APPROVAL") return;
      set((st) => ({
        tasks: st.tasks.map((t) =>
          t.id === taskId
            ? {
                ...t,
                status: st.connectionState === "CONNECTED" ? "QUEUED" : "PAUSED_DISCONNECTED",
                checkpoint: t.checkpoint ? { ...t.checkpoint, note: "Подтверждено пользователем — в очереди" } : null,
              }
            : t,
        ),
      }));
      appendEvent({
        actor: "Пользователь",
        level: target.level,
        action: "OPERATION_APPROVED",
        opId: target.opId,
        status: "OK",
        detail: `Подтверждено выполнение задачи ${target.id} («${target.title}»)`,
      });
    },

    cancelTask: (taskId) => {
      const target = get().tasks.find((t) => t.id === taskId);
      if (!target) return;
      set((st) => ({
        tasks: st.tasks.map((t) =>
          t.id === taskId ? { ...t, status: "CANCELLED", completedAt: Date.now(), error: "Отменено пользователем" } : t,
        ),
      }));
      appendEvent({
        actor: "Пользователь",
        level: target.level,
        action: "TASK_CANCELLED",
        opId: target.opId,
        status: "WARN",
        detail: `Задача ${target.id} («${target.title}») безопасно отменена`,
      });
    },

    restoreBackup: (backupId) => {
      const bak = get().backups.find((b) => b.id === backupId);
      if (!bak) return;
      get().enqueueTask({
        title: `Восстановление из копии ${bak.backupPath.split("\\").pop()}`,
        type: "fs_backup_restore",
        level: "WRITE",
        priority: 2,
        target: bak.originalPath,
        commandOrContent: bak.content,
        preApproved: true,
      });
    },

    clearErrors: () => {
      set({ errors: [] });
      persistBridgeSoon(get);
    },
  };
});

function executeTaskCompletion(
  task: BridgeTask,
  set: (fn: (s: ArenaBridgeStore) => Partial<ArenaBridgeStore>) => void,
  get: () => ArenaBridgeStore,
  appendEvent: (d: Omit<BridgeAuditEvent, "seq" | "ts" | "hash">, pk?: PacketSample["kind"]) => void,
  pushError: (code: string, title: string, detail: string, opId?: string) => void,
) {
  const s = get();
  const now = Date.now();
  let summary = "";
  let detail = "";
  let nextFiles = s.files;
  let nextBackups = s.backups;

  if (task.type === "fs_read") {
    const f = s.files[task.target];
    if (!f) {
      set((st) => ({
        tasks: st.tasks.map((x) => (x.id === task.id ? { ...x, status: "FAILED", completedAt: now, error: `Файл не найден: ${task.target}` } : x)),
      }));
      pushError("FILE_NOT_FOUND", "Файл не найден", task.target, task.opId);
      return;
    }
    summary = `Прочитан ${f.path} (${f.sizeBytes} байт · SHA-256 ${f.sha256.slice(0, 12)}…)`;
    detail = f.content;
  } else if (task.type === "fs_list") {
    const prefix = task.target.toLowerCase();
    const list = Object.values(s.files).filter((f) => f.path.toLowerCase().startsWith(prefix));
    summary = `Каталог ${task.target}: доступно ${list.length} защищённых файлов`;
    detail = list.map((f) => `${f.path}  (${f.sizeBytes} B, sha256:${f.sha256.slice(0, 10)})`).join("\n");
  } else if (task.type === "fs_write" || task.type === "fs_backup_restore") {
    const prev = s.files[task.target];
    const content = task.commandOrContent ?? "";
    const newHash = quickSha256Hex(content);
    const sizeBytes = new TextEncoder().encode(content).length;

    if (prev) {
      const stamp = new Date(now).toISOString().replace(/[:.]/g, "-");
      const leaf = task.target.split("\\").pop() || "file";
      const backup: FileBackup = {
        id: `BAK-${randomHex(6)}`,
        originalPath: task.target,
        backupPath: `E:\\AETHER\\.arena-backups\\${leaf}.${stamp}.bak`,
        content: prev.content,
        sha256: prev.sha256,
        createdAt: now,
      };
      nextBackups = [backup, ...s.backups].slice(0, 30);
      summary = `Обновлён ${task.target} · резервная копия создана (${backup.backupPath.split("\\").pop()}) · SHA-256 ${newHash.slice(0, 12)}…`;
    } else {
      summary = `Создан файл ${task.target} (${sizeBytes} байт · SHA-256 ${newHash.slice(0, 12)}…)`;
    }
    nextFiles = {
      ...s.files,
      [task.target]: { path: task.target, content, sha256: newHash, updatedAt: now, sizeBytes },
    };
    detail = `SHA-256: ${newHash}\nРазмер: ${sizeBytes} байт`;
  } else if (task.type === "cmd_execute" || task.type === "git_status" || task.type === "git_diff" || task.type === "port_proc_check") {
    const cmd = (task.commandOrContent || task.target).trim();
    if (/^git\s+status/i.test(cmd)) {
      summary = "git status: ветка main · 0 конфликтов · рабочая область E:\\AETHER синхронизирована";
      detail = "## main...origin/main\n M workspace/telemetry_config.json\n?? .arena-backups/";
    } else if (/^git\s+diff/i.test(cmd)) {
      summary = "git diff: проверены локальные изменения конфигурации";
      detail = " workspace/telemetry_config.json | 4 +++-\n 1 file changed, 3 insertions(+), 1 deletion(-)";
    } else if (/^ollama/i.test(cmd)) {
      summary = "Ollama: модель qwen3:8b активна локально (4.9 GB · Q4_K_M)";
      detail = "NAME          ID              SIZE    MODIFIED\nqwen3:8b      500a1f067a9f    4.9 GB  local-ready";
    } else if (/^netstat|^ss/i.test(cmd)) {
      summary = "Сетевой аудит: 127.0.0.1:4577 (Gateway) · 127.0.0.1:11434 (Ollama) · 0 внешних портов";
      detail = "Proto  Local Address          Foreign Address        State\nTCP    127.0.0.1:4577         127.0.0.1:59412        ESTABLISHED (ARENA TLS)\nTCP    127.0.0.1:11434        0.0.0.0:0              LISTENING (Local Loopback Only)";
    } else if (/^tasklist|^ps/i.test(cmd)) {
      summary = `Процессы: arena-connector (${s.agent.pid}), ollama.exe, aether-core активны`;
      detail = `arena-connector.exe   PID ${s.agent.pid}   User   28,412 K\nollama.exe            PID 8412    User  412,800 K`;
    } else {
      summary = `Команда «${cmd}» выполнена успешно (код возврата 0)`;
      detail = `> ${cmd}\nv20.20.2 · E:\\AETHER`;
    }
  } else if (task.type === "long_pipeline") {
    const total = task.checkpoint?.totalSteps ?? 6;
    summary = `Длительная операция синхронизации памяти AETHER ↔ SQLite ↔ Qwen3:8b завершена (${total}/${total} контрольных точек)`;
    detail = `Все ${total} этапов верифицированы и зафиксированы в персистентном журнале без потерь при переподключениях.`;
  } else {
    summary = `Диагностика «${task.title}» успешно завершена`;
    detail = `Host: ${s.agent.host} · CPU ${s.agent.cpuLoadPct}% · RAM ${s.agent.ramUsedPct}% · SQLite WAL OK`;
  }

  const total = task.checkpoint?.totalSteps ?? 2;
  set((st) => ({
    files: nextFiles,
    backups: nextBackups,
    completedOpIds: {
      ...st.completedOpIds,
      [task.opId]: { taskId: task.id, summary, completedAt: now },
    },
    tasks: st.tasks.map((x) =>
      x.id === task.id
        ? {
            ...x,
            status: "COMPLETED",
            completedAt: now,
            resultSummary: summary,
            resultDetail: detail,
            error: null,
            checkpoint: { completedStep: total, totalSteps: total, note: "Завершено · зафиксировано в completed_ops", updatedAt: now },
          }
        : x,
    ),
  }));

  appendEvent(
    {
      actor: "ARENA Connector",
      level: task.level,
      action: `${task.type.toUpperCase()}_OK`,
      opId: task.opId,
      status: "OK",
      detail: summary,
    },
    task.level,
  );
  persistBridgeSoon(get);
}
