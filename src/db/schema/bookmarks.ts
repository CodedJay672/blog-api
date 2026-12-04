import {
  index,
  pgTable,
  primaryKey,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

import { posts } from "./posts.js";
import { profiles } from "./profiles.js";

export const bookmarks = pgTable(
  "bookmarks",
  {
    postId: uuid("post_id")
      .notNull()
      .references(() => posts.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdateFn(() => new Date()),
  },
  (t) => [
    primaryKey({ columns: [t.userId, t.postId] }),
    index("bookmarks_post_id_idx").on(t.postId),
    index("bookmarks_users_id_idx").on(t.userId),
    uniqueIndex("bookmarks_users_id_posts_id_idx").on(t.userId, t.postId),
  ],
);

export type BookmarksSelect = typeof bookmarks.$inferSelect;
export type BookmarksInsert = typeof bookmarks.$inferInsert;
export type BookmarksUpdate = Partial<BookmarksInsert>;
