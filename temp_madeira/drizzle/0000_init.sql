CREATE TABLE IF NOT EXISTS "change_events" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"dedupe_key" text NOT NULL,
	"source_id" text NOT NULL,
	"kind" text NOT NULL,
	"title" text NOT NULL,
	"detail" text,
	"entity_id" text,
	"lon" double precision,
	"lat" double precision,
	"url" text,
	"occurred_at" timestamp with time zone NOT NULL,
	"detected_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "conversations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"workspace_id" uuid NOT NULL,
	"title" text NOT NULL,
	"territory" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "data_sources" (
	"id" text PRIMARY KEY NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"last_attempt_at" timestamp with time zone,
	"last_success_at" timestamp with time zone,
	"data_time" timestamp with time zone,
	"latency_ms" integer,
	"records" integer,
	"last_error" text,
	"payload" jsonb
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "geo_features" (
	"id" text PRIMARY KEY NOT NULL,
	"source" text NOT NULL,
	"kind" text NOT NULL,
	"subkind" text,
	"name" text,
	"island" text NOT NULL,
	"municipality" text,
	"parish" text,
	"lon" double precision NOT NULL,
	"lat" double precision NOT NULL,
	"min_lon" double precision NOT NULL,
	"min_lat" double precision NOT NULL,
	"max_lon" double precision NOT NULL,
	"max_lat" double precision NOT NULL,
	"elevation" double precision,
	"length_m" double precision,
	"area_m2" double precision,
	"geometry" jsonb NOT NULL,
	"tags" jsonb NOT NULL,
	"hash" text NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "messages" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"conversation_id" uuid NOT NULL,
	"role" text NOT NULL,
	"content" text NOT NULL,
	"meta" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "observations" (
	"station_id" text NOT NULL,
	"observed_at" timestamp with time zone NOT NULL,
	"temperature" double precision,
	"humidity" double precision,
	"pressure" double precision,
	"wind_speed" double precision,
	"wind_dir" text,
	"rain" double precision,
	"radiation" double precision,
	CONSTRAINT "observations_station_id_observed_at_pk" PRIMARY KEY("station_id","observed_at")
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "reports" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"workspace_id" uuid NOT NULL,
	"title" text NOT NULL,
	"territory" jsonb,
	"content" text NOT NULL,
	"meta" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "workspace_prefs" (
	"workspace_id" uuid PRIMARY KEY NOT NULL,
	"disabled_sources" jsonb DEFAULT '[]'::jsonb NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "change_dedupe_idx" ON "change_events" USING btree ("dedupe_key");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "change_time_idx" ON "change_events" USING btree ("occurred_at");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "conversation_ws_idx" ON "conversations" USING btree ("workspace_id","updated_at");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "geo_kind_idx" ON "geo_features" USING btree ("kind","subkind");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "geo_lonlat_idx" ON "geo_features" USING btree ("lon","lat");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "geo_parish_idx" ON "geo_features" USING btree ("parish");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "geo_municipality_idx" ON "geo_features" USING btree ("municipality");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "geo_source_idx" ON "geo_features" USING btree ("source");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "message_conv_idx" ON "messages" USING btree ("conversation_id","id");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "obs_time_idx" ON "observations" USING btree ("observed_at");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "report_ws_idx" ON "reports" USING btree ("workspace_id","created_at");