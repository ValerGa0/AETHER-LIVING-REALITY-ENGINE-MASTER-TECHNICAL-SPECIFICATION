// Non-destructive 3D Living Reality projection for ARENA Persistent Connection Bridge.
// Projects live bridge nodes & network conduits into AETHER's 3D scene without altering core AETHER history.

import type { Entity, EntityState, Link, World } from "../core/types";
import type { ArenaBridgeStore } from "./bridgeStore";

export const BRIDGE_ENTITY_IDS = {
  DOMAIN: "DOM-ARENA",
  CONNECTOR: "EXT-ARENA",
  GATEWAY: "MOD-ARENA-GW",
  OLLAMA: "EXT-OLLAMA-QWEN",
  SQLITE: "MOD-SQLITE-WAL",
} as const;

export function isBridgeEntityId(id: string | null | undefined): boolean {
  if (!id) return false;
  return (Object.values(BRIDGE_ENTITY_IDS) as string[]).includes(id);
}

export function buildBridgeProjection(
  baseWorld: World,
  bridge: Pick<
    ArenaBridgeStore,
    | "projectIn3D"
    | "connectionState"
    | "heartbeatSeq"
    | "heartbeatRttMs"
    | "lastHeartbeatAt"
    | "agent"
    | "permissions"
    | "tasks"
    | "packets"
    | "backups"
  >,
): { entities: Entity[]; links: Link[]; mergedWorld: World } {
  if (!bridge.projectIn3D) {
    return { entities: [], links: [], mergedWorld: baseWorld };
  }

  const isConnected = bridge.connectionState === "CONNECTED";
  const isReconnecting = bridge.connectionState === "RECONNECTING";
  const isRevoked = bridge.connectionState === "REVOKED";
  const runningTasks = bridge.tasks.filter((t) => t.status === "RUNNING");
  const queuedTasks = bridge.tasks.filter((t) => t.status === "QUEUED" || t.status === "AWAITING_APPROVAL" || t.status === "PAUSED_DISCONNECTED");

  const connectorState: EntityState = isRevoked
    ? "ERROR"
    : isConnected
      ? runningTasks.length > 0
        ? "ACTIVE"
        : "COMPLETED"
      : isReconnecting
        ? "WAITING"
        : "NOT_CONNECTED";

  const gatewayState: EntityState = isRevoked
    ? "ERROR"
    : runningTasks.length > 0 || isConnected
      ? "ACTIVE"
      : isReconnecting
        ? "WAITING"
        : "IDLE";

  const rttSeries = bridge.packets.slice(-24).map((p) => p.rttMs);
  const createdBase = 1_700_000_000_000;

  const domain: Entity = {
    id: BRIDGE_ENTITY_IDS.DOMAIN,
    kind: "domain",
    name: "Мост ARENA",
    state: isConnected ? "ACTIVE" : connectorState,
    domainId: null,
    purpose: "Изолированный прототип постоянного моста ChatGPT ↔ AETHER ↔ Windows (E:\\AETHER)",
    createdAt: createdBase,
    synthetic: false,
    protected: true,
    domain: {
      archetype: "custom",
      color: "#34d399",
      position: [23, 4, 24],
    },
  };

  const connector: Entity = {
    id: BRIDGE_ENTITY_IDS.CONNECTOR,
    kind: "connector",
    name: "ARENA Connector · E:\\AETHER",
    typeName: "Локальный агент Windows",
    state: connectorState,
    domainId: BRIDGE_ENTITY_IDS.DOMAIN,
    purpose: "Пользовательский агент Windows: исходящий канал AES-256-GCM + Ed25519, 0 входящих портов, контроль E:\\AETHER",
    createdAt: createdBase + 1,
    synthetic: false,
    protected: true,
    connector: {
      provider: `${bridge.agent.host} (${bridge.agent.encryption})`,
      connected: isConnected,
    },
    payload: {
      series: rttSeries.length > 1 ? rttSeries : [4, 3, 5, 4, 3, 4],
      text: `Статус: ${bridge.connectionState}\nКаталог: ${bridge.agent.rootPath} (+ workspace)\nКлюч Ed25519: ${bridge.agent.fingerprint}\nАвтозапуск Windows: ОТКЛЮЧЁН (по ТЗ)`,
      tags: ["arena-connector", "ed25519", "aes-256-gcm", "e-aether"],
      metrics: {
        "Статус": bridge.connectionState,
        "RTT": `${bridge.heartbeatRttMs} мс`,
        "Heartbeat #": bridge.heartbeatSeq,
        "Переподключений": bridge.agent.totalReconnects,
        "Вход. порты": 0,
        "Резерв. копий": bridge.backups.length,
      },
    },
  };

  const gateway: Entity = {
    id: BRIDGE_ENTITY_IDS.GATEWAY,
    kind: "module",
    name: "AETHER Gateway · MCP",
    typeName: "Шлюз сети и очередей",
    state: gatewayState,
    domainId: BRIDGE_ENTITY_IDS.DOMAIN,
    purpose: "Интегрированный шлюз AETHER + сервер MCP для ChatGPT + персистентная очередь Task Engine",
    createdAt: createdBase + 2,
    synthetic: false,
    protected: true,
    payload: {
      text: `Протокол ChatGPT: MCP JSON-RPC 2.0\nАктивных задач: ${runningTasks.length} · В очереди: ${queuedTasks.length}\nРазрешения: READ=${bridge.permissions.READ ? "ON" : "OFF"}, WRITE=${bridge.permissions.WRITE ? "ON" : "OFF"}, EXECUTE=${bridge.permissions.EXECUTE ? "ON" : "OFF"}`,
      tags: ["mcp", "gateway", "task-engine"],
      metrics: {
        "Активные задачи": runningTasks.length,
        "Очередь": queuedTasks.length,
        "READ": bridge.permissions.READ ? "ДА" : "НЕТ",
        "WRITE": bridge.permissions.WRITE ? "ДА" : "НЕТ",
        "EXECUTE": bridge.permissions.EXECUTE ? "ДА" : "НЕТ",
        "Доступ": bridge.permissions.revoked ? "ОТОЗВАН" : "АКТИВЕН",
      },
    },
  };

  const ollama: Entity = {
    id: BRIDGE_ENTITY_IDS.OLLAMA,
    kind: "connector",
    name: "Ollama · Qwen3:8b",
    typeName: "Локальный LLM-контур",
    state: isRevoked ? "NOT_CONNECTED" : "COMPLETED",
    domainId: BRIDGE_ENTITY_IDS.DOMAIN,
    purpose: "Существующий локальный вычислительный сервис Ollama (127.0.0.1:11434) с моделью Qwen3:8b без платных API",
    createdAt: createdBase + 3,
    synthetic: false,
    protected: true,
    connector: {
      provider: "ollama://127.0.0.1:11434/qwen3:8b",
      connected: !isRevoked,
    },
    payload: {
      text: "Локальная языковая модель Qwen3:8b подключена через локальный loopback 127.0.0.1:11434. Облачные платные API не используются.",
      tags: ["ollama", "qwen3:8b", "local-only"],
      metrics: {
        "Модель": bridge.agent.ollamaModel,
        "Контур": "127.0.0.1:11434",
        "Платные API": 0,
      },
    },
  };

  const sqliteNode: Entity = {
    id: BRIDGE_ENTITY_IDS.SQLITE,
    kind: "module",
    name: "SQLite Память · WAL",
    typeName: "Архив и журнал состояния",
    state: isConnected ? "ACTIVE" : "IDLE",
    domainId: BRIDGE_ENTITY_IDS.DOMAIN,
    purpose: "Существующая SQLite-память AETHER + персистентная очередь задач и контрольных точек (переживает перезапуск)",
    createdAt: createdBase + 4,
    synthetic: false,
    protected: true,
    payload: {
      text: "Хранит граф знаний AETHER, состояние длительных задач, реестр завершённых opId и криптографический журнал событий в режиме WAL.",
      tags: ["sqlite", "wal", "persistence"],
      metrics: {
        "Режим": bridge.agent.sqliteMemoryStatus,
        "Узлов AETHER": bridge.agent.sqliteRecords,
        "Задач в БД": bridge.tasks.length,
      },
    },
  };

  const entities = [domain, connector, gateway, ollama, sqliteNode];
  const links: Link[] = [
    {
      id: "LNK-BRDG-CONN-GW",
      type: "feeds",
      from: BRIDGE_ENTITY_IDS.CONNECTOR,
      to: BRIDGE_ENTITY_IDS.GATEWAY,
      createdAt: createdBase + 10,
    },
    {
      id: "LNK-BRDG-OLLAMA-GW",
      type: "uses",
      from: BRIDGE_ENTITY_IDS.OLLAMA,
      to: BRIDGE_ENTITY_IDS.GATEWAY,
      createdAt: createdBase + 11,
    },
    {
      id: "LNK-BRDG-SQLITE-GW",
      type: "feeds",
      from: BRIDGE_ENTITY_IDS.SQLITE,
      to: BRIDGE_ENTITY_IDS.GATEWAY,
      createdAt: createdBase + 12,
    },
  ];

  if (baseWorld.entities["DOM-INTL"]) {
    links.push({
      id: "LNK-BRDG-GW-INTL",
      type: "feeds",
      from: BRIDGE_ENTITY_IDS.GATEWAY,
      to: "DOM-INTL",
      createdAt: createdBase + 13,
    });
  }
  if (baseWorld.entities["DOM-MEM"]) {
    links.push({
      id: "LNK-BRDG-SQLITE-MEM",
      type: "relates",
      from: BRIDGE_ENTITY_IDS.SQLITE,
      to: "DOM-MEM",
      createdAt: createdBase + 14,
    });
  }

  const mergedWorld: World = {
    entities: {
      ...baseWorld.entities,
      ...Object.fromEntries(entities.map((e) => [e.id, e])),
    },
    links: {
      ...baseWorld.links,
      ...Object.fromEntries(links.map((l) => [l.id, l])),
    },
  };

  return { entities, links, mergedWorld };
}
