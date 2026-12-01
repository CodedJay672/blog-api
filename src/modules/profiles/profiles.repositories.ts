import { and, eq } from "drizzle-orm";

import db from "@/db/data/index.js";
import {
  profiles,
  ProfilesInsert,
  ProfilesUpdate,
} from "@/db/schema/profiles.js";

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

  async selectProfileWithUserInfo(userId: string, profileId?: string) {
    const profileWithUser = await db.query.profiles.findFirst({
      columns: {
        id: true,
        firstName: true,
        lastName: true,
        username: true,
      },
      where: {
        ...(profileId && { id: profileId }),
        userId: userId,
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

  async updateProfile(
    userId: string,
    profileId: string,
    input: ProfilesUpdate,
  ) {
    const [profile] = await db
      .update(profiles)
      .set(input)
      .where(and(eq(profiles.id, profileId), eq(profiles.userId, userId)))
      .returning({
        id: profiles.id,
        firstName: profiles.firstName,
        lastName: profiles.lastName,
        username: profiles.username,
      });

    return profile;
  },

  async deleteProfile(userId: string, profileId: string) {
    const [profile] = await db
      .delete(profiles)
      .where(and(eq(profiles.userId, userId), eq(profiles.id, profileId)))
      .returning({
        id: profiles.id,
        firstName: profiles.firstName,
        lastName: profiles.lastName,
        username: profiles.username,
      });

    return profile;
  },
};
