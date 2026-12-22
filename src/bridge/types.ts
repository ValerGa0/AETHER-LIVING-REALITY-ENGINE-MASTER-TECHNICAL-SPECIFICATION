// ARENA — AETHER Persistent Connection Bridge v1.0 — TypeScript Domain Model

export type BridgeConnectionState = "CONNECTED" | "RECONNECTING" | "DISCONNECTED" | "REVOKED";

export type PermissionLevel = "READ" | "WRITE" | "EXECUTE";

export type BridgeTaskStatus =
  | "QUEUED"
  | "AWAITING_APPROVAL"
  | "RUNNING"
  | "PAUSED_DISCONNECTED"
  | "STALLED"
  | "COMPLETED"
  | "FAILED"
  | "CANCELLED";

export type BridgeTaskType =
  | "fs_read"
  | "fs_write"
  | "fs_list"
  | "fs_backup_restore"
  | "git_status"
  | "git_diff"
  | "cmd_execute"
  | "port_proc_check"
  | "sys_diagnostics"
  | "ollama_sync"
  | "long_pipeline";

export interface TaskCheckpoint {
  completedStep: number;
  totalSteps: number;
  note: string;
  updatedAt: number;
}

export interface BridgeTask {
  id: string;
  opId: string;
  title: string;
  type: BridgeTaskType;
  level: PermissionLevel;
  priority: 0 | 1 | 2; // 2 = HIGH, 1 = NORMAL, 0 = LOW
  status: BridgeTaskStatus;
  source: "ChatGPT MCP" | "AETHER UI" | "Task Engine";
  target: string;
  commandOrContent?: string;
  checkpoint: TaskCheckpoint | null;
  attempts: number;
  maxAttempts: number;
  timeoutMs: number;
  createdAt: number;
  startedAt: number | null;
  completedAt: number | null;
  resultSummary: string | null;
  resultDetail?: string;
  error: string | null;
}

export interface ScopedFile {
  path: string; // e.g. "E:\\AETHER\\workspace\\telemetry_config.json"
  content: string;
  sha256: string;
  updatedAt: number;
  sizeBytes: number;
}

export interface FileBackup {
  id: string;
  originalPath: string;
  backupPath: string;
  content: string;
  sha256: string;
  createdAt: number;
}

export interface BridgeAuditEvent {
  seq: number;
  ts: number;
  actor: "ARENA Connector" | "AETHER Gateway" | "ChatGPT MCP" | "Task Engine" | "Security Gate" | "Пользователь";
  level: PermissionLevel;
  action: string;
  opId?: string;
  status: "OK" | "WARN" | "DENIED" | "ERROR";
  detail: string;
  hash: string;
}

export interface BridgeErrorItem {
  id: string;
  ts: number;
  code: string;
  title: string;
  detail: string;
  opId?: string;
  resolved: boolean;
}

export interface BridgePermissions {
  READ: boolean;
  WRITE: boolean;
  EXECUTE: boolean;
  requireWriteConfirmation: boolean;
  requireExecuteConfirmation: boolean;
  allowedRoots: string[];
  allowedServices: string[];
  autostartEnabled: false; // Explicitly locked to false until separate approval
  revoked: boolean;
}

export interface LocalAgentStatus {
  agentName: string;
  deviceId: string;
  fingerprint: string;
  encryption: string;
  transportMode: "LIVE_LOCAL_GATEWAY" | "ISOLATED_PROTOTYPE";
  host: string;
  pid: number;
  rootPath: string;
  inboundPortsOpened: 0;
  uptimeSec: number;
  cpuLoadPct: number;
  ramUsedPct: number;
  reconnectAttempt: number;
  nextRetryInMs: number | null;
  totalReconnects: number;
  ollamaStatus: "ONLINE" | "STANDBY";
  ollamaModel: string;
  sqliteMemoryStatus: "WAL_SYNCED" | "ISOLATED";
  sqliteRecords: number;
}

export interface PacketSample {
  id: number;
  ts: number;
  direction: "OUT" | "IN";
  kind: "HEARTBEAT" | "MCP" | "READ" | "WRITE" | "EXECUTE" | "ALERT";
  rttMs: number;
  bytes: number;
}
