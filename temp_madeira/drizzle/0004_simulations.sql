CREATE TABLE IF NOT EXISTS "simulations" (
	"id" text PRIMARY KEY NOT NULL,
	"scenario" text NOT NULL,
	"title" text NOT NULL,
	"territory" jsonb NOT NULL,
	"params" jsonb NOT NULL,
	"result" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "sim_scenario_idx" ON "simulations" USING btree ("scenario","created_at");