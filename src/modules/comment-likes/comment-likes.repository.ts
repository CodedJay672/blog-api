import db from "@/db/data/index.js";
import { and, eq } from "drizzle-orm";

import {
  commentLikes,
  type CommentLikeInsert,
} from "@/db/schema/comments-likes.js";

export const commentLikeRepository = {
  async addCommentLike(input: CommentLikeInsert) {
    const [result] = await db.insert(commentLikes).values(input).returning();

    return result;
  },

  async removeCommentLike(commentId: string, profileId: string) {
    const [result] = await db
      .delete(commentLikes)
      .where(
        and(
          eq(commentLikes.postId, commentId),
          eq(commentLikes.creator, profileId),
        ),
      )
      .returning();

    return result;
  },

  async getCommentLike(commentId: string, profileId: string) {
    const [result] = await db
      .select()
      .from(commentLikes)
      .where(
        and(
          eq(commentLikes.postId, commentId),
          eq(commentLikes.creator, profileId),
        ),
      );

    return result;
  },
};
