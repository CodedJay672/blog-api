import db from "@/db/data/index.js";
import { bookmarks, type BookmarksInsert } from "@/db/schema/bookmarks.js";
import { and, eq } from "drizzle-orm";
import { invalidatePostCache } from "../posts/posts.repositories.js";

export const bookmarksRepository = {
  async createBookmark(input: BookmarksInsert) {
    const [result] = await db.insert(bookmarks).values(input).returning();

    if (result) {
      invalidatePostCache(result.postId);
    }

    return result;
  },

  async removeBookmark(creatorId: string, postId: string) {
    const [result] = await db
      .delete(bookmarks)
      .where(and(eq(bookmarks.userId, creatorId), eq(bookmarks.postId, postId)))
      .returning();

    if (result) {
      console.log("Invalidating the cache.");
      invalidatePostCache(result.postId);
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
