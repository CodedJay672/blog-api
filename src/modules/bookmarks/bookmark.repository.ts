import { and, eq } from "drizzle-orm";

import db from "@/db/data/index.js";
import { bookmarks, type BookmarksInsert } from "@/db/schema/bookmarks.js";
import { invalidatePostCache } from "../posts/posts.repositories.js";
import { invalidateProfileCache } from "../profiles/profiles.repositories.js";

export const bookmarksRepository = {
  async createBookmark(userId: string | null, input: BookmarksInsert) {
    const [result] = await db.insert(bookmarks).values(input).returning();

    if (result) {
      await invalidatePostCache(result.postId);
      if (userId) {
        await invalidateProfileCache(userId);
      }
    }

    return result;
  },

  async removeBookmark(
    userId: string | null,
    creatorId: string,
    postId: string,
  ) {
    const [result] = await db
      .delete(bookmarks)
      .where(and(eq(bookmarks.userId, creatorId), eq(bookmarks.postId, postId)))
      .returning();

    if (result) {
      console.log("Invalidating the cache.");
      await invalidatePostCache(result.postId);
      if (userId) {
        await invalidateProfileCache(userId);
      }
    }

    return result;
  },

  async getBookmark(creatorId: string, postId: string) {
    const [result] = await db
      .select({ userId: bookmarks.userId, postId: bookmarks.postId })
      .from(bookmarks)
      .where(
        and(eq(bookmarks.userId, creatorId), eq(bookmarks.postId, postId)),
      );

    return result;
  },
};
