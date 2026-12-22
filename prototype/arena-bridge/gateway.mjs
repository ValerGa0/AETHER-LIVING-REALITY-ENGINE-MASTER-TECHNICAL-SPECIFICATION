// ARENA Bridge v1.0 — AETHER GATEWAY + TASK ENGINE + CHATGPT MCP SERVER
// Binds strictly to 127.0.0.1; accepts outbound signed+encrypted sessions from ARENA Connector.

import http from "node:http";
import crypto from "node:crypto";
import { decryptEnvelope, encryptEnvelope, LEVELS, ReplayGuard, validateCommand, verifyFrame } from "./security.mjs";
import { ArenaSqliteStore } from "./sqlite-store.mjs";

export async function createArenaGateway({
  port = 4577,
  dbPath,
  deviceCredentials,
  ollamaUrl = "http://127.0.0.1:11434",
}) {
  const store = new ArenaSqliteStore(dbPath);
  const replay = new ReplayGuard(30_000);

  // Recover any tasks that were interrupted before restart
  const recovered = await store.recoverInterruptedTasks();
  const savedPerms = await store.getKv("permissions", {
    READ: true,
    WRITE: true,
    EXECUTE: true,
    requireExecuteApproval: false,
    revoked: false,
  });

  const state = {
    startedAt: Date.now(),
    deviceId: deviceCredentials.deviceId,
    publicKey: deviceCredentials.publicKey,
    sessionKey: deviceCredentials.sessionKey,
    fingerprint: deviceCredentials.fingerprint,
    sessionToken: null,
    connectorOnline: false,
    lastHeartbeatAt: null,
    heartbeatSeq: 0,
    heartbeatRttMs: 0,
    connectorDiag: null,
    permissions: savedPerms,
    errors: [],
    ollama: { reachable: false, modelQwen3: false, detail: "Не проверялось" },
  };

  if (recovered.length > 0) {
    await store.appendAudit({
      actor: "Task Engine",
      level: "READ",
      action: "TASK_RECOVERY",
      status: "OK",
      detail: `Восстановлено незавершённых задач после перезапуска: ${recovered.length}`,
    });
  }

  async function probeLocalServices() {
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 900);
      const res = await fetch(`${ollamaUrl}/api/tags`, { signal: ctrl.signal });
      clearTimeout(timer);
      if (res.ok) {
        const json = await res.json();
        const models = (json.models ?? []).map((m) => m.name || "");
        const hasQwen = models.some((m) => /qwen3/i.test(m));
        state.ollama = {
          reachable: true,
          modelQwen3: hasQwen,
          detail: hasQwen ? "Ollama активна · qwen3:8b доступна" : `Ollama активна (${models.length} моделей)`,
        };
      }
    } catch {
      state.ollama = {
        reachable: false,
        modelQwen3: false,
        detail: "Локальный демон Ollama (127.0.0.1:11434) не запущен — ожидание",
      };
    }
  }
  await probeLocalServices();

  function recordError(code, message, opId = null) {
    const entry = { id: crypto.randomUUID().slice(0, 8), ts: Date.now(), code, message, opId };
    state.errors = [entry, ...state.errors].slice(0, 25);
    return entry;
  }

  // Watchdog: detectconnector heartbeat loss & hung tasks (timeout guard)
  const watchdog = setInterval(async () => {
    const now = Date.now();
    if (state.connectorOnline && state.lastHeartbeatAt && now - state.lastHeartbeatAt > 6500) {
      state.connectorOnline = false;
      recordError("HEARTBEAT_LOST", "Потерян heartbeat от ARENA Connector (> 6.5с)");
      await store.appendAudit({
        actor: "AETHER Gateway",
        level: "READ",
        action: "CONNECTION_LOST",
        status: "WARN",
        detail: "Связь с локальным агентом прервана — ожидание переподключения",
      });
    }

    const tasks = await store.listTasks(30);
    for (const t of tasks) {
      if (t.status === "RUNNING" && t.startedAt && now - t.startedAt > t.timeoutMs) {
        t.attempts += 1;
        if (t.attempts < t.maxAttempts) {
          t.status = "QUEUED";
          t.error = `Превышен лимит времени (${t.timeoutMs} мс) — повтор ${t.attempts}/${t.maxAttempts}`;
          await store.saveTask(t);
          recordError("TASK_STALLED_RETRY", t.error, t.opId);
          await store.appendAudit({
            actor: "Task Engine",
            level: t.level,
            action: "HUNG_TASK_RECOVERY",
            opId: t.opId,
            status: "WARN",
            detail: t.error,
          });
        } else {
          t.status = "FAILED";
          t.completedAt = now;
          t.error = `Задача остановлена по таймауту (${t.timeoutMs} мс) после ${t.attempts} попыток`;
          await store.saveTask(t);
          recordError("TASK_TIMEOUT", t.error, t.opId);
          await store.appendAudit({
            actor: "Task Engine",
            level: t.level,
            action: "TASK_TIMEOUT",
            opId: t.opId,
            status: "ERROR",
            detail: t.error,
          });
        }
      }
    }
  }, 1000);

  async function enqueueTask({
    opId = `OP-${crypto.randomUUID().slice(0, 12).toUpperCase()}`,
    level,
    type,
    priority = 1,
    payload = {},
    timeoutMs = 15000,
    approved = false,
  }) {
    if (state.permissions.revoked) {
      recordError("ACCESS_REVOKED", "Доступ отозван пользователем — постановка задач заблокирована", opId);
      await store.appendAudit({
        actor: "Security Gate",
        level,
        action: type,
        opId,
        status: "DENIED",
        detail: "Отклонено: ключи устройства отозваны",
      });
      throw new Error("Доступ к мосту отозван пользователем (REVOKED)");
    }

    // Idempotency protection: never re-run an already completed opId
    const done = await store.getCompletedOp(opId);
    if (done) {
      await store.appendAudit({
        actor: "Task Engine",
        level,
        action: "IDEMPOTENT_HIT",
        opId,
        status: "OK",
        detail: `Повторный вызов завершённой операции ${opId} предотвращён — возвращён сохранённый результат`,
      });
      return { deduplicated: true, opId, taskId: done.task_id, result: JSON.parse(done.result_json) };
    }

    if (!state.permissions[level]) {
      const msg = `Уровень разрешений ${level} отключён политикой безопасности`;
      recordError("PERMISSION_DENIED", msg, opId);
      await store.appendAudit({ actor: "Security Gate", level, action: type, opId, status: "DENIED", detail: msg });
      throw new Error(msg);
    }

    if (level === LEVELS.EXECUTE && type === "cmd_execute") {
      const check = validateCommand(payload.command);
      if (!check.ok) {
        recordError("CMD_BLOCKED", check.reason, opId);
        await store.appendAudit({
          actor: "Security Gate",
          level,
          action: "CMD_VALIDATE",
          opId,
          status: "DENIED",
          detail: check.reason,
        });
        throw new Error(check.reason);
      }
    }

    const needsApproval =
      level === LEVELS.EXECUTE && state.permissions.requireExecuteApproval && !approved;

    const task = {
      id: `TSK-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
      opId,
      level,
      type,
      priority,
      status: needsApproval ? "AWAITING_APPROVAL" : "QUEUED",
      payload,
      checkpoint: null,
      result: null,
      error: null,
      attempts: 0,
      maxAttempts: 3,
      timeoutMs,
      requiresApproval: needsApproval,
      approvedBy: approved ? "user-confirmed" : null,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      startedAt: null,
      completedAt: null,
    };
    await store.saveTask(task);
    await store.appendAudit({
      actor: "Task Engine",
      level,
      action: "TASK_ENQUEUED",
      opId,
      status: needsApproval ? "HOLD" : "OK",
      detail: `Задача ${task.id} (${type}) поставлена в очередь [приоритет ${priority}]`,
    });
    return { deduplicated: false, task };
  }

  async function waitForTask(taskId, waitMs = 12_000) {
    const deadline = Date.now() + waitMs;
    while (Date.now() < deadline) {
      const row = await store.query("SELECT * FROM tasks WHERE id = ?", [taskId], "get");
      const t = store.hydrateTask(row);
      if (!t) throw new Error("Задача не найдена");
      if (t.status === "COMPLETED") return t;
      if (t.status === "FAILED" || t.status === "CANCELLED") throw new Error(t.error || `Статус задачи: ${t.status}`);
      await new Promise((r) => setTimeout(r, 90));
    }
    const row = await store.query("SELECT * FROM tasks WHERE id = ?", [taskId], "get");
    return store.hydrateTask(row);
  }

  function verifyConnectorEnvelope(reqBody) {
    if (state.permissions.revoked) throw new Error("REVOKED: доступ устройства отозван");
    const { deviceId, signature, envelope } = reqBody;
    if (deviceId !== state.deviceId) throw new Error("Неизвестный идентификатор устройства");
    const canonical = JSON.stringify(envelope);
    if (!verifyFrame(state.publicKey, canonical, signature)) {
      recordError("AUTH_SIGNATURE_INVALID", "Неверная Ed25519-подпись пакета от агента");
      throw new Error("Неверная цифровая подпись устройства");
    }
    const opened = decryptEnvelope(state.sessionKey, envelope);
    const guard = replay.check(opened.nonce, opened.ts);
    if (!guard.ok) {
      recordError("REPLAY_DETECTED", guard.reason);
      throw new Error(guard.reason);
    }
    return opened.data;
  }

  function readJson(req) {
    return new Promise((resolve, reject) => {
      let raw = "";
      req.setEncoding("utf8");
      req.on("data", (c) => {
        raw += c;
        if (raw.length > 2_000_000) reject(new Error("Payload too large"));
      });
      req.on("end", () => {
        try {
          resolve(raw ? JSON.parse(raw) : {});
        } catch (e) {
          reject(e);
        }
      });
      req.on("error", reject);
    });
  }

  function sendJson(res, code, obj) {
    const body = JSON.stringify(obj);
    res.writeHead(code, {
      "Content-Type": "application/json; charset=utf-8",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type,Authorization",
    });
    res.end(body);
  }

  async function buildSnapshot() {
    const tasks = await store.listTasks(40);
    const audit = await store.getRecentAudit(35);
    const memoryNodes = await store.query("SELECT COUNT(*) as n FROM aether_memory_nodes", [], "get");
    return {
      status: state.permissions.revoked
        ? "REVOKED"
        : state.connectorOnline
          ? "CONNECTED"
          : "DISCONNECTED",
      gatewayUptimeMs: Date.now() - state.startedAt,
      device: {
        deviceId: state.deviceId,
        fingerprint: state.fingerprint,
        encryption: "AES-256-GCM + Ed25519",
        inboundPortsOpened: 0,
      },
      heartbeat: {
        lastAt: state.lastHeartbeatAt,
        seq: state.heartbeatSeq,
        rttMs: state.heartbeatRttMs,
      },
      connectorDiag: state.connectorDiag,
      ollama: state.ollama,
      sqliteMemoryCount: memoryNodes?.n ?? 0,
      permissions: state.permissions,
      activeTasks: tasks.filter((t) => t.status === "RUNNING"),
      queuedTasks: tasks.filter((t) => t.status === "QUEUED" || t.status === "AWAITING_APPROVAL"),
      recentTasks: tasks,
      events: audit,
      errors: state.errors,
    };
  }

  // MCP JSON-RPC 2.0 handler for ChatGPT Interface
  async function handleMcpRpc(rpc) {
    const { id, method, params = {} } = rpc;
    const ok = (result) => ({ jsonrpc: "2.0", id, result });
    const err = (code, message) => ({ jsonrpc: "2.0", id, error: { code, message } });

    try {
      if (method === "initialize") {
        return ok({
          protocolVersion: "2025-03-26",
          serverInfo: { name: "arena-aether-bridge", version: "1.0.0" },
          capabilities: { tools: { listChanged: false } },
        });
      }
      if (method === "tools/list") {
        return ok({
          tools: [
            { name: "aether_status", description: "Получить полный статус AETHER, агента, памяти SQLite, Ollama и очередей" },
            { name: "fs_read", description: "Безопасное чтение файла в E:\\AETHER" },
            { name: "fs_write", description: "Запись/редактирование файла в E:\\AETHER с резервной копией .bak и SHA-256" },
            { name: "fs_list", description: "Просмотр разрешённого каталога в E:\\AETHER" },
            { name: "git_inspect", description: "Выполнить git status / git diff в рабочем каталоге" },
            { name: "cmd_execute", description: "Выполнить разрешённую команду Windows/AETHER" },
            { name: "task_status", description: "Проверить статус или возобновить длительную задачу" },
            { name: "access_revoke", description: "Немедленно отозвать доступ локального агента" },
          ],
        });
      }
      if (method === "tools/call") {
        const { name, arguments: args = {} } = params;
        if (name === "aether_status") {
          return ok({ content: [{ type: "text", text: JSON.stringify(await buildSnapshot()) }] });
        }
        if (name === "access_revoke") {
          state.permissions.revoked = true;
          state.connectorOnline = false;
          state.sessionToken = null;
          await store.setKv("permissions", state.permissions);
          await store.appendAudit({
            actor: "ChatGPT / User",
            level: "EXECUTE",
            action: "ACCESS_REVOKED",
            status: "WARN",
            detail: "Доступ устройства немедленно отозван",
          });
          return ok({ revoked: true });
        }
        if (name === "task_status") {
          if (args.resumeUnfinished) {
            const rec = await store.recoverInterruptedTasks();
            return ok({ resumed: rec.length, tasks: await store.listTasks(20) });
          }
          const row = await store.query("SELECT * FROM tasks WHERE id = ? OR op_id = ?", [args.id ?? "", args.opId ?? ""], "get");
          return ok({ task: store.hydrateTask(row) });
        }

        const mapping = {
          fs_read: { level: LEVELS.READ, type: "fs_read" },
          fs_list: { level: LEVELS.READ, type: "fs_list" },
          fs_write: { level: LEVELS.WRITE, type: "fs_write" },
          git_inspect: { level: LEVELS.READ, type: "git_inspect" },
          cmd_execute: { level: LEVELS.EXECUTE, type: "cmd_execute" },
          long_compute: { level: LEVELS.EXECUTE, type: "long_compute" },
        }[name];

        if (!mapping) return err(-32601, `Неизвестный инструмент MCP: ${name}`);

        const queued = await enqueueTask({
          opId: args.opId,
          level: mapping.level,
          type: mapping.type,
          priority: args.priority ?? 1,
          payload: args,
          timeoutMs: args.timeoutMs ?? 15000,
          approved: Boolean(args.approved),
        });
        if (queued.deduplicated) {
          return ok({ deduplicated: true, opId: queued.opId, result: queued.result });
        }
        if (args.async) {
          return ok({ queued: true, task: queued.task });
        }
        const finished = await waitForTask(queued.task.id, args.waitMs ?? 10_000);
        return ok({ task: finished });
      }
      return err(-32601, `Method not found: ${method}`);
    } catch (e) {
      return err(-32000, e.message);
    }
  }

  const server = http.createServer(async (req, res) => {
    if (req.method === "OPTIONS") return sendJson(res, 200, { ok: true });
    const url = new URL(req.url || "/", `http://${req.headers.host || "127.0.0.1"}`);

    try {
      // --- Connector outbound channel ---
      if (req.method === "POST" && url.pathname === "/bridge/handshake") {
        const body = await readJson(req);
        const data = verifyConnectorEnvelope(body);
        state.sessionToken = crypto.randomBytes(24).toString("hex");
        state.connectorOnline = true;
        state.lastHeartbeatAt = Date.now();
        state.connectorDiag = data.diag ?? null;
        await store.appendAudit({
          actor: "ARENA Connector",
          level: "READ",
          action: "HANDSHAKE_OK",
          status: "OK",
          detail: `Аутентификация устройства ${state.deviceId} подтверждена (${state.fingerprint.slice(0, 12)}…)`,
        });
        const reply = encryptEnvelope(state.sessionKey, {
          sessionToken: state.sessionToken,
          serverTime: Date.now(),
        });
        return sendJson(res, 200, { ok: true, envelope: reply });
      }

      if (req.method === "POST" && url.pathname === "/bridge/heartbeat") {
        const body = await readJson(req);
        const data = verifyConnectorEnvelope(body);
        state.connectorOnline = true;
        state.lastHeartbeatAt = Date.now();
        state.heartbeatSeq = (data.seq ?? state.heartbeatSeq) + 1;
        state.heartbeatRttMs = Math.max(1, Date.now() - (data.sentAt ?? Date.now()));
        state.connectorDiag = data.diag ?? state.connectorDiag;

        // Dispatch next runnable task if connector is idle
        let assignedTask = null;
        if (data.readyForTask) {
          const next = await store.nextRunnableTask();
          if (next) {
            next.status = "RUNNING";
            next.startedAt = Date.now();
            next.attempts += 1;
            await store.saveTask(next);
            assignedTask = next;
          }
        }
        return sendJson(res, 200, {
          ok: true,
          envelope: encryptEnvelope(state.sessionKey, {
            ackSeq: state.heartbeatSeq,
            task: assignedTask,
          }),
        });
      }

      if (req.method === "POST" && url.pathname === "/bridge/report") {
        const body = await readJson(req);
        const data = verifyConnectorEnvelope(body);
        const row = await store.query("SELECT * FROM tasks WHERE id = ?", [data.taskId], "get");
        const task = store.hydrateTask(row);
        if (!task) return sendJson(res, 404, { ok: false, error: "Task not found" });

        if (data.status === "CHECKPOINT") {
          task.checkpoint = data.checkpoint;
          task.startedAt = Date.now(); // refresh watchdog timer on active progress
          await store.saveTask(task);
          return sendJson(res, 200, { ok: true });
        }

        if (data.status === "COMPLETED") {
          task.status = "COMPLETED";
          task.result = data.result;
          task.checkpoint = data.checkpoint ?? task.checkpoint;
          task.completedAt = Date.now();
          task.error = null;
          await store.saveTask(task);
          await store.recordCompletedOp(task.opId, task.id, data.result);
          await store.appendAudit({
            actor: "ARENA Connector",
            level: task.level,
            action: task.type.toUpperCase(),
            opId: task.opId,
            status: "OK",
            detail: data.summary || `Задача ${task.id} успешно выполнена`,
          });
          return sendJson(res, 200, { ok: true });
        }

        if (data.status === "FAILED") {
          if (data.transient && task.attempts < task.maxAttempts) {
            task.status = "QUEUED";
            task.error = `Временная ошибка (попытка ${task.attempts}/${task.maxAttempts}): ${data.error}`;
            await store.saveTask(task);
          } else {
            task.status = "FAILED";
            task.error = data.error || "Ошибка выполнения";
            task.completedAt = Date.now();
            await store.saveTask(task);
            recordError("TASK_EXEC_ERROR", task.error, task.opId);
            await store.appendAudit({
              actor: "ARENA Connector",
              level: task.level,
              action: task.type.toUpperCase(),
              opId: task.opId,
              status: "ERROR",
              detail: task.error,
            });
          }
          return sendJson(res, 200, { ok: true });
        }
      }

      // --- ChatGPT MCP endpoint ---
      if (req.method === "POST" && url.pathname === "/mcp") {
        const rpc = await readJson(req);
        return sendJson(res, 200, await handleMcpRpc(rpc));
      }

      // --- AETHER UI Local API ---
      if (req.method === "GET" && url.pathname === "/api/connection/status") {
        return sendJson(res, 200, await buildSnapshot());
      }

      if (req.method === "POST" && url.pathname === "/api/connection/permissions") {
        const patch = await readJson(req);
        state.permissions = { ...state.permissions, ...patch };
        if (state.permissions.revoked) state.connectorOnline = false;
        await store.setKv("permissions", state.permissions);
        await store.appendAudit({
          actor: "Пользователь AETHER",
          level: "EXECUTE",
          action: "PERMISSIONS_UPDATE",
          status: "OK",
          detail: `Обновлены разрешения: READ=${state.permissions.READ}, WRITE=${state.permissions.WRITE}, EXECUTE=${state.permissions.EXECUTE}, REVOKED=${state.permissions.revoked}`,
        });
        return sendJson(res, 200, await buildSnapshot());
      }

      if (req.method === "POST" && url.pathname === "/api/connection/approve") {
        const { taskId, approve } = await readJson(req);
        const row = await store.query("SELECT * FROM tasks WHERE id = ?", [taskId], "get");
        const task = store.hydrateTask(row);
        if (!task) return sendJson(res, 404, { error: "Task not found" });
        if (approve) {
          task.status = "QUEUED";
          task.requiresApproval = false;
          task.approvedBy = "user-ui";
          await store.saveTask(task);
          await store.appendAudit({
            actor: "Пользователь AETHER",
            level: task.level,
            action: "TASK_APPROVED",
            opId: task.opId,
            status: "OK",
            detail: `Подтверждено выполнение задачи ${task.id}`,
          });
        } else {
          task.status = "CANCELLED";
          task.error = "Отклонено пользователем";
          task.completedAt = Date.now();
          await store.saveTask(task);
        }
        return sendJson(res, 200, await buildSnapshot());
      }

      return sendJson(res, 404, { error: "Not found" });
    } catch (err) {
      return sendJson(res, 401, { ok: false, error: err.message });
    }
  });

  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(port, "127.0.0.1", resolve);
  });

  return {
    port: server.address().port,
    store,
    state,
    enqueueTask,
    handleMcpRpc,
    buildSnapshot,
    async close() {
      clearInterval(watchdog);
      await new Promise((r) => server.close(r));
      await store.close();
    },
  };
}
