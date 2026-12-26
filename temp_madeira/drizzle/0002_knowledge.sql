CREATE TABLE IF NOT EXISTS "knowledge_docs" (
	"id" text PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"lang" text NOT NULL,
	"revid" integer NOT NULL,
	"revised_at" timestamp with time zone NOT NULL,
	"url" text NOT NULL,
	"checked_at" timestamp with time zone DEFAULT now() NOT NULL,
	"sentences" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "knowledge_edges" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"from_id" text NOT NULL,
	"to_id" text NOT NULL,
	"relation" text NOT NULL,
	"source_id" text NOT NULL,
	"source_url" text NOT NULL,
	"observed_at" timestamp with time zone NOT NULL,
	"discovered_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "knowledge_facts" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"hash" text NOT NULL,
	"subject_id" text NOT NULL,
	"text" text NOT NULL,
	"lang" text NOT NULL,
	"source_id" text NOT NULL,
	"source_name" text NOT NULL,
	"source_url" text NOT NULL,
	"observed_at" timestamp with time zone NOT NULL,
	"discovered_at" timestamp with time zone DEFAULT now() NOT NULL,
	"run_id" integer,
	"status" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "knowledge_nodes" (
	"id" text PRIMARY KEY NOT NULL,
	"kind" text NOT NULL,
	"label" text NOT NULL,
	"props" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "research_jobs" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"kind" text NOT NULL,
	"status" text DEFAULT 'queued' NOT NULL,
	"attempts" integer DEFAULT 0 NOT NULL,
	"run_after" timestamp with time zone DEFAULT now() NOT NULL,
	"started_at" timestamp with time zone,
	"finished_at" timestamp with time zone,
	"last_error" text,
	"result" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "research_log" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"at" timestamp with time zone DEFAULT now() NOT NULL,
	"level" text NOT NULL,
	"area" text NOT NULL,
	"message" text NOT NULL,
	"data" jsonb
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "research_state" (
	"id" integer PRIMARY KEY NOT NULL,
	"enabled" boolean DEFAULT true NOT NULL,
	"interval_min" integer DEFAULT 60 NOT NULL,
	"next_sweep_at" timestamp with time zone,
	"last_sweep_at" timestamp with time zone,
	"started_at" timestamp with time zone,
	"stopped_at" timestamp with time zone
);
--> statement-breakpoint
ALTER TABLE "workspace_prefs" ADD COLUMN IF NOT EXISTS "last_briefed_at" timestamp with time zone;--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "edge_uniq_idx" ON "knowledge_edges" USING btree ("from_id","to_id","relation");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "edge_from_idx" ON "knowledge_edges" USING btree ("from_id");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "edge_to_idx" ON "knowledge_edges" USING btree ("to_id");--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "fact_hash_idx" ON "knowledge_facts" USING btree ("hash");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "fact_found_idx" ON "knowledge_facts" USING btree ("discovered_at");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "fact_subject_idx" ON "knowledge_facts" USING btree ("subject_id");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "node_kind_idx" ON "knowledge_nodes" USING btree ("kind");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "job_queue_idx" ON "research_jobs" USING btree ("status","run_after");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "log_at_idx" ON "research_log" USING btree ("at");