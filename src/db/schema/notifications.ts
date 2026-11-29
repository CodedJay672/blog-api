import { pgEnum, pgTable, timestamp, uuid } from "drizzle-orm/pg-core";
import { posts } from "./posts.js";
import { profiles } from "./profiles.js";
import { comments } from "./comments.js";

export const notificationType = ["follow", "likes", "comments"] as const;
export const notificationTypeEnum = pgEnum(
  "notification_type",
  notificationType,
);

export const notifications = pgTable("notifications", {
  id: uuid("id").defaultRandom().primaryKey(),
  type: notificationTypeEnum().notNull().default("likes"),
  post: uuid("post").references(() => posts.id),
  user: uuid("user").references(() => profiles.id),
  comment: uuid("comment").references(() => comments.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .notNull()
    .$onUpdateFn(() => new Date()),
});

export type NotifsSelect = typeof notifications.$inferSelect;
export type NotifsInsert = typeof notifications.$inferInsert;
export type NotifsUpdate = Partial<NotifsInsert>;
