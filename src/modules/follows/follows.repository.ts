import { and, eq } from "drizzle-orm";

import db from "@/db/data/index.js";
import { follows, type FollowsInsert } from "@/db/schema/follows.js";

export const followsRepository = {
  async addFollow(input: FollowsInsert) {
    const [result] = await db
      .insert(follows)
      .values({ followerId: input.followerId, followingId: input.followingId })
      .returning({ followingId: follows.followingId });

    return result;
  },

  async removeFollow(profileId: string, followingId: string) {
    const [result] = await db
      .delete(follows)
      .where(
        and(
          eq(follows.followerId, profileId),
          eq(follows.followingId, followingId),
        ),
      )
      .returning();

    return result;
  },

  async getFollow(profileId: string, followingId: string) {
    const [result] = await db
      .select()
      .from(follows)
      .where(
        and(
          eq(follows.followingId, followingId),
          eq(follows.followerId, profileId),
        ),
      );

    return result;
  },
};
