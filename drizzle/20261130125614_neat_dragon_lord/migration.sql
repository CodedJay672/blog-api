ALTER TABLE "refreshTokens" ADD COLUMN "session_id" uuid NOT NULL;--> statement-breakpoint
ALTER TABLE "refreshTokens" ADD COLUMN "revoked_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "refreshTokens" ADD COLUMN "replaced_by_token_id" uuid;--> statement-breakpoint
CREATE INDEX "refresh_token_id_session_id_idx" ON "refreshTokens" ("session_id");