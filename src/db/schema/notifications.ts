import {
  index,
  pgEnum,
  pgTable,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { comments } from "./comments.js";
import { posts } from "./posts.js";
import { profiles } from "./profiles.js";

export const notificationType = ["follow", "like", "comment"] as const;
export const notificationState = ["read", "unread"] as const;

export const notificationTypeEnum = pgEnum(
  "notification_type",
  notificationType,
);
export const notificationStateEnum = pgEnum(
  "notification_state",
  notificationState,
);

export const notifications = pgTable(
  "notifications",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    type: notificationTypeEnum().notNull(),
    recipientId: uuid("recipient_id")
      .references(() => profiles.id, { onDelete: "cascade" })
      .notNull(),
    actorId: uuid("actor_id")
      .references(() => profiles.id, { onDelete: "cascade" })
      .notNull(),
    postId: uuid("post_id").references(() => posts.id, {
      onDelete: "set null",
    }),
    commentId: uuid("comment_id").references(() => comments.id, {
      onDelete: "set null",
    }),
    sourceEventId: uuid("source_event_id").notNull(),
    state: notificationStateEnum().notNull().default("unread"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .notNull()
      .$onUpdateFn(() => new Date()),
  },
  (table) => [
    uniqueIndex("notifications_source_event_id_idx").on(table.sourceEventId),
    index("notifications_recipient_created_at_idx").on(
      table.recipientId,
      table.createdAt,
    ),
    index("notifications_recipient_state_created_at_idx").on(
      table.recipientId,
      table.state,
      table.createdAt,
    ),
  ],
);

export type NotificationType = (typeof notificationType)[number];
export type NotificationState = (typeof notificationState)[number];
export type NotificationsSelect = typeof notifications.$inferSelect;
export type NotificationsInsert = typeof notifications.$inferInsert;
export type NotificationsUpdate = Partial<NotificationsInsert>;
