CREATE TABLE IF NOT EXISTS "discoveries" (
	"id" text PRIMARY KEY NOT NULL,
	"category" text NOT NULL,
	"kind" text NOT NULL,
	"confidence" text NOT NULL,
	"title" jsonb NOT NULL,
	"summary" jsonb NOT NULL,
	"value" jsonb,
	"evidence" jsonb NOT NULL,
	"source_ids" jsonb NOT NULL,
	"lat" double precision NOT NULL,
	"lon" double precision NOT NULL,
	"island" text NOT NULL,
	"municipality" text,
	"parish" text,
	"elevation" double precision,
	"slope" double precision,
	"aspect" text,
	"length_m" double precision,
	"area_m2" double precision,
	"score" integer DEFAULT 0 NOT NULL,
	"first_run_id" integer,
	"last_run_id" integer,
	"first_found_at" timestamp with time zone DEFAULT now() NOT NULL,
	"checked_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "discovery_runs" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"territory" jsonb NOT NULL,
	"label" text NOT NULL,
	"trigger" text NOT NULL,
	"status" text DEFAULT 'running' NOT NULL,
	"counts" jsonb,
	"gaps" jsonb,
	"sources" jsonb,
	"started_at" timestamp with time zone DEFAULT now() NOT NULL,
	"finished_at" timestamp with time zone
);
--> statement-breakpoint
ALTER TABLE "research_jobs" ADD COLUMN IF NOT EXISTS "params" jsonb;--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "disc_category_idx" ON "discoveries" USING btree ("category");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "disc_confidence_idx" ON "discoveries" USING btree ("confidence");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "disc_lonlat_idx" ON "discoveries" USING btree ("lon","lat");