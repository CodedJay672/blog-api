import {
  boolean,
  index,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { users } from "./users.js";

export const refreshTokens = pgTable(
  "refreshTokens",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    tokenHash: text("token_hash").notNull(),
    isRevoked: boolean("is_revoked").default(false),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdateFn(() => new Date()),
  },
  (t) => [
    index("refresh_token_user_id_idx").on(t.userId),
    uniqueIndex("refresh_token_hash_unique_idx").on(t.tokenHash),
  ],
);

export type RefreshTokensSelect = typeof refreshTokens.$inferSelect;
export type RefreshTokensInsert = typeof refreshTokens.$inferInsert;
export type RefreshTokensUpdate = Partial<RefreshTokensInsert>;
