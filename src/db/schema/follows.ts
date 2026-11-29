import {
  index,
  pgTable,
  primaryKey,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

export const follows = pgTable(
  "follows",
  {
    followerId: uuid("follower_id"),
    followingId: uuid("following_id"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at")
      .notNull()
      .$onUpdateFn(() => new Date()),
  },
  (t) => [
    primaryKey({ columns: [t.followerId, t.followingId] }),
    index("follows_following_id_idx").on(t.followingId),
    index("follows_follower_id_idx").on(t.followerId),
    index("follows_follower_follower_idx").on(t.followerId, t.followingId),
  ],
);


export type FollowsSelect = typeof follows.$inferSelect;
export type FollowsInsert = typeof follows.$inferInsert;
export type FollowsUpdate = Partial<FollowsInsert>;
