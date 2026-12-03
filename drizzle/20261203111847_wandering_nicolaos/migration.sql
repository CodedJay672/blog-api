DROP INDEX "profiles_user_id_idx";--> statement-breakpoint
CREATE UNIQUE INDEX "profiles_user_id_idx" ON "profiles" ("user_id");--> statement-breakpoint
ALTER TABLE "bookmarks" DROP CONSTRAINT "bookmarks_user_id_profiles_id_fkey", ADD CONSTRAINT "bookmarks_user_id_profiles_id_fkey" FOREIGN KEY ("user_id") REFERENCES "profiles"("id") ON DELETE CASCADE;