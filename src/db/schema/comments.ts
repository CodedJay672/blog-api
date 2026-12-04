import { index, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

import { profiles } from "./profiles.js";
import { posts } from "./posts.js";

export const comments = pgTable(
  "comments",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    content: text("content").notNull(),
    author: uuid("author")
      .references(() => profiles.id, { onDelete: "cascade" })
      .notNull(),
    imgUrl: text("img_url"),
    parentId: uuid("parent_id").references(() => posts.id, {
      onDelete: "cascade",
    }),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdateFn(() => new Date()),
  },
  (table) => [
    index("comments_parent_post_id_idx").on(table.id, table.parentId),
    index("comment_author_id_idx").on(table.author),
  ],
);

export type CommentsSelect = typeof comments.$inferSelect;
export type CommentsInsert = typeof comments.$inferInsert;
export type CommentsUpdate = Partial<CommentsInsert>;
