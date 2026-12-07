DROP INDEX "comments_likes_post_creator_id_idx";--> statement-breakpoint
CREATE UNIQUE INDEX "comments_likes_post_creator_id_idx" ON "comments_likes" ("post_id","creator");