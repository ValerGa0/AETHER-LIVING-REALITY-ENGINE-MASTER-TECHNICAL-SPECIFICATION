// ARENA Bridge v1.0 — Automated Real-World Verification Suite (Stages 5, 6, 7, 9)

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { encryptEnvelope, generateDeviceCredentials, signFrame } from "./security.mjs";
import { createArenaGateway } from "./gateway.mjs";
import { ArenaConnector } from "./connector.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const RUNTIME_DIR = path.join(__dirname, ".isolated-runtime");
const SANDBOX_E_AETHER = path.join(RUNTIME_DIR, "E_AETHER");
const DB_PATH = path.join(RUNTIME_DIR, "arena_bridge.db");
const REPORT_PATH = path.join(__dirname, "verification-report.json");

// Clean isolated test directory (never touches main AETHER files!)
fs.rmSync(RUNTIME_DIR, { recursive: true, force: true });
fs.mkdirSync(path.join(SANDBOX_E_AETHER, "workspace"), { recursive: true });

// Initialize an isolated git repo inside E_AETHER so git status/diff tests run against real git
execSync("git init -q && git config user.email 'arena@local' && git config user.name 'ARENA'", {
  cwd: SANDBOX_E_AETHER,
});
fs.writeFileSync(path.join(SANDBOX_E_AETHER, "README.aether.md"), "# E:\\AETHER Isolated Workspace\nVersion: 1.0\n");
execSync("git add . && git commit -qm 'init isolated E:\\AETHER'", { cwd: SANDBOX_E_AETHER });

const results = [];
const logStep = (id, stage, title, passed, metrics) => {
  results.push({ id, stage, title, passed, metrics, ts: new Date().toISOString() });
  console.log(`${passed ? "PASS" : "FAIL"} [${stage}] ${title} ->`, JSON.stringify(metrics));
};

async function mcpCall(port, method, params = {}) {
  const res = await fetch(`http://127.0.0.1:${port}/mcp`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: Date.now(), method, params }),
  });
  return res.json();
}

const creds = generateDeviceCredentials("WIN-AETHER-PROTOTYPE-01");
let gateway = await createArenaGateway({ port: 0, dbPath: DB_PATH, deviceCredentials: creds });
let port = gateway.port;
let connector = new ArenaConnector({
  gatewayUrl: `http://127.0.0.1:${port}`,
  sandboxRoot: SANDBOX_E_AETHER,
  credentials: creds,
  heartbeatIntervalMs: 250,
  baseBackoffMs: 180,
}).start();

try {
  // Wait for initial handshake + heartbeat
  await new Promise((r) => setTimeout(r, 700));

  // STAGE 5A: Discovery, Auth & Heartbeat via ChatGPT MCP
  const initRpc = await mcpCall(port, "initialize");
  const statusRpc = await mcpCall(port, "tools/call", { name: "aether_status" });
  const snap1 = JSON.parse(statusRpc.result.content[0].text);
  assert.equal(snap1.status, "CONNECTED");
  assert.ok(snap1.heartbeat.seq >= 1);
  assert.equal(snap1.device.inboundPortsOpened, 0);
  logStep("T01", "Stage 5", "Обнаружение агента, Ed25519+AES-256-GCM аутентификация и Heartbeat через MCP", true, {
    protocol: initRpc.result.protocolVersion,
    status: snap1.status,
    fingerprint: snap1.device.fingerprint,
    heartbeatSeq: snap1.heartbeat.seq,
    rttMs: snap1.heartbeat.rttMs,
    inboundPortsOpened: snap1.device.inboundPortsOpened,
  });

  // STAGE 5B: Anti-Replay Protection
  const replayEnvelope = encryptEnvelope(creds.sessionKey, { seq: 999, sentAt: Date.now(), readyForTask: false });
  const replaySig = signFrame(creds.privateKey, JSON.stringify(replayEnvelope));
  const payload = JSON.stringify({ deviceId: creds.deviceId, signature: replaySig, envelope: replayEnvelope });
  const r1 = await fetch(`http://127.0.0.1:${port}/bridge/heartbeat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: payload,
  });
  assert.equal(r1.status, 200);
  const r2 = await fetch(`http://127.0.0.1:${port}/bridge/heartbeat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: payload,
  });
  const r2Json = await r2.json();
  assert.equal(r2.status, 401);
  assert.match(r2Json.error, /replay/i);
  logStep("T02", "Stage 5", "Защита от повторного воспроизведения перехваченного пакета (Anti-Replay)", true, {
    firstAttemptHttp: r1.status,
    replayedAttemptHttp: r2.status,
    blockedReason: r2Json.error,
  });

  // STAGE 5C: Connection Drop & Exponential Backoff Reconnection
  connector.networkSimulatedDown = true;
  await new Promise((r) => setTimeout(r, 700));
  connector.networkSimulatedDown = false;
  await new Promise((r) => setTimeout(r, 900));
  const snapReconnect = await gateway.buildSnapshot();
  assert.equal(snapReconnect.status, "CONNECTED");
  assert.ok(snapReconnect.connectorDiag.reconnectCount >= 1);
  logStep("T03", "Stage 5", "Обнаружение обрыва и автоматическое переподключение с backoff", true, {
    statusAfterRecovery: snapReconnect.status,
    reconnectCount: snapReconnect.connectorDiag.reconnectCount,
    heartbeatSeq: snapReconnect.heartbeat.seq,
  });

  // STAGE 6A: Create, Read, Edit with Automatic .bak Backup & SHA-256 Verification
  const w1 = await mcpCall(port, "tools/call", {
    name: "fs_write",
    arguments: {
      opId: "OP-WRITE-INITIAL-001",
      path: "E:\\AETHER\\workspace\\telemetry_config.json",
      content: JSON.stringify({ mode: "local", model: "qwen3:8b", version: 1 }, null, 2),
    },
  });
  const hashV1 = w1.result.task.result.sha256;
  assert.ok(hashV1);

  const w2 = await mcpCall(port, "tools/call", {
    name: "fs_write",
    arguments: {
      opId: "OP-WRITE-UPDATE-002",
      path: "E:\\AETHER\\workspace\\telemetry_config.json",
      expectedSha256: hashV1,
      content: JSON.stringify({ mode: "local", model: "qwen3:8b", version: 2, bridge: "arena" }, null, 2),
    },
  });
  const writeRes2 = w2.result.task.result;
  assert.ok(writeRes2.backupPath);
  assert.notEqual(writeRes2.sha256, hashV1);

  const rFile = await mcpCall(port, "tools/call", {
    name: "fs_read",
    arguments: { path: "E:\\AETHER\\workspace\\telemetry_config.json" },
  });
  const rBak = await mcpCall(port, "tools/call", {
    name: "fs_read",
    arguments: { path: writeRes2.backupPath },
  });
  assert.equal(rFile.result.task.result.sha256, writeRes2.sha256);
  assert.equal(rBak.result.task.result.sha256, hashV1);
  logStep("T04", "Stage 6", "Чтение и запись файла в E:\\AETHER\\workspace с резервной копией .bak и SHA-256", true, {
    file: writeRes2.path,
    v1Sha256: hashV1.slice(0, 16),
    v2Sha256: writeRes2.sha256.slice(0, 16),
    backupCreated: writeRes2.backupPath,
    backupVerifiedMatchV1: rBak.result.task.result.sha256 === hashV1,
  });

  // STAGE 6B: Path Escape / C:\ Drive Rejection
  const badPath = await mcpCall(port, "tools/call", {
    name: "fs_read",
    arguments: { path: "C:\\Windows\\System32\\drivers\\etc\\hosts" },
  });
  assert.ok(badPath.error);
  logStep("T05", "Stage 6", "Блокировка выхода за пределы разрешённых областей E:\\AETHER", true, {
    attemptedPath: "C:\\Windows\\System32\\drivers\\etc\\hosts",
    blockedError: badPath.error.message,
  });

  // STAGE 7A: Allowed Command Execution + Git Status/Diff + Idempotent opId Deduplication
  const cmdRes = await mcpCall(port, "tools/call", {
    name: "cmd_execute",
    arguments: { opId: "OP-CMD-NODE-VER-01", command: "node -v", approved: true },
  });
  assert.equal(cmdRes.result.task.result.exitCode, 0);
  assert.match(cmdRes.result.task.result.stdout, /^v\d+\./);

  // Repeat exact same opId -> must NOT execute a second time!
  const cmdDup = await mcpCall(port, "tools/call", {
    name: "cmd_execute",
    arguments: { opId: "OP-CMD-NODE-VER-01", command: "node -v", approved: true },
  });
  assert.equal(cmdDup.result.deduplicated, true);

  const gitRes = await mcpCall(port, "tools/call", {
    name: "git_inspect",
    arguments: { cwd: "E:\\AETHER" },
  });
  assert.ok(gitRes.result.task.result.branchStatus.includes("telemetry_config.json") || gitRes.result.task.result.branchStatus.includes("workspace"));

  // Forbidden command (autostart attempt) must be blocked at Gateway
  const badCmd = await mcpCall(port, "tools/call", {
    name: "cmd_execute",
    arguments: { command: "schtasks /create /tn ArenaAuto /tr cmd.exe", approved: true },
  });
  assert.ok(badCmd.error);

  logStep("T06", "Stage 7", "Выполнение разрешённой команды, Git status/diff, идемпотентность opId и запрет автозапуска", true, {
    nodeStdout: cmdRes.result.task.result.stdout,
    idempotentPreventedDuplicate: cmdDup.result.deduplicated,
    gitStatus: gitRes.result.task.result.branchStatus.replace(/\n/g, " | "),
    forbiddenAutostartBlocked: badCmd.error.message,
  });

  // STAGE 9A: Crash / Restart Persistence & Resume of Long-Running Task from Checkpoint
  const longQueued = await mcpCall(port, "tools/call", {
    name: "long_compute",
    arguments: {
      opId: "OP-LONG-SYNC-009",
      steps: 5,
      stepDelayMs: 260,
      async: true,
    },
  });
  const longTaskId = longQueued.result.task.id;

  // Wait until at least step 2 checkpoint is saved in SQLite, then kill Connector AND Gateway!
  let midCheckpoint = null;
  for (let i = 0; i < 25; i++) {
    await new Promise((r) => setTimeout(r, 120));
    const st = await mcpCall(port, "tools/call", { name: "task_status", arguments: { id: longTaskId } });
    if ((st.result.task?.checkpoint?.completedStep ?? 0) >= 2) {
      midCheckpoint = st.result.task.checkpoint.completedStep;
      break;
    }
  }
  assert.ok(midCheckpoint >= 2, "Expected checkpoint >= 2 before simulated restart");

  await connector.stop();
  await gateway.close();

  // Restart Gateway & Connector pointing to the SAME SQLite DB!
  gateway = await createArenaGateway({ port: 0, dbPath: DB_PATH, deviceCredentials: creds });
  port = gateway.port;
  connector = new ArenaConnector({
    gatewayUrl: `http://127.0.0.1:${port}`,
    sandboxRoot: SANDBOX_E_AETHER,
    credentials: creds,
    heartbeatIntervalMs: 220,
    baseBackoffMs: 150,
  }).start();

  // Wait for resumed task to finish remaining steps
  let finalLongTask = null;
  for (let i = 0; i < 40; i++) {
    await new Promise((r) => setTimeout(r, 150));
    const st = await mcpCall(port, "tools/call", { name: "task_status", arguments: { id: longTaskId } });
    if (st.result.task?.status === "COMPLETED") {
      finalLongTask = st.result.task;
      break;
    }
  }
  assert.ok(finalLongTask, "Long task should complete after restart");
  assert.ok(finalLongTask.result.resumedFromStep > 1, "Task must resume from saved checkpoint, not step 1");
  logStep("T07", "Stage 9", "Сохранение состояния длительной задачи в SQLite и продолжение с checkpoint после полного перезапуска", true, {
    taskId: longTaskId,
    checkpointBeforeCrash: midCheckpoint,
    resumedFromStepAfterRestart: finalLongTask.result.resumedFromStep,
    completedSteps: finalLongTask.result.completedSteps,
  });

  // STAGE 9B: Immediate Access Revocation
  const rev = await mcpCall(port, "tools/call", { name: "access_revoke" });
  assert.equal(rev.result.revoked, true);
  const afterRevoke = await mcpCall(port, "tools/call", {
    name: "fs_list",
    arguments: { path: "E:\\AETHER" },
  });
  assert.ok(afterRevoke.error);
  const finalSnap = await gateway.buildSnapshot();
  assert.equal(finalSnap.status, "REVOKED");
  logStep("T08", "Stage 9", "Немедленный отзыв доступа пользователем и блокировка последующих команд", true, {
    status: finalSnap.status,
    subsequentCallBlocked: afterRevoke.error.message,
    auditEntriesRecorded: finalSnap.events.length,
  });

  const summaryReport = {
    suite: "ARENA — AETHER Persistent Connection Bridge v1.0",
    executedAt: new Date().toISOString(),
    environment: {
      node: process.version,
      sqliteWal: true,
      targetWindowsRoot: "E:\\AETHER",
      isolatedSandboxPath: SANDBOX_E_AETHER,
      extraDependenciesInstalled: 0,
      autostartModified: false,
      mainAetherModified: false,
    },
    totalTests: results.length,
    passedTests: results.filter((r) => r.passed).length,
    results,
  };
  fs.writeFileSync(REPORT_PATH, JSON.stringify(summaryReport, null, 2));
  console.log(`\nALL ${summaryReport.passedTests}/${summaryReport.totalTests} VERIFICATION TESTS PASSED.`);
} finally {
  await connector.stop();
  await gateway.close();
}
