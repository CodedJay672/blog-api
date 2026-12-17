import type { NotificationOutboxPayload } from "@/@types/express/index.js";
import { index, jsonb, pgTable, timestamp, uuid } from "drizzle-orm/pg-core";

export const notificationOutbox = pgTable(
  "notification_outbox",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    payload: jsonb("payload").$type<NotificationOutboxPayload>().notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    publishedAt: timestamp("published_at"),
  },
  (table) => [
    index("notification_outbox_pending_idx").on(
      table.publishedAt,
      table.createdAt,
    ),
  ],
);

export type NotificationOutboxSelect = typeof notificationOutbox.$inferSelect;
export type NotificationOutboxInsert = typeof notificationOutbox.$inferInsert;
