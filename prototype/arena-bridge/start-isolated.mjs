// ARENA Bridge v1.0 — Manual Isolated Prototype Launcher (NO Windows autostart!)
// Usage on Windows: node prototype/arena-bridge/start-isolated.mjs [--root E:\AETHER] [--port 4577]

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { generateDeviceCredentials } from "./security.mjs";
import { createArenaGateway } from "./gateway.mjs";
import { ArenaConnector } from "./connector.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const getArg = (flag, def) => {
  const idx = args.indexOf(flag);
  return idx >= 0 && args[idx + 1] ? args[idx + 1] : def;
};

const defaultRoot = process.platform === "win32" && fs.existsSync("E:\\AETHER")
  ? "E:\\AETHER"
  : path.join(__dirname, ".isolated-runtime", "E_AETHER");

const sandboxRoot = getArg("--root", defaultRoot);
const port = Number(getArg("--port", "4577"));
const keysFile = path.join(__dirname, ".isolated-runtime", "device-credentials.json");
const dbPath = path.join(__dirname, ".isolated-runtime", "arena_bridge.db");

fs.mkdirSync(path.dirname(keysFile), { recursive: true });
const creds = fs.existsSync(keysFile)
  ? JSON.parse(fs.readFileSync(keysFile, "utf8"))
  : (() => {
      const generated = generateDeviceCredentials("WIN-AETHER-LOCAL");
      fs.writeFileSync(keysFile, JSON.stringify(generated, null, 2), { mode: 0o600 });
      return generated;
    })();

const gateway = await createArenaGateway({ port, dbPath, deviceCredentials: creds });
const connector = new ArenaConnector({
  gatewayUrl: `http://127.0.0.1:${gateway.port}`,
  sandboxRoot,
  credentials: creds,
  heartbeatIntervalMs: 2000,
}).start();

console.log(`[ARENA BRIDGE PROTOTYPE] Isolated mode active (NO autostart, NO internet ports)`);
console.log(`  Gateway & UI API : http://127.0.0.1:${gateway.port}/api/connection/status`);
console.log(`  ChatGPT MCP RPC  : http://127.0.0.1:${gateway.port}/mcp`);
console.log(`  Scoped Root      : ${sandboxRoot} (logical E:\\AETHER)`);
console.log(`  Device Key ID    : ${creds.deviceId} [${creds.fingerprint}]`);

const shutdown = async () => {
  console.log("\n[ARENA BRIDGE] Safe shutdown...");
  await connector.stop();
  await gateway.close();
  process.exit(0);
};
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
