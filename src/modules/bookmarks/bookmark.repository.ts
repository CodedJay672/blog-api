import { and, eq } from "drizzle-orm";

import db from "@/db/data/index.js";
import { bookmarks, type BookmarksInsert } from "@/db/schema/bookmarks.js";
import { invalidatePostCache } from "../posts/posts.repositories.js";
import { client } from "@/config/redis.js";
import { AppError } from "@/utils/app.error.js";
import { TBookmark } from "@/@types/express/index.js";

const getCacheKey = (input: string) => `bookmarks:${input}`;
const invalidateBookmarksCache = async (input: string) => {
  await client.del(getCacheKey(input));
};

export const bookmarksRepository = {
  async createBookmark(input: BookmarksInsert) {
    const [result] = await db.insert(bookmarks).values(input).returning();

    // invalidate cache
    await invalidatePostCache(result.postId);
    await invalidateBookmarksCache(`${result.userId}:all`);

    return result;
  },

  async removeBookmark(creatorId: string, postId: string) {
    const [result] = await db
      .delete(bookmarks)
      .where(and(eq(bookmarks.userId, creatorId), eq(bookmarks.postId, postId)))
      .returning();

    // invalidate cache
    await invalidatePostCache(result.postId);
    await invalidateBookmarksCache(`${result.userId}:all`);

    return result;
  },

  async getBookmarkFromDB(postId: string, creatorId: string) {
    const result = await db.query.bookmarks.findFirst({
      columns: {
        postId: true,
        createdAt: true,
      },
      where: {
        postId,
        userId: creatorId,
      },
      with: {
        posts: {
          columns: {
            id: true,
            content: true,
            imgUrl: true,
            createdAt: true,
          },
        },
        users: {
          columns: {
            id: true,
            firstName: true,
            lastName: true,
            username: true,
            imgUrl: true,
          },
        },
      },
    });

    return result;
  },

  async getBookmarkById(postId: string, profileId: string): Promise<TBookmark> {
    const cacheKey = getCacheKey(profileId);
    const cachedResponse = await client.get(cacheKey);

    // cache hit
    if (cachedResponse) {
      console.log("CACHE_HIT: Returning bookmark info from cache.");
      return JSON.parse(cachedResponse);
    }

    // cache miss
    const result = await this.getBookmarkFromDB(postId, profileId);
    if (!result) {
      throw new AppError(404, "Bookmark not found.", "NotFound");
    }

    await client.setEx(cacheKey, 3600, JSON.stringify(result));
    return result;
  },

  async getBookmarksFromDB(creatorId: string) {
    const result = await db.query.bookmarks.findMany({
      columns: {
        postId: true,
        createdAt: true,
      },
      where: {
        userId: creatorId,
      },
      with: {
        posts: {
          columns: {
            id: true,
            content: true,
            imgUrl: true,
            createdAt: true,
          },
        },
        users: {
          columns: {
            id: true,
            firstName: true,
            lastName: true,
            username: true,
            imgUrl: true,
          },
        },
      },
    });

    return result;
  },

  async getAllBookmarks(creatorId: string): Promise<TBookmark[]> {
    const cacheKey = getCacheKey(`${creatorId}:all`);
    const cacheResponse = await client.get(cacheKey);

    // cache hit
    if (cacheResponse) {
      console.log("CACHE_HIT: Returning response from cache.");
      return JSON.parse(cacheResponse);
    }

    // cache miss
    const result = await this.getBookmarksFromDB(creatorId);
    if (!result || result.length === 0) {
      return [];
    }

    await client.setEx(cacheKey, 3600, JSON.stringify(result));
    return result;
  },
};
