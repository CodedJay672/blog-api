import { index, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

export const emailOutbox = pgTable(
  "email_outbox",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    encryptedPayload: text("encrypted_payload").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    publishedAt: timestamp("published_at"),
    sentAt: timestamp("sent_at"),
    processedAt: timestamp("processed_at"),
  },
  (table) => [
    index("email_outbox_pending_idx").on(table.publishedAt, table.createdAt),
  ],
);

export type EmailOutboxSelect = typeof emailOutbox.$inferSelect;
export type EmailOutboxInsert = typeof emailOutbox.$inferInsert;
