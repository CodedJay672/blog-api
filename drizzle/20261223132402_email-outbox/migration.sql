CREATE TABLE "email_outbox" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"encrypted_payload" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"published_at" timestamp,
	"sent_at" timestamp
);
--> statement-breakpoint
CREATE INDEX "email_outbox_pending_idx" ON "email_outbox" ("published_at","created_at");