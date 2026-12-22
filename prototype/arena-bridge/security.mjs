// ARENA Bridge v1.0 — Security, Device Auth, Channel Encryption, Path Jail & RBAC
// Uses ONLY Node.js built-in 'node:crypto' and 'node:path' (zero external dependencies).

import crypto from "node:crypto";
import path from "node:path";

export const LEVELS = Object.freeze({
  READ: "READ",
  WRITE: "WRITE",
  EXECUTE: "EXECUTE",
});

// Allowed command patterns for EXECUTE tier (no arbitrary shell injection, no powershell -enc, no reg/schtasks autostart)
const ALLOWED_COMMANDS = [
  { id: "git-status", match: /^git\s+status(\s+--short|\s+-sb)?$/i, description: "Git status рабочей директории" },
  { id: "git-diff", match: /^git\s+diff(\s+--stat|\s+HEAD)?$/i, description: "Git diff изменений" },
  { id: "node-version", match: /^node\s+(-v|--version)$/i, description: "Проверка версии Node.js" },
  { id: "python-version", match: /^python3?\s+--version$/i, description: "Проверка версии Python" },
  { id: "ollama-list", match: /^ollama\s+(list|ps|--version)$/i, description: "Статус локальных моделей Ollama" },
  { id: "net-ports", match: /^(netstat\s+-ano|ss\s+-tulpn|lsof\s+-i)$/i, description: "Проверка открытых локальных портов" },
  { id: "proc-list", match: /^(tasklist|ps\s+-ef|ps\s+aux)$/i, description: "Список процессов пользователя" },
  { id: "dir-check", match: /^(Get-ChildItem|ls\s+-la)$/i, description: "Проверка содержимого рабочего каталога" },
];

// Explicitly forbidden patterns (no autostart, no privilege escalation, no system modification)
const FORBIDDEN_PATTERNS = [
  /schtasks/i,
  /reg\s+(add|delete|import)/i,
  /Startup/i,
  /CurrentVersion\\Run/i,
  /powershell.*-e(nc|ncodedcommand)/i,
  /[;&|`$()<>]/,
  /rm\s+-rf\s+\//i,
  /format\s+[a-z]:/i,
];

/** Generate an Ed25519 device keypair and a 256-bit shared TLS/envelope session secret. */
export function generateDeviceCredentials(deviceId = "WIN-AETHER-NODE-01") {
  const { publicKey, privateKey } = crypto.generateKeyPairSync("ed25519", {
    publicKeyEncoding: { type: "spki", format: "pem" },
    privateKeyEncoding: { type: "pkcs8", format: "pem" },
  });
  const sessionKey = crypto.randomBytes(32).toString("hex");
  const fingerprint = crypto.createHash("sha256").update(publicKey).digest("hex").slice(0, 24).toUpperCase();
  return { deviceId, publicKey, privateKey, sessionKey, fingerprint, createdAt: Date.now() };
}

/** Sign canonical payload with Ed25519 private key. */
export function signFrame(privateKeyPem, payloadString) {
  return crypto.sign(null, Buffer.from(payloadString, "utf8"), privateKeyPem).toString("base64");
}

/** Verify Ed25519 signature from device. */
export function verifyFrame(publicKeyPem, payloadString, signatureBase64) {
  try {
    return crypto.verify(null, Buffer.from(payloadString, "utf8"), publicKeyPem, Buffer.from(signatureBase64, "base64"));
  } catch {
    return false;
  }
}

/** Encrypt frame body using AES-256-GCM authenticated encryption. */
export function encryptEnvelope(hexKey, data) {
  const key = Buffer.from(hexKey, "hex");
  const iv = crypto.randomBytes(12);
  const nonce = crypto.randomBytes(16).toString("hex");
  const ts = Date.now();
  const plaintext = JSON.stringify({ nonce, ts, data });
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const enc = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return {
    v: 1,
    alg: "AES-256-GCM+Ed25519",
    iv: iv.toString("base64"),
    tag: tag.toString("base64"),
    ciphertext: enc.toString("base64"),
  };
}

/** Decrypt AES-256-GCM frame body and return { nonce, ts, data }. */
export function decryptEnvelope(hexKey, envelope) {
  const key = Buffer.from(hexKey, "hex");
  const decipher = crypto.createDecipheriv("aes-256-gcm", key, Buffer.from(envelope.iv, "base64"));
  decipher.setAuthTag(Buffer.from(envelope.tag, "base64"));
  const dec = Buffer.concat([decipher.update(Buffer.from(envelope.ciphertext, "base64")), decipher.final()]);
  return JSON.parse(dec.toString("utf8"));
}

export function sha256(content) {
  return crypto.createHash("sha256").update(content).digest("hex");
}

/** Anti-replay guard: rejects expired timestamps and previously seen nonces. */
export class ReplayGuard {
  constructor(windowMs = 30_000) {
    this.windowMs = windowMs;
    this.seen = new Map();
  }

  check(nonce, ts) {
    const now = Date.now();
    if (!nonce || typeof ts !== "number") return { ok: false, reason: "Отсутствует nonce или метка времени" };
    if (Math.abs(now - ts) > this.windowMs) {
      return { ok: false, reason: `Пакет вне временного окна (${Math.abs(now - ts)} мс > ${this.windowMs} мс)` };
    }
    for (const [k, exp] of this.seen) if (exp < now) this.seen.delete(k);
    if (this.seen.has(nonce)) {
      return { ok: false, reason: `Обнаружено повторное воспроизведение пакета (replay nonce=${nonce.slice(0, 8)})` };
    }
    this.seen.set(nonce, now + this.windowMs * 2);
    return { ok: true };
  }
}

/**
 * Strict Windows Path Sandbox:
 * Canonical virtual roots are E:\AETHER and E:\AETHER\workspace.
 * On Windows hosts where E:\AETHER exists, resolves directly there; in isolated prototype mode,
 * maps E:\AETHER cleanly onto `sandboxRoot` while enforcing identical traversal & drive checks.
 */
export class PathSandbox {
  constructor(sandboxRoot) {
    this.sandboxRoot = path.resolve(sandboxRoot);
    this.allowedLogicalRoots = ["E:\\AETHER", "E:\\AETHER\\workspace"];
  }

  resolveSafe(requestedPath) {
    if (!requestedPath || typeof requestedPath !== "string") {
      throw new Error("Путь не указан");
    }
    const trimmed = requestedPath.trim();
    // Normalize slashes to Windows style for logical check first
    const winNorm = trimmed.replace(/\//g, "\\");

    // Reject UNC paths, alternate data streams, null bytes, or other drives (e.g., C:\, D:\)
    if (winNorm.includes("\0") || winNorm.startsWith("\\\\") || /^[a-df-zA-DF-Z]:/i.test(winNorm)) {
      throw new Error(`Доступ запрещён политикой: путь «${requestedPath}» вне диска/каталога E:\\AETHER`);
    }

    let relativeSubpath = "";
    if (/^e:\\aether(\\|$)/i.test(winNorm)) {
      relativeSubpath = winNorm.slice("E:\\AETHER".length).replace(/^\\+/, "");
    } else if (!path.isAbsolute(trimmed) && !/^[a-zA-Z]:/.test(trimmed)) {
      relativeSubpath = winNorm.replace(/^\\+/, "");
    } else {
      throw new Error(`Доступ запрещён политикой: разрешены только E:\\AETHER и E:\\AETHER\\workspace (запрошено: ${requestedPath})`);
    }

    // Check path segments for '..' traversal before and after resolution
    const parts = relativeSubpath.split("\\").filter(Boolean);
    if (parts.some((p) => p === ".." || p.includes(":"))) {
      throw new Error(`Попытка обхода каталога (path traversal) заблокирована: ${requestedPath}`);
    }

    const hostPath = path.resolve(this.sandboxRoot, ...parts);
    const rel = path.relative(this.sandboxRoot, hostPath);
    if (rel.startsWith("..") || path.isAbsolute(rel)) {
      throw new Error(`Выход за пределы изолированного корня E:\\AETHER заблокирован: ${requestedPath}`);
    }

    const logicalPath = parts.length ? `E:\\AETHER\\${parts.join("\\")}` : "E:\\AETHER";
    return { logicalPath, hostPath, relative: parts.join("/") };
  }
}

/** Validate command against allowlist and forbidden OS/autostart patterns. */
export function validateCommand(commandLine) {
  const cmd = String(commandLine ?? "").trim();
  if (!cmd) return { ok: false, reason: "Пустая команда" };
  for (const bad of FORBIDDEN_PATTERNS) {
    if (bad.test(cmd)) {
      return { ok: false, reason: `Команда содержит запрещённую конструкцию (${bad})` };
    }
  }
  const matched = ALLOWED_COMMANDS.find((entry) => entry.match.test(cmd));
  if (!matched) {
    return {
      ok: false,
      reason: `Команда «${cmd}» не входит в белый список разрешённых операций ARENA`,
    };
  }
  return { ok: true, ruleId: matched.id, description: matched.description };
}

export { ALLOWED_COMMANDS };
