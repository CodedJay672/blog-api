import {
  index,
  pgTable,
  primaryKey,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

import { posts } from "./posts.js";
import { profiles } from "./profiles.js";

export const bookemarks = pgTable(
  "bookmarks",
  {
    postId: uuid("post_id")
      .references(() => posts.id)
      .notNull(),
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
    index("bookmarks_users_id_posts_id_idx").on(t.userId, t.postId),
  ],
);

export type BookmarksSelect = typeof bookemarks.$inferSelect;
export type BookmarksInsert = typeof bookemarks.$inferInsert;
export type BookmarksUpdate = Partial<BookmarksInsert>;
