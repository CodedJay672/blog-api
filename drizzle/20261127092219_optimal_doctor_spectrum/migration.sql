CREATE TYPE "notification_type" AS ENUM('follow', 'likes', 'comments');--> statement-breakpoint
CREATE TYPE "token_purpose" AS ENUM('registration', 'password-reset');--> statement-breakpoint
CREATE TABLE "bookmarks" (
	"post_id" uuid,
	"user_id" uuid,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "bookmarks_pkey" PRIMARY KEY("user_id","post_id")
);
--> statement-breakpoint
CREATE TABLE "comments_likes" (
	"id" uuid DEFAULT gen_random_uuid() NOT NULL,
	"creator" uuid,
	"post_id" uuid,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "comments_likes_pkey" PRIMARY KEY("post_id","creator")
);
--> statement-breakpoint
CREATE TABLE "comments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"content" text NOT NULL,
	"author" uuid NOT NULL,
	"img_url" text,
	"parent_id" uuid,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "follows" (
	"follower_id" uuid,
	"following_id" uuid,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp NOT NULL,
	CONSTRAINT "follows_pkey" PRIMARY KEY("follower_id","following_id")
);
--> statement-breakpoint
CREATE TABLE "likes" (
	"post_id" uuid,
	"user_id" uuid,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp,
	CONSTRAINT "likes_pkey" PRIMARY KEY("post_id","user_id")
);
--> statement-breakpoint
CREATE TABLE "notifications" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"type" "notification_type" DEFAULT 'likes'::"notification_type" NOT NULL,
	"post" uuid,
	"user" uuid,
	"comment" uuid,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "otp" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"code_hash" varchar(255) NOT NULL,
	"email" varchar(255) NOT NULL UNIQUE,
	"purpose" "token_purpose" DEFAULT 'registration'::"token_purpose",
	"expires_at" timestamp DEFAULT (now() + '00:10:00'::interval),
	"is_consumed" boolean DEFAULT false,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp,
	CONSTRAINT "unique_purpose_hash_otp" UNIQUE("purpose","code_hash")
);
--> statement-breakpoint
CREATE TABLE "posts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"content" text NOT NULL,
	"img_url" text,
	"author_id" uuid NOT NULL,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "profiles" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"first_name" varchar(200) NOT NULL,
	"last_name" varchar(200) NOT NULL,
	"username" varchar(100) CONSTRAINT "unique_profile_by_username" UNIQUE,
	"img_url" text,
	"user_id" uuid
);
--> statement-breakpoint
CREATE TABLE "refreshTokens" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"user_id" uuid NOT NULL,
	"token_hash" text NOT NULL,
	"is_revoked" boolean DEFAULT false,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"email" varchar(120) NOT NULL UNIQUE,
	"password" varchar(255) NOT NULL UNIQUE
);
--> statement-breakpoint
CREATE INDEX "bookmarks_post_id_idx" ON "bookmarks" ("post_id");--> statement-breakpoint
CREATE INDEX "bookmarks_users_id_idx" ON "bookmarks" ("user_id");--> statement-breakpoint
CREATE INDEX "bookmarks_users_id_posts_id_idx" ON "bookmarks" ("user_id","post_id");--> statement-breakpoint
CREATE INDEX "comments_likes_post_id_idx" ON "comments_likes" ("post_id");--> statement-breakpoint
CREATE INDEX "comments_likes_creator_id_idx" ON "comments_likes" ("creator");--> statement-breakpoint
CREATE INDEX "comments_likes_post_creator_id_idx" ON "comments_likes" ("post_id","creator");--> statement-breakpoint
CREATE INDEX "comments_parent_post_id_idx" ON "comments" ("id","parent_id");--> statement-breakpoint
CREATE INDEX "follows_following_id_idx" ON "follows" ("following_id");--> statement-breakpoint
CREATE INDEX "follows_follower_id_idx" ON "follows" ("follower_id");--> statement-breakpoint
CREATE INDEX "follows_follower_follower_idx" ON "follows" ("follower_id","following_id");--> statement-breakpoint
CREATE INDEX "likes_post_id_idx" ON "likes" ("post_id");--> statement-breakpoint
CREATE INDEX "likes_user_id_idx" ON "likes" ("user_id");--> statement-breakpoint
CREATE INDEX "likes_post_id_user_id_idx" ON "likes" ("post_id","user_id");--> statement-breakpoint
CREATE INDEX "posts_author_id_idx" ON "posts" ("author_id" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "profiles_user_id_idx" ON "profiles" ("user_id");--> statement-breakpoint
CREATE INDEX "refresh_token_user_id_idx" ON "refreshTokens" ("user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "refresh_token_hash_unique_idx" ON "refreshTokens" ("token_hash");--> statement-breakpoint
ALTER TABLE "bookmarks" ADD CONSTRAINT "bookmarks_post_id_posts_id_fkey" FOREIGN KEY ("post_id") REFERENCES "posts"("id");--> statement-breakpoint
ALTER TABLE "bookmarks" ADD CONSTRAINT "bookmarks_user_id_profiles_id_fkey" FOREIGN KEY ("user_id") REFERENCES "profiles"("id");--> statement-breakpoint
ALTER TABLE "comments_likes" ADD CONSTRAINT "comments_likes_creator_profiles_id_fkey" FOREIGN KEY ("creator") REFERENCES "profiles"("id");--> statement-breakpoint
ALTER TABLE "comments_likes" ADD CONSTRAINT "comments_likes_post_id_posts_id_fkey" FOREIGN KEY ("post_id") REFERENCES "posts"("id");--> statement-breakpoint
ALTER TABLE "comments" ADD CONSTRAINT "comments_author_profiles_id_fkey" FOREIGN KEY ("author") REFERENCES "profiles"("id");--> statement-breakpoint
ALTER TABLE "comments" ADD CONSTRAINT "comments_parent_id_posts_id_fkey" FOREIGN KEY ("parent_id") REFERENCES "posts"("id");--> statement-breakpoint
ALTER TABLE "likes" ADD CONSTRAINT "likes_post_id_posts_id_fkey" FOREIGN KEY ("post_id") REFERENCES "posts"("id");--> statement-breakpoint
ALTER TABLE "likes" ADD CONSTRAINT "likes_user_id_profiles_id_fkey" FOREIGN KEY ("user_id") REFERENCES "profiles"("id");--> statement-breakpoint
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_post_posts_id_fkey" FOREIGN KEY ("post") REFERENCES "posts"("id");--> statement-breakpoint
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_user_profiles_id_fkey" FOREIGN KEY ("user") REFERENCES "profiles"("id");--> statement-breakpoint
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_comment_comments_id_fkey" FOREIGN KEY ("comment") REFERENCES "comments"("id");--> statement-breakpoint
ALTER TABLE "profiles" ADD CONSTRAINT "profiles_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id");--> statement-breakpoint
ALTER TABLE "refreshTokens" ADD CONSTRAINT "refreshTokens_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE;