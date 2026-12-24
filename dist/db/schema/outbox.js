import { index, jsonb, pgTable, timestamp, uuid } from "drizzle-orm/pg-core";
export const notificationOutbox = pgTable("notification_outbox", {
    id: uuid("id").defaultRandom().primaryKey(),
    payload: jsonb("payload").$type().notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    publishedAt: timestamp("published_at"),
}, (table) => [
    index("notification_outbox_pending_idx").on(table.publishedAt, table.createdAt),
]);
