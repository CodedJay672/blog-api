import {
  index,
  pgTable,
  primaryKey,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { posts } from "./posts.js";
import { profiles } from "./profiles.js";

export const likes = pgTable(
  "likes",
  {
    postId: uuid("post_id")
      .references(() => posts.id, { onDelete: "cascade" })
      .notNull(),
    userId: uuid("user_id")
      .references(() => profiles.id, { onDelete: "cascade" })
      .notNull(),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").$onUpdate(() => new Date()),
  },
  (t) => [
    primaryKey({ columns: [t.postId, t.userId] }),
    index("likes_post_id_idx").on(t.postId),
    index("likes_user_id_idx").on(t.userId),
    index("likes_post_id_user_id_idx").on(t.postId, t.userId),
  ],
);

export type LikesSelect = typeof likes.$inferSelect;
export type LikesInsert = typeof likes.$inferInsert;
export type LikesUpdate = Partial<LikesInsert>;
