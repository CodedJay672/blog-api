import {
  pgTable,
  text,
  timestamp,
  unique,
  uniqueIndex,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";

import { users } from "./users.js";

export const profiles = pgTable(
  "profiles",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    firstName: varchar("first_name", { length: 200 }).notNull(),
    lastName: varchar("last_name", { length: 200 }).notNull(),
    username: varchar("username", { length: 100 }),
    imgUrl: text("img_url"),
    imageId: varchar("image_id", { length: 100 }),
    userId: uuid("user_id").references(() => users.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .$onUpdateFn(() => new Date()),
  },
  (table) => [
    unique("unique_profile_by_username").on(table.username),
    uniqueIndex("profile_by_username_idx").on(table.username),
    uniqueIndex("profiles_user_id_idx").on(table.userId),
  ],
);

export type ProfilesSelect = typeof profiles.$inferSelect;
export type ProfilesInsert = typeof profiles.$inferInsert;
export type ProfilesUpdate = Partial<ProfilesInsert>;
