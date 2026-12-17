CREATE TYPE "notification_state" AS ENUM('read', 'unread');--> statement-breakpoint
CREATE TABLE "notification_outbox" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"payload" jsonb NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"published_at" timestamp
);
--> statement-breakpoint
ALTER TABLE "notifications" RENAME COLUMN "comment" TO "recipient_id";--> statement-breakpoint
ALTER TABLE "notifications" RENAME COLUMN "user" TO "actor_id";--> statement-breakpoint
ALTER TABLE "notifications" RENAME COLUMN "post" TO "post_id";--> statement-breakpoint
ALTER TABLE "notifications" RENAME CONSTRAINT "notifications_post_posts_id_fkey" TO "notifications_recipient_id_profiles_id_fkey";--> statement-breakpoint
ALTER TABLE "notifications" RENAME CONSTRAINT "notifications_user_profiles_id_fkey" TO "notifications_actor_id_profiles_id_fkey";--> statement-breakpoint
ALTER TABLE "notifications" RENAME CONSTRAINT "notifications_comment_comments_id_fkey" TO "notifications_post_id_posts_id_fkey";--> statement-breakpoint
ALTER TABLE "notifications" ADD COLUMN "comment_id" uuid;--> statement-breakpoint
ALTER TABLE "notifications" ADD COLUMN "source_event_id" uuid NOT NULL;--> statement-breakpoint
ALTER TABLE "notifications" ADD COLUMN "state" "notification_state" DEFAULT 'unread'::"notification_state" NOT NULL;--> statement-breakpoint
ALTER TABLE "notifications" ALTER COLUMN "type" SET DATA TYPE text;--> statement-breakpoint
ALTER TABLE "notifications" ALTER COLUMN "type" DROP DEFAULT;--> statement-breakpoint
DROP TYPE "notification_type";--> statement-breakpoint
CREATE TYPE "notification_type" AS ENUM('follow', 'like', 'comment');--> statement-breakpoint
ALTER TABLE "notifications" ALTER COLUMN "type" SET DATA TYPE "notification_type" USING "type"::"notification_type";--> statement-breakpoint
ALTER TABLE "notifications" ALTER COLUMN "actor_id" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "notifications" ALTER COLUMN "recipient_id" SET NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX "notifications_source_event_id_idx" ON "notifications" ("source_event_id");--> statement-breakpoint
CREATE INDEX "notifications_recipient_created_at_idx" ON "notifications" ("recipient_id","created_at");--> statement-breakpoint
CREATE INDEX "notifications_recipient_state_created_at_idx" ON "notifications" ("recipient_id","state","created_at");--> statement-breakpoint
CREATE INDEX "notification_outbox_pending_idx" ON "notification_outbox" ("published_at","created_at");--> statement-breakpoint
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_comment_id_comments_id_fkey" FOREIGN KEY ("comment_id") REFERENCES "comments"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "notifications" DROP CONSTRAINT "notifications_recipient_id_profiles_id_fkey", ADD CONSTRAINT "notifications_recipient_id_profiles_id_fkey" FOREIGN KEY ("recipient_id") REFERENCES "profiles"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "notifications" DROP CONSTRAINT "notifications_actor_id_profiles_id_fkey", ADD CONSTRAINT "notifications_actor_id_profiles_id_fkey" FOREIGN KEY ("actor_id") REFERENCES "profiles"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "notifications" DROP CONSTRAINT "notifications_post_id_posts_id_fkey", ADD CONSTRAINT "notifications_post_id_posts_id_fkey" FOREIGN KEY ("post_id") REFERENCES "posts"("id") ON DELETE SET NULL;