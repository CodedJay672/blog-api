import { and, eq } from "drizzle-orm";

import db from "@/db/data/index.js";
import { likes } from "@/db/schema/likes.js";

export const likesRepository = {
  async addLike(postId: string, creatorId: string) {
    const [result] = await db
      .insert(likes)
      .values({ postId, userId: creatorId })
      .returning();

    return result;
  },

  async removeLike(postId: string, creatorId: string) {
    const [result] = await db
      .delete(likes)
      .where(and(eq(likes.postId, postId), eq(likes.userId, creatorId)))
      .returning();

    return result;
  },
};
