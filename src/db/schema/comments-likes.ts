import {
  index,
  pgTable,
  primaryKey,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { profiles } from "./profiles.js";
import { comments } from "./comments.js";

export const commentLikes = pgTable(
  "comments_likes",
  {
    creator: uuid("creator").references(() => profiles.id, {
      onDelete: "cascade",
    }),
    postId: uuid("post_id").references(() => comments.id, {
      onDelete: "cascade",
    }),
    createAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdateFn(() => new Date()),
  },
  (t) => [
    primaryKey({ columns: [t.postId, t.creator] }),
    index("comments_likes_post_id_idx").on(t.postId),
    index("comments_likes_creator_id_idx").on(t.creator),
    uniqueIndex("comments_likes_post_creator_id_idx").on(t.postId, t.creator),
  ],
);

export type CommentLikeInsert = typeof commentLikes.$inferInsert;
export type commentLikeSelect = typeof commentLikes.$inferSelect;
export type CommentLikeUpdate = Partial<CommentLikeInsert>;
