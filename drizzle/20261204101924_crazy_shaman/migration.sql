DROP INDEX "bookmarks_users_id_posts_id_idx";--> statement-breakpoint
CREATE UNIQUE INDEX "bookmarks_users_id_posts_id_idx" ON "bookmarks" ("user_id","post_id");--> statement-breakpoint
CREATE INDEX "comment_author_id_idx" ON "comments" ("author");--> statement-breakpoint
ALTER TABLE "bookmarks" DROP CONSTRAINT "bookmarks_post_id_posts_id_fkey", ADD CONSTRAINT "bookmarks_post_id_posts_id_fkey" FOREIGN KEY ("post_id") REFERENCES "posts"("id") ON DELETE CASCADE;