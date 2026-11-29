import {
  index,
  pgTable,
  primaryKey,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { profiles } from "./profiles.js";
import { posts } from "./posts.js";

export const commentLikes = pgTable(
  "comments_likes",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    creator: uuid("creator").references(() => profiles.id),
    postId: uuid("post_id").references(() => posts.id),
    createAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdateFn(() => new Date()),
  },
  (t) => [
    primaryKey({ columns: [t.postId, t.creator] }),
    index("comments_likes_post_id_idx").on(t.postId),
    index("comments_likes_creator_id_idx").on(t.creator),
    index("comments_likes_post_creator_id_idx").on(t.postId, t.creator),
  ],
);

export type CommentLikeInsert = typeof commentLikes.$inferInsert;
export type commentLikeSelect = typeof commentLikes.$inferSelect;
export type CommentLikeUpdate = Partial<CommentLikeInsert>;
