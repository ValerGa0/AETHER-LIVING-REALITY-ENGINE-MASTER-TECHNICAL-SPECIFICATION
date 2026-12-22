// AETHER — domain model. Every change to reality is an event made of ops.

export type EntityKind =
  | "domain"
  | "data"
  | "knowledge"
  | "process"
  | "agent"
  | "tool"
  | "compute"
  | "result"
  | "module"
  | "connector";

export type EntityState =
  | "IDLE"
  | "ACTIVE"
  | "WAITING"
  | "COMPLETED"
  | "ERROR"
  | "NOT_CONNECTED"
  | "DEMO";

export type Archetype =
  | "intelligence"
  | "memory"
  | "agents"
  | "discovery"
  | "creation"
  | "computation"
  | "evolution"
  | "custom";

export type OperationId =
  | "analyze"
  | "correlate"
  | "simulate"
  | "consolidate"
  | "render"
  | "codegen"
  | "transform"
  | "reason"
  | "external";

export interface DomainSpec {
  archetype: Archetype;
  position: [number, number, number];
  color: string;
}

export interface AgentSpec {
  role: string;
  capabilities: OperationId[];
  speed: number;
  processId: string | null;
  completed: number;
}

export interface ProcessSpec {
  operation: OperationId;
  goal: string;
  inputs: string[];
  outputs: string[];
  dependencies: string[];
  step: number;
  launched: boolean;
  agentId: string | null;
  toolId: string | null;
  waitReason: string | null;
  error: string | null;
  faultInjection: boolean;
  runs: number;
}

export interface ToolSpec {
  operation: OperationId;
  formula?: string;
  uses: number;
}

export interface ComputeSpec {
  capacity: number;
}

export interface ConnectorSpec {
  provider: string;
  connected: boolean;
}

export interface Payload {
  series?: number[];
  marks?: number[];
  text?: string;
  tags?: string[];
  svg?: string;
  code?: string;
  formula?: string;
  metrics?: Record<string, number | string>;
}

export interface Entity {
  id: string;
  kind: EntityKind;
  name: string;
  state: EntityState;
  domainId: string | null;
  purpose: string;
  typeName?: string;
  createdAt: number;
  synthetic: boolean;
  protected?: boolean;
  domain?: DomainSpec;
  agent?: AgentSpec;
  process?: ProcessSpec;
  tool?: ToolSpec;
  compute?: ComputeSpec;
  connector?: ConnectorSpec;
  payload?: Payload;
}

export type LinkType = "feeds" | "produces" | "executes" | "uses" | "depends" | "relates";

export interface Link {
  id: string;
  type: LinkType;
  from: string;
  to: string;
  createdAt: number;
}

export interface World {
  entities: Record<string, Entity>;
  links: Record<string, Link>;
}

type SpecKeys = "domain" | "agent" | "process" | "tool" | "compute" | "connector" | "payload";

export type EntityPatch = Partial<Omit<Entity, "id" | SpecKeys>> & {
  domain?: Partial<DomainSpec>;
  agent?: Partial<AgentSpec>;
  process?: Partial<ProcessSpec>;
  tool?: Partial<ToolSpec>;
  compute?: Partial<ComputeSpec>;
  connector?: Partial<ConnectorSpec>;
  payload?: Partial<Payload>;
};

export type Op =
  | { op: "add"; entity: Entity }
  | { op: "patch"; id: string; patch: EntityPatch }
  | { op: "remove"; id: string }
  | { op: "link"; link: Link }
  | { op: "unlink"; id: string };

export type EventCategory =
  | "genesis"
  | "creation"
  | "link"
  | "process"
  | "evolution"
  | "removal"
  | "system";

export interface WorldEvent {
  seq: number;
  t: number;
  actor: string;
  category: EventCategory;
  title: string;
  refs: string[];
  ops: Op[];
}

export type EventDraft = Omit<WorldEvent, "seq" | "t">;
