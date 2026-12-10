import { and, eq } from "drizzle-orm";

import db from "@/db/data/index.js";
import { likes } from "@/db/schema/likes.js";
import { invalidatePostCache } from "../posts/posts.repositories.js";

export const likesRepository = {
  async addLike(postId: string, creatorId: string) {
    const [result] = await db
      .insert(likes)
      .values({ postId, userId: creatorId })
      .returning();

    if (result) {
      invalidatePostCache(postId);
    }

    return result;
  },

  async removeLike(postId: string, creatorId: string) {
    const [result] = await db
      .delete(likes)
      .where(and(eq(likes.postId, postId), eq(likes.userId, creatorId)))
      .returning();

    if (result) {
      invalidatePostCache(postId);
    }

    return result;
  },

  async getLikeByProfileId(postId: string, profileId: string) {
    const [like] = await db
      .select()
      .from(likes)
      .where(and(eq(likes.postId, postId), eq(likes.userId, profileId)));

    return like;
  },
};
