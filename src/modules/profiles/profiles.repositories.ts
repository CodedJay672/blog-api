import { eq } from "drizzle-orm";

import db from "@/db/data/index.js";
import {
  profiles,
  ProfilesInsert,
  ProfilesUpdate,
} from "@/db/schema/profiles.js";
import { users } from "@/db/schema/users.js";
import { client } from "@/config/redis.js";

const getCacheKey = (input: string) => `profile:${input}`;

export const profilesRepository = {
  async createProfile(input: ProfilesInsert) {
    const [profile] = await db.insert(profiles).values(input).returning({
      id: profiles.id,
      firstName: profiles.firstName,
      lastName: profiles.lastName,
      userName: profiles.username,
    });

    return profile;
  },

  async selectProfileWithUserInfoFromDB(input: string) {
    const profileWithUser = await db.query.profiles.findFirst({
      columns: {
        id: true,
        firstName: true,
        lastName: true,
        username: true,
      },
      where: {
        userId: input,
      },
      with: {
        user: {
          columns: {
            id: true,
            email: true,
            isVerified: true,
          },
        },
        saved: {
          limit: 20,
        },
        posts: {
          limit: 20,
        },
        followers: true,
        following: true,
      },
    });

    return profileWithUser;
  },

  async selectProfileWithUserInfo(input: string) {
    const cacheKey = getCacheKey(input);
    const cachedProfile = await client.get(cacheKey);

    // if profile is found in cache, return it
    if (cachedProfile) {
      console.log("CACHE_HIT: Returning profile from cache.");
      return JSON.parse(cachedProfile);
    }

    // else, fetch the profile from the database
    const profileWithUser = await this.selectProfileWithUserInfoFromDB(input);

    // if profile is not found return null
    if (!profileWithUser) {
      return null;
    }

    // store the profile in cache for future requests
    await client.setEx(cacheKey, 3600, JSON.stringify(profileWithUser));

    console.log("CACHE_MISS: Fetching profile from database.");
    return profileWithUser;
  },

  async getProfileByUserIdFromDB(userId: string) {
    const [profile] = await db
      .select({
        id: profiles.id,
        username: profiles.username,
      })
      .from(profiles)
      .where(eq(profiles.userId, userId));

    return profile;
  },

  async getProfileByUserId(userId: string) {
    const cacheKey = getCacheKey(userId);
    const cachedProfile = await client.get(cacheKey);

    // if profile is found in cache, return it
    if (cachedProfile) {
      console.log("CACHE_HIT: Returning profile from cache.");
      return JSON.parse(cachedProfile);
    }

    // else, fetch the profile from the database
    const profile = await this.getProfileByUserIdFromDB(userId);

    // if profile is not found return null
    if (!profile) {
      return null;
    }

    // store the profile in cache for future requests
    await client.setEx(cacheKey, 3600, JSON.stringify(profile));

    console.log("CACHE_MISS: Fetching profile from database.");
    return profile;
  },

  async getUserProfileByUsernameFromDB(username: string) {
    const profileWithUser = await db.query.profiles.findFirst({
      columns: {
        id: true,
        firstName: true,
        lastName: true,
        username: true,
      },
      where: {
        username,
      },
      with: {
        user: {
          columns: {
            id: true,
            email: true,
            isVerified: true,
          },
        },
        posts: {
          limit: 20,
        },
        followers: true,
        following: true,
      },
    });

    return profileWithUser;
  },

  async getUserProfileByUsername(username: string) {
    const cacheKey = getCacheKey(username);
    const cachedProfile = await client.get(cacheKey);

    // if profile is found in cache, return it.
    if (cachedProfile) {
      console.log("CACHE_HIT: Returning profile from cache.");
      return JSON.parse(cachedProfile);
    }

    // else, fetch the profile from the database
    const profileWithUser = await this.getUserProfileByUsernameFromDB(username);

    // if profile is not found, return null
    if (!profileWithUser) {
      return null;
    }

    // store the profile in cache for future requests
    await client.setEx(cacheKey, 3600, JSON.stringify(profileWithUser));

    console.log("CACHE_MISS: Fetching profile from database.");
    return profileWithUser;
  },

  async updateProfile(profileId: string, input: ProfilesUpdate) {
    const cacheKey = getCacheKey(profileId);

    const [profile] = await db
      .update(profiles)
      .set(input)
      .where(eq(profiles.id, profileId))
      .returning({
        id: profiles.id,
        firstName: profiles.firstName,
        lastName: profiles.lastName,
        username: profiles.username,
        userId: profiles.userId,
      });

    // on successful update, delete the cache for this profile
    if (profile && profile.username && profile.userId) {
      await client.del(cacheKey);
      await client.del(getCacheKey(profile.username));
      await client.del(getCacheKey(profile.userId));
    }
    return profile;
  },

  async deleteProfile(profileId: string) {
    const cacheKey = getCacheKey(profileId);

    const profile = await db.transaction(async (tx) => {
      const [deletedProfile] = await tx
        .delete(profiles)
        .where(eq(profiles.id, profileId))
        .returning({
          id: profiles.id,
          userId: profiles.userId,
        });

      if (!deletedProfile || !deletedProfile.userId) return null;

      const [deletedUser] = await tx
        .delete(users)
        .where(eq(users.id, deletedProfile.userId))
        .returning({ id: users.id, email: users.email });

      return deletedUser;
    });

    // on successful deletion, delete the cache for this profile
    if (profile) {
      await client.del(cacheKey);
    }

    return profile;
  },
};
