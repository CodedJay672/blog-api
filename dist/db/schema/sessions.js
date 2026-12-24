import { pgTable, timestamp, uuid } from "drizzle-orm/pg-core";
export const sessions = pgTable("sessions", {
    id: uuid("id").defaultRandom().primaryKey(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
        .defaultNow()
        .$onUpdateFn(() => new Date()),
});
