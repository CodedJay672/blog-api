import { sql } from "drizzle-orm";
import {
  boolean,
  pgEnum,
  pgTable,
  timestamp,
  unique,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";

export const tokenPurpose = ["registration", "password-reset"] as const;
export const tokenPurposeEnum = pgEnum("token_purpose", tokenPurpose);

export const otp = pgTable(
  "otp",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    codeHash: varchar("code_hash", { length: 255 }).notNull(),
    email: varchar("email", { length: 255 }).notNull().unique(),
    purpose: tokenPurposeEnum().default("registration"),
    expiresAt: timestamp("expires_at")
      .default(sql`(now() + '00:10:00'::interval)`)
      .notNull(),
    isConsumed: boolean("is_consumed").default(false),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").$defaultFn(() => new Date()),
  },
  (t) => [unique("unique_purpose_hash_otp").on(t.purpose, t.codeHash)],
);

export type OTPSelect = typeof otp.$inferSelect;
export type OTPInsert = typeof otp.$inferInsert;
export type OTPUpdate = Partial<OTPInsert>;
