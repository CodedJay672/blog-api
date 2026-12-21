import {
  index,
  pgTable,
  text,
  timestamp,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
import { profiles } from "./profiles.js";

export const posts = pgTable(
  "posts",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    content: text("content").notNull(),
    imgUrl: text("img_url"),
    imageId: varchar("image_id", { length: 100 }),
    authorId: uuid("author_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdateFn(() => new Date()),
  },
  (table) => [
    index("posts_author_id_idx").on(table.authorId.desc()),
    index("posts_id_idx").on(table.id),
  ],
);

export type PostsSelect = typeof posts.$inferSelect;
export type PostsInsert = typeof posts.$inferInsert;
export type PostsUpdate = Partial<PostsInsert>;
