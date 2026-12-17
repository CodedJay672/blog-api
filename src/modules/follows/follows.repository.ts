import { and, eq } from "drizzle-orm";

import { client } from "@/config/redis.js";
import db from "@/db/data/index.js";
import { follows, type FollowsInsert } from "@/db/schema/follows.js";
import { notificationOutbox } from "@/db/schema/outbox.js";

const getFollowCacheKey = (followId: string) => `follows:${followId}`;

const invalidateFollowCache = async (key: string) => {
  await client.del(getFollowCacheKey(key));
};

export const followsRepository = {
  async addFollow(input: FollowsInsert) {
    const followerId = input.followerId;
    const followingId = input.followingId;
    if (!followerId || !followingId) {
      throw new Error("Follower and followed profile IDs are required.");
    }

    const result = await db.transaction(async (tx) => {
      const [follow] = await tx
        .insert(follows)
        .values({ followerId, followingId })
        .onConflictDoNothing()
        .returning({ followingId: follows.followingId });

      if (follow && followerId !== followingId) {
        await tx.insert(notificationOutbox).values({
          payload: {
            type: "follow",
            actorId: followerId,
            recipientId: followingId,
          },
        });
      }

      return follow;
    });

    if (result) {
      await invalidateFollowCache(`${followerId}:following`);
    }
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

    // invalidate  follows cache
    await invalidateFollowCache(`${profileId}:following`);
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

  async getAllFollowingFromDB(profileId: string) {
    const result = await db.query.follows.findMany({
      where: {
        followerId: profileId,
      },
      with: {
        followingProfile: {
          columns: {
            id: true,
            firstName: true,
            lastName: true,
            imgUrl: true,
            username: true,
          },
        },
      },
    });

    return result;
  },

  async getAllFollowing(profileId: string) {
    const cacheKey = getFollowCacheKey(`${profileId}:following`);
    const cacheResponse = await client.get(cacheKey);

    // cache hit
    if (cacheResponse) {
      console.log("CACHE_HIT: Response returned from cache.");
      return JSON.parse(cacheResponse);
    }

    // cache miss
    const dbResult = await this.getAllFollowingFromDB(profileId);
    if (dbResult.length > 0) {
      await client.setEx(cacheKey, 3600, JSON.stringify(dbResult));
    }

    return dbResult;
  },

  async getAllFollowersFromDB(profileId: string) {
    const result = await db.query.follows.findMany({
      where: {
        followingId: profileId,
      },
      with: {
        followerProfile: {
          columns: {
            id: true,
            firstName: true,
            lastName: true,
            imgUrl: true,
            username: true,
          },
        },
      },
    });

    return result;
  },

  async getAllFollowers(profileId: string) {
    const cacheKey = getFollowCacheKey(`${profileId}:followers`);
    const cacheResult = await client.get(cacheKey);

    //cache hit
    if (cacheResult) {
      console.log("CACHE_HIT: Returning followers from cache");
      return JSON.parse(cacheResult);
    }

    // cache miss
    const dbResult = await this.getAllFollowersFromDB(profileId);
    if (dbResult.length > 0) {
      await client.setEx(cacheKey, 3600, JSON.stringify(dbResult));
    }

    return dbResult;
  },
};
