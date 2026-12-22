// ARENA Bridge v1.0 — ARENA CONNECTOR (User-Space Outbound Agent)
// Zero inbound ports, zero autostart hooks, defense-in-depth path & command validation.

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { decryptEnvelope, encryptEnvelope, PathSandbox, sha256, signFrame, validateCommand } from "./security.mjs";

const execFileAsync = promisify(execFile);

export class ArenaConnector {
  constructor({
    gatewayUrl,
    sandboxRoot,
    credentials,
    heartbeatIntervalMs = 800,
    baseBackoffMs = 250,
    maxBackoffMs = 15_000,
  }) {
    this.gatewayUrl = gatewayUrl.replace(/\/$/, "");
    this.sandbox = new PathSandbox(sandboxRoot);
    this.credentials = credentials;
    this.heartbeatIntervalMs = heartbeatIntervalMs;
    this.baseBackoffMs = baseBackoffMs;
    this.maxBackoffMs = maxBackoffMs;

    this.connected = false;
    this.stopped = false;
    this.networkSimulatedDown = false;
    this.backoffAttempt = 0;
    this.reconnectCount = 0;
    this.seq = 0;
    this.busy = false;
    this.loopPromise = null;

    fs.mkdirSync(path.join(this.sandbox.sandboxRoot, "workspace"), { recursive: true });
    fs.mkdirSync(path.join(this.sandbox.sandboxRoot, ".arena-backups"), { recursive: true });
  }

  collectDiagnostics() {
    const totalMem = os.totalmem();
    const freeMem = os.freemem();
    return {
      pid: process.pid,
      host: os.hostname(),
      platform: `${os.platform()} ${os.release()}`,
      targetRoot: "E:\\AETHER",
      mappedRoot: this.sandbox.sandboxRoot,
      uptimeSec: Math.round(process.uptime()),
      memoryUsedPct: Math.round(((totalMem - freeMem) / totalMem) * 100),
      cpuCores: os.cpus().length,
      reconnectCount: this.reconnectCount,
      inboundPorts: [],
      autostartEnabled: false,
    };
  }

  async sendSigned(endpoint, payload) {
    if (this.networkSimulatedDown) {
      throw new Error("SIMULATED_NET_DROP: исходящий канал временно недоступен");
    }
    const envelope = encryptEnvelope(this.credentials.sessionKey, payload);
    const canonical = JSON.stringify(envelope);
    const signature = signFrame(this.credentials.privateKey, canonical);

    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 4000);
    try {
      const res = await fetch(`${this.gatewayUrl}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          deviceId: this.credentials.deviceId,
          signature,
          envelope,
        }),
        signal: ctrl.signal,
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        throw new Error(json.error || `HTTP ${res.status}`);
      }
      return json.envelope ? decryptEnvelope(this.credentials.sessionKey, json.envelope).data : json;
    } finally {
      clearTimeout(timer);
    }
  }

  async executeTask(task) {
    this.busy = true;
    try {
      const { type, payload = {} } = task;
      let result;
      let summary = "";

      if (type === "fs_list") {
        const target = this.sandbox.resolveSafe(payload.path || "E:\\AETHER");
        const entries = fs.readdirSync(target.hostPath, { withFileTypes: true }).map((d) => {
          const full = path.join(target.hostPath, d.name);
          const st = fs.statSync(full);
          return {
            name: d.name,
            kind: d.isDirectory() ? "dir" : "file",
            size: st.size,
            mtimeMs: Math.round(st.mtimeMs),
          };
        });
        result = { path: target.logicalPath, entries };
        summary = `Просмотрен каталог ${target.logicalPath} (${entries.length} элементов)`;
      } else if (type === "fs_read") {
        const target = this.sandbox.resolveSafe(payload.path);
        const buf = fs.readFileSync(target.hostPath);
        const hash = sha256(buf);
        result = {
          path: target.logicalPath,
          content: buf.toString("utf8"),
          sha256: hash,
          bytes: buf.length,
        };
        summary = `Прочитан файл ${target.logicalPath} (${buf.length} байт, sha256=${hash.slice(0, 12)}…)`;
      } else if (type === "fs_write") {
        const target = this.sandbox.resolveSafe(payload.path);
        fs.mkdirSync(path.dirname(target.hostPath), { recursive: true });

        let backupLogicalPath = null;
        let previousHash = null;
        if (fs.existsSync(target.hostPath)) {
          const prevBuf = fs.readFileSync(target.hostPath);
          previousHash = sha256(prevBuf);
          if (payload.expectedSha256 && payload.expectedSha256 !== previousHash) {
            throw new Error(
              `Конфликт целостности файла: ожидался SHA-256 ${payload.expectedSha256.slice(0, 12)}, найден ${previousHash.slice(0, 12)}`,
            );
          }
          const stamp = new Date().toISOString().replace(/[:.]/g, "-");
          const safeName = target.relative.replace(/[\\/]/g, "__") || "file";
          const bakName = `${safeName}.${stamp}.bak`;
          const bakHost = path.join(this.sandbox.sandboxRoot, ".arena-backups", bakName);
          fs.copyFileSync(target.hostPath, bakHost);
          backupLogicalPath = `E:\\AETHER\\.arena-backups\\${bakName}`;
        }

        const contentBuf = Buffer.from(String(payload.content ?? ""), "utf8");
        const tmpFile = `${target.hostPath}.arena-tmp-${process.pid}`;
        fs.writeFileSync(tmpFile, contentBuf);
        fs.renameSync(tmpFile, target.hostPath);

        const verifyBuf = fs.readFileSync(target.hostPath);
        const newHash = sha256(verifyBuf);
        if (newHash !== sha256(contentBuf)) {
          throw new Error("Ошибка контроля целостности после записи");
        }
        result = {
          path: target.logicalPath,
          bytes: verifyBuf.length,
          previousSha256: previousHash,
          sha256: newHash,
          backupPath: backupLogicalPath,
        };
        summary = `Записан ${target.logicalPath} (${verifyBuf.length} байт, sha256=${newHash.slice(0, 12)}…${backupLogicalPath ? `, backup=${backupLogicalPath}` : ""})`;
      } else if (type === "git_inspect") {
        const cwd = payload.cwd ? this.sandbox.resolveSafe(payload.cwd).hostPath : process.cwd();
        const statusOut = await execFileAsync("git", ["status", "--short", "--branch"], { cwd, timeout: 5000 });
        const diffOut = await execFileAsync("git", ["diff", "--stat"], { cwd, timeout: 5000 });
        result = {
          branchStatus: statusOut.stdout.trim(),
          diffStat: diffOut.stdout.trim(),
        };
        summary = `Git диагностика выполнена (${result.branchStatus.split("\n")[0] || "clean"})`;
      } else if (type === "cmd_execute") {
        const check = validateCommand(payload.command);
        if (!check.ok) throw new Error(check.reason);
        const parts = String(payload.command).trim().split(/\s+/);
        const bin = parts[0];
        const args = parts.slice(1);
        const { stdout, stderr } = await execFileAsync(bin, args, {
          cwd: this.sandbox.sandboxRoot,
          timeout: Math.min(payload.timeoutMs || 8000, 15_000),
        });
        result = {
          command: payload.command,
          ruleId: check.ruleId,
          stdout: stdout.trim(),
          stderr: stderr.trim(),
          exitCode: 0,
        };
        summary = `Команда «${payload.command}» выполнена (код 0)`;
      } else if (type === "long_compute") {
        const totalSteps = Number(payload.steps || 4);
        const stepDelayMs = Number(payload.stepDelayMs || 250);
        const startStep = (task.checkpoint?.completedStep ?? 0) + 1;
        const log = Array.isArray(task.checkpoint?.log) ? [...task.checkpoint.log] : [];

        for (let step = startStep; step <= totalSteps; step++) {
          if (this.stopped) return; // Interrupted! Will be resumed from last saved checkpoint!
          await new Promise((r) => setTimeout(r, stepDelayMs));
          if (this.stopped) return;
          log.push(`Шаг ${step}/${totalSteps} синхронизирован @ ${new Date().toISOString()}`);
          const checkpoint = { completedStep: step, totalSteps, log };
          try {
            await this.sendSigned("/bridge/report", {
              taskId: task.id,
              status: "CHECKPOINT",
              checkpoint,
            });
          } catch {
            // If network dropped mid-step, task stays safe at checkpoint and will resume after reconnect
            return;
          }
        }
        result = {
          completedSteps: totalSteps,
          resumedFromStep: startStep,
          log,
        };
        summary = `Длительная задача завершена (${totalSteps} шагов, старт с шага ${startStep})`;
      } else {
        throw new Error(`Неподдерживаемый тип задачи: ${type}`);
      }

      await this.sendSigned("/bridge/report", {
        taskId: task.id,
        status: "COMPLETED",
        result,
        summary,
      });
    } catch (err) {
      try {
        await this.sendSigned("/bridge/report", {
          taskId: task.id,
          status: "FAILED",
          error: err.message,
        });
      } catch {
        /* will retry upon reconnect */
      }
    } finally {
      this.busy = false;
    }
  }

  start() {
    this.stopped = false;
    this.loopPromise = (async () => {
      while (!this.stopped) {
        try {
          if (!this.connected) {
            await this.sendSigned("/bridge/handshake", {
              diag: this.collectDiagnostics(),
            });
            if (this.backoffAttempt > 0) this.reconnectCount += 1;
            this.connected = true;
            this.backoffAttempt = 0;
          }

          const reply = await this.sendSigned("/bridge/heartbeat", {
            seq: ++this.seq,
            sentAt: Date.now(),
            readyForTask: !this.busy,
            diag: this.collectDiagnostics(),
          });

          if (reply.task && !this.busy) {
            void this.executeTask(reply.task);
          }

          await new Promise((r) => setTimeout(r, this.heartbeatIntervalMs));
        } catch {
          this.connected = false;
          const exp = Math.min(this.maxBackoffMs, this.baseBackoffMs * 2 ** this.backoffAttempt);
          const jitter = Math.floor(Math.random() * 60);
          this.backoffAttempt += 1;
          await new Promise((r) => setTimeout(r, exp + jitter));
        }
      }
    })();
    return this;
  }

  async stop() {
    this.stopped = true;
    this.connected = false;
    if (this.loopPromise) await this.loopPromise.catch(() => {});
  }
}
