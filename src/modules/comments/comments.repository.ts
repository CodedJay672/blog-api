import { and, eq } from "drizzle-orm";

import db from "@/db/data/index.js";
import {
  comments,
  CommentsInsert,
  CommentsUpdate,
} from "@/db/schema/comments.js";
import { notificationOutbox } from "@/db/schema/outbox.js";
import { invalidatePostCache } from "../posts/posts.repositories.js";
import { commentLikes } from "@/db/schema/comments-likes.js";
import { client } from "@/config/redis.js";
import { AppError } from "@/utils/app.error.js";
import { TComment } from "@/@types/express/index.js";

const getCacheKey = (input: string) => `comments:${input}`;

export const invalidateCommentsCache = async (input: string) => {
  await client.del(getCacheKey(input));
};

export const commentsRepository = {
  async createComment(data: CommentsInsert, recipientId: string) {
    const result = await db.transaction(async (tx) => {
      const [comment] = await tx.insert(comments).values(data).returning();

      if (comment && comment.author !== recipientId && comment.parentId) {
        await tx.insert(notificationOutbox).values({
          payload: {
            type: "comment",
            actorId: comment.author,
            recipientId,
            postId: comment.parentId,
            commentId: comment.id,
          },
        });
      }

      return comment;
    });

    if (result && result.parentId) {
      invalidatePostCache(result.parentId);
      invalidateCommentsCache(`${result.parentId}:all`);
    }

    return result;
  },

  async getCommentByIdFromDB(commentId: string, profileId: string) {
    const result = await db.query.comments.findFirst({
      columns: {
        id: true,
        content: true,
        imgUrl: true,
        parentId: true,
        createdAt: true,
      },
      where: {
        id: commentId,
      },
      extras: {
        likes: (table, { sql }) =>
          sql<number>`(select count(*) from ${commentLikes} where ${table.id} = ${commentLikes.postId})`.mapWith(
            Number,
          ),
        isLiked: (table, { sql }) =>
          sql<boolean>`exists (select 1 from ${commentLikes} where ${commentLikes.postId} = ${table.id} and ${commentLikes.creator} = ${profileId})`,
      },
      with: {
        creator: {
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

  async getCommentById(
    commentId: string,
    profileId: string,
  ): Promise<TComment> {
    const cacheKey = getCacheKey(commentId);
    const cachedResponse = await client.get(cacheKey);

    // cache hit
    if (cachedResponse) {
      console.log("CACHE_HIT: Return comment from cache.");
      return JSON.parse(cachedResponse);
    }

    const dbResponse = await this.getCommentByIdFromDB(commentId, profileId);
    if (!dbResponse) {
      throw new AppError(404, "Comment not found.", "NotFound");
    }

    // cache miss
    await client.setEx(cacheKey, 3600, JSON.stringify(dbResponse));
    return dbResponse;
  },

  async getPostCommentsFromDB(postId: string, profileId: string) {
    const result = await db.query.comments.findMany({
      columns: {
        id: true,
        content: true,
        imgUrl: true,
        createdAt: true,
        parentId: true,
      },
      extras: {
        likes: (table, { sql }) =>
          sql<number>`(select count(*) from ${commentLikes} where ${table.id} = ${commentLikes.postId})`.mapWith(
            Number,
          ),
        isLiked: (table, { sql }) =>
          sql<boolean>`exists (select 1 from ${commentLikes} where ${table.id} = ${commentLikes.postId} and ${commentLikes.creator} = ${profileId})`,
      },
      where: {
        parentId: postId,
      },
      with: {
        creator: {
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

  async getPostComments(
    postId: string,
    profileId: string,
  ): Promise<TComment[]> {
    const cacheKey = getCacheKey(`${postId}:all`);
    const cacheResponse = await client.get(cacheKey);

    // cache hit
    if (cacheResponse) {
      console.log("CACHE_HIT: Returning comments from cache");
      return JSON.parse(cacheResponse);
    }

    // cache miss
    const result = await this.getPostCommentsFromDB(postId, profileId);
    if (!result) {
      return [];
    }

    await client.setEx(cacheKey, 3600, JSON.stringify(result));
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

    // invalidate the comment cache
    invalidateCommentsCache(commentId);
    invalidateCommentsCache(`${result.parentId}:all`);

    return result;
  },

  async deleteCommentId(commentId: string, commenterId: string) {
    const [result] = await db
      .delete(comments)
      .where(and(eq(comments.id, commentId), eq(comments.author, commenterId)))
      .returning();

    // invalidate comment and post cache
    invalidateCommentsCache(commentId);
    invalidateCommentsCache(`${result.parentId}:all`);
    if (result && result.parentId) {
      invalidatePostCache(result.parentId);
    }

    return { isDeleted: !!result };
  },
};
