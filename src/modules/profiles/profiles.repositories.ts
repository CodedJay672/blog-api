import { and, eq } from "drizzle-orm";

import db from "@/db/data/index.js";
import {
  profiles,
  ProfilesInsert,
  ProfilesUpdate,
} from "@/db/schema/profiles.js";
import { users } from "@/db/schema/users.js";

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

  async selectProfileWithUserInfo(input: string) {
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

  async getProfileByUserId(userId: string) {
    const [profile] = await db
      .select({
        id: profiles.id,
        username: profiles.username,
      })
      .from(profiles)
      .where(eq(profiles.userId, userId));

    return profile;
  },

  async getUserProfileByUsername(username: string) {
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
      });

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
        });

      if (!deletedProfile || !deletedProfile.userId) return null;

      const [deletedUser] = await tx
        .delete(users)
        .where(eq(users.id, deletedProfile.userId))
        .returning({ id: users.id, email: users.email });
    });

    return profile;
  },
};
