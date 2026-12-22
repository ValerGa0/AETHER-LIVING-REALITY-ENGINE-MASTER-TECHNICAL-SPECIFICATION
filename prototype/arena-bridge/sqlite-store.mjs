// ARENA Bridge v1.0 — Persistent SQLite Store (WAL mode) via persistent Python sqlite3 worker
// Zero npm dependencies; ACID transactions; survives Connector/Gateway crashes & restarts.

import { spawn } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const PYTHON_SQLITE_WORKER = `
import sys, json, sqlite3

db_path = sys.argv[1]
conn = sqlite3.connect(db_path, isolation_level=None)
conn.row_factory = sqlite3.Row
conn.execute("PRAGMA journal_mode=WAL;")
conn.execute("PRAGMA synchronous=NORMAL;")

conn.executescript("""
CREATE TABLE IF NOT EXISTS tasks (
  id TEXT PRIMARY KEY,
  op_id TEXT UNIQUE NOT NULL,
  level TEXT NOT NULL,
  type TEXT NOT NULL,
  priority INTEGER NOT NULL DEFAULT 1,
  status TEXT NOT NULL,
  payload_json TEXT NOT NULL,
  checkpoint_json TEXT,
  result_json TEXT,
  error TEXT,
  attempts INTEGER NOT NULL DEFAULT 0,
  max_attempts INTEGER NOT NULL DEFAULT 3,
  timeout_ms INTEGER NOT NULL DEFAULT 15000,
  requires_approval INTEGER NOT NULL DEFAULT 0,
  approved_by TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  started_at INTEGER,
  completed_at INTEGER
);

CREATE TABLE IF NOT EXISTS completed_ops (
  op_id TEXT PRIMARY KEY,
  task_id TEXT NOT NULL,
  result_hash TEXT NOT NULL,
  result_json TEXT NOT NULL,
  completed_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS audit_log (
  seq INTEGER PRIMARY KEY AUTOINCREMENT,
  ts INTEGER NOT NULL,
  actor TEXT NOT NULL,
  level TEXT NOT NULL,
  action TEXT NOT NULL,
  op_id TEXT,
  status TEXT NOT NULL,
  detail TEXT NOT NULL,
  prev_hash TEXT NOT NULL,
  entry_hash TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS kv_state (
  key TEXT PRIMARY KEY,
  value_json TEXT NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS aether_memory_nodes (
  id TEXT PRIMARY KEY,
  kind TEXT NOT NULL,
  title TEXT NOT NULL,
  summary TEXT NOT NULL,
  synced_at INTEGER NOT NULL
);
""")

for line in sys.stdin:
    line = line.strip()
    if not line:
        continue
    req = json.loads(line)
    req_id = req.get("id")
    sql = req.get("sql")
    params = req.get("params", [])
    mode = req.get("mode", "all")
    try:
        cur = conn.execute(sql, params)
        if mode == "run":
            out = {"changes": cur.rowcount, "lastrowid": cur.lastrowid}
        elif mode == "get":
            row = cur.fetchone()
            out = dict(row) if row else None
        else:
            out = [dict(r) for r in cur.fetchall()]
        sys.stdout.write(json.dumps({"id": req_id, "ok": True, "data": out}) + "\\n")
        sys.stdout.flush()
    except Exception as e:
        sys.stdout.write(json.dumps({"id": req_id, "ok": False, "error": str(e)}) + "\\n")
        sys.stdout.flush()
`;

export class ArenaSqliteStore {
  constructor(dbFilePath) {
    this.dbFilePath = path.resolve(dbFilePath);
    fs.mkdirSync(path.dirname(this.dbFilePath), { recursive: true });
    this.seq = 0;
    this.pending = new Map();
    this.buffer = "";
    this.proc = spawn("python3", ["-u", "-c", PYTHON_SQLITE_WORKER, this.dbFilePath], {
      stdio: ["pipe", "pipe", "pipe"],
    });
    this.proc.stdout.setEncoding("utf8");
    this.proc.stdout.on("data", (chunk) => {
      this.buffer += chunk;
      let idx;
      while ((idx = this.buffer.indexOf("\n")) >= 0) {
        const line = this.buffer.slice(0, idx).trim();
        this.buffer = this.buffer.slice(idx + 1);
        if (!line) continue;
        const msg = JSON.parse(line);
        const waiter = this.pending.get(msg.id);
        if (waiter) {
          this.pending.delete(msg.id);
          if (msg.ok) waiter.resolve(msg.data);
          else waiter.reject(new Error(msg.error));
        }
      }
    });
  }

  query(sql, params = [], mode = "all") {
    const id = ++this.seq;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.proc.stdin.write(JSON.stringify({ id, sql, params, mode }) + "\n");
    });
  }

  async appendAudit({ actor, level, action, opId = null, status, detail }) {
    const last = await this.query("SELECT entry_hash FROM audit_log ORDER BY seq DESC LIMIT 1", [], "get");
    const prevHash = last?.entry_hash ?? "GENESIS-0000000000000000";
    const ts = Date.now();
    const entryHash = crypto
      .createHash("sha256")
      .update(`${prevHash}|${ts}|${actor}|${level}|${action}|${opId ?? ""}|${status}|${detail}`)
      .digest("hex")
      .slice(0, 32);
    const res = await this.query(
      `INSERT INTO audit_log (ts, actor, level, action, op_id, status, detail, prev_hash, entry_hash)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [ts, actor, level, action, opId, status, detail, prevHash, entryHash],
      "run",
    );
    return { seq: res.lastrowid, ts, actor, level, action, opId, status, detail, prevHash, entryHash };
  }

  async getRecentAudit(limit = 40) {
    return this.query("SELECT * FROM audit_log ORDER BY seq DESC LIMIT ?", [limit], "all");
  }

  async getCompletedOp(opId) {
    return this.query("SELECT * FROM completed_ops WHERE op_id = ?", [opId], "get");
  }

  async recordCompletedOp(opId, taskId, resultObj) {
    const json = JSON.stringify(resultObj);
    const hash = crypto.createHash("sha256").update(json).digest("hex");
    await this.query(
      `INSERT OR REPLACE INTO completed_ops (op_id, task_id, result_hash, result_json, completed_at)
       VALUES (?, ?, ?, ?, ?)`,
      [opId, taskId, hash, json, Date.now()],
      "run",
    );
  }

  async saveTask(task) {
    const now = Date.now();
    await this.query(
      `INSERT INTO tasks (
        id, op_id, level, type, priority, status, payload_json, checkpoint_json,
        result_json, error, attempts, max_attempts, timeout_ms, requires_approval,
        approved_by, created_at, updated_at, started_at, completed_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        status=excluded.status,
        checkpoint_json=excluded.checkpoint_json,
        result_json=excluded.result_json,
        error=excluded.error,
        attempts=excluded.attempts,
        requires_approval=excluded.requires_approval,
        approved_by=excluded.approved_by,
        updated_at=excluded.updated_at,
        started_at=excluded.started_at,
        completed_at=excluded.completed_at`,
      [
        task.id,
        task.opId,
        task.level,
        task.type,
        task.priority ?? 1,
        task.status,
        JSON.stringify(task.payload ?? {}),
        task.checkpoint ? JSON.stringify(task.checkpoint) : null,
        task.result ? JSON.stringify(task.result) : null,
        task.error ?? null,
        task.attempts ?? 0,
        task.maxAttempts ?? 3,
        task.timeoutMs ?? 15000,
        task.requiresApproval ? 1 : 0,
        task.approvedBy ?? null,
        task.createdAt ?? now,
        now,
        task.startedAt ?? null,
        task.completedAt ?? null,
      ],
      "run",
    );
  }

  hydrateTask(row) {
    if (!row) return null;
    return {
      id: row.id,
      opId: row.op_id,
      level: row.level,
      type: row.type,
      priority: row.priority,
      status: row.status,
      payload: JSON.parse(row.payload_json),
      checkpoint: row.checkpoint_json ? JSON.parse(row.checkpoint_json) : null,
      result: row.result_json ? JSON.parse(row.result_json) : null,
      error: row.error,
      attempts: row.attempts,
      maxAttempts: row.max_attempts,
      timeoutMs: row.timeout_ms,
      requiresApproval: Boolean(row.requires_approval),
      approvedBy: row.approved_by,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      startedAt: row.started_at,
      completedAt: row.completed_at,
    };
  }

  async listTasks(limit = 50) {
    const rows = await this.query(
      "SELECT * FROM tasks ORDER BY CASE status WHEN 'RUNNING' THEN 0 WHEN 'AWAITING_APPROVAL' THEN 1 WHEN 'QUEUED' THEN 2 ELSE 3 END, priority DESC, created_at DESC LIMIT ?",
      [limit],
      "all",
    );
    return rows.map((r) => this.hydrateTask(r));
  }

  async nextRunnableTask() {
    const row = await this.query(
      "SELECT * FROM tasks WHERE status = 'QUEUED' AND requires_approval = 0 ORDER BY priority DESC, created_at ASC LIMIT 1",
      [],
      "get",
    );
    return this.hydrateTask(row);
  }

  async recoverInterruptedTasks() {
    // Any task left in RUNNING or DISPATCHED across a crash/restart is safely returned to QUEUED from its last checkpoint!
    const rows = await this.query("SELECT * FROM tasks WHERE status IN ('RUNNING', 'DISPATCHED')", [], "all");
    for (const r of rows) {
      await this.query("UPDATE tasks SET status = 'QUEUED', updated_at = ? WHERE id = ?", [Date.now(), r.id], "run");
    }
    return rows.map((r) => this.hydrateTask(r));
  }

  async setKv(key, value) {
    await this.query(
      "INSERT OR REPLACE INTO kv_state (key, value_json, updated_at) VALUES (?, ?, ?)",
      [key, JSON.stringify(value), Date.now()],
      "run",
    );
  }

  async getKv(key, fallback = null) {
    const row = await this.query("SELECT value_json FROM kv_state WHERE key = ?", [key], "get");
    return row ? JSON.parse(row.value_json) : fallback;
  }

  async close() {
    if (!this.proc.killed) {
      this.proc.stdin.end();
      await new Promise((r) => this.proc.once("close", r));
    }
  }
}
