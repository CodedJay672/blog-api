import { eq } from "drizzle-orm";

import db from "@/db/data/index.js";
import {
  profiles,
  ProfilesInsert,
  ProfilesUpdate,
} from "@/db/schema/profiles.js";
import { users } from "@/db/schema/users.js";
import { client } from "@/config/redis.js";
import { TProfileWithUser } from "@/@types/express/index.js";
import { posts } from "@/db/schema/posts.js";
import { follows } from "@/db/schema/follows.js";

const getCacheKey = (input: string) => `profile:${input}`;

export const invalidateProfileCache = async (input: string) => {
  await client.del(getCacheKey(input));
};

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
        imgUrl: true,
        imageId: true,
      },
      where: {
        userId: input,
      },
      extras: {
        posts: (tab, { sql }) =>
          sql<number>`(select count(*) from ${posts} where ${tab.id} = ${posts.authorId})`.mapWith(
            Number,
          ),
        following: (tab, { sql }) =>
          sql<number>`(select count(*) from ${follows} where ${tab.id} = ${follows.followerId})`.mapWith(
            Number,
          ),
        followers: (tab, { sql }) =>
          sql<number>`(select count(*) from ${follows} where ${tab.id} = ${follows.followingId})`.mapWith(
            Number,
          ),
      },
      with: {
        user: {
          columns: {
            id: true,
            email: true,
            isVerified: true,
          },
        },
      },
    });

    return profileWithUser;
  },

  async selectProfileWithUserInfo(
    input: string,
  ): Promise<TProfileWithUser | null> {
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

  async getUserProfileByUsernameFromDB(username: string) {
    const profileWithUser = await db.query.profiles.findFirst({
      columns: {
        id: true,
        firstName: true,
        lastName: true,
        username: true,
        imageId: true,
        imgUrl: true,
      },
      where: {
        username,
      },
      extras: {
        posts: (tab, { sql }) =>
          sql<number>`(select count(*) from ${posts} where ${tab.id} = ${posts.authorId})`.mapWith(
            Number,
          ),
        following: (tab, { sql }) =>
          sql<number>`(select count(*) from ${follows} where ${tab.id} = ${follows.followerId})`.mapWith(
            Number,
          ),
        followers: (tab, { sql }) =>
          sql<number>`(select count(*) from ${follows} where ${tab.id} = ${follows.followingId})`.mapWith(
            Number,
          ),
      },
      with: {
        user: {
          columns: {
            id: true,
            email: true,
            isVerified: true,
          },
        },
      },
    });

    return profileWithUser;
  },

  async getUserProfileByUsername(
    username: string,
  ): Promise<TProfileWithUser | null> {
    const cacheKey = getCacheKey(`username:${username}`);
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
      await invalidateProfileCache(profile.userId);
      await invalidateProfileCache(`username:${profile.username}`);
    }
    return profile;
  },

  async deleteProfile(profileId: string) {
    const profile = await db.transaction(async (tx) => {
      const [deletedProfile] = await tx
        .delete(profiles)
        .where(eq(profiles.id, profileId))
        .returning({
          id: profiles.id,
          userId: profiles.userId,
          username: profiles.username,
        });

      if (!deletedProfile || !deletedProfile.userId) return null;

      const [deletedUser] = await tx
        .delete(users)
        .where(eq(users.id, deletedProfile.userId))
        .returning({ id: users.id, email: users.email });

      return {
        userId: deletedUser.id,
        profileId: deletedProfile.id,
        username: deletedProfile.username,
      };
    });

    // on successful deletion, delete the cache for this profile
    if (profile) {
      await invalidateProfileCache(profile.userId);
    }

    return profile;
  },
};
