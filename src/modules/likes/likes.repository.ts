import { and, eq } from "drizzle-orm";

import db from "@/db/data/index.js";
import { likes } from "@/db/schema/likes.js";
import { notificationOutbox } from "@/db/schema/outbox.js";

export const likesRepository = {
  async addLike(postId: string, creatorId: string, recipientId: string) {
    return db.transaction(async (tx) => {
      const [result] = await tx
        .insert(likes)
        .values({ postId, userId: creatorId })
        .onConflictDoNothing()
        .returning();

      if (result && creatorId !== recipientId) {
        await tx.insert(notificationOutbox).values({
          payload: {
            type: "like",
            actorId: creatorId,
            recipientId,
            postId,
          },
        });
      }

      return result;
    });
  },

  async removeLike(postId: string, creatorId: string) {
    const [result] = await db
      .delete(likes)
      .where(and(eq(likes.postId, postId), eq(likes.userId, creatorId)))
      .returning();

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
