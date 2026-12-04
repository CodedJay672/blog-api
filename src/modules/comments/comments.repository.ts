import { and, eq } from "drizzle-orm";

import db from "@/db/data/index.js";
import {
  comments,
  CommentsInsert,
  CommentsUpdate,
} from "@/db/schema/comments.js";

export const commentsRepository = {
  async createComment(data: CommentsInsert) {
    const [result] = await db.insert(comments).values(data).returning();

    return result;
  },

  async getCommentById(commentId: string) {
    const result = await db.query.comments.findFirst({
      where: {
        id: commentId,
      },
      with: {
        creator: {
          columns: {
            id: true,
            firstName: true,
            lastName: true,
            username: true,
          },
        },
        likes: {
          columns: {
            id: true,
            creator: true,
          },
        },
      },
    });

    return result;
  },

  async updateCommentById(
    commentId: string,
    commenterId: string,
    data: CommentsUpdate,
  ) {
    const [result] = await db
      .update(comments)
      .set(data)
      .where(and(eq(comments.id, commentId), eq(comments.author, commenterId)))
      .returning();

    return result;
  },

  async deleteCommentId(commentId: string, commenterId: string) {
    const [result] = await db
      .delete(comments)
      .where(and(eq(comments.id, commentId), eq(comments.author, commenterId)))
      .returning();

    return { isDeleted: !!result };
  },
};
