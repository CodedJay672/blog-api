var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
import { and, eq } from "drizzle-orm";
import db from "../../db/data/index.js";
import { bookmarks } from "../../db/schema/bookmarks.js";
import { invalidatePostCache } from "../posts/posts.repositories.js";
import { client } from "../../config/redis.js";
import { AppError } from "../../utils/app.error.js";
const getCacheKey = (input) => `bookmarks:${input}`;
const invalidateBookmarksCache = (input) => __awaiter(void 0, void 0, void 0, function* () {
    yield client.del(getCacheKey(input));
});
export const bookmarksRepository = {
    createBookmark(input) {
        return __awaiter(this, void 0, void 0, function* () {
            const [result] = yield db.insert(bookmarks).values(input).returning();
            // invalidate cache
            yield invalidatePostCache(result.postId);
            yield invalidateBookmarksCache(`${result.userId}:all`);
            return result;
        });
    },
    removeBookmark(creatorId, postId) {
        return __awaiter(this, void 0, void 0, function* () {
            const [result] = yield db
                .delete(bookmarks)
                .where(and(eq(bookmarks.userId, creatorId), eq(bookmarks.postId, postId)))
                .returning();
            // invalidate cache
            yield invalidatePostCache(result.postId);
            yield invalidateBookmarksCache(`${result.userId}:all`);
            return result;
        });
    },
    getBookmarkFromDB(postId, creatorId) {
        return __awaiter(this, void 0, void 0, function* () {
            const result = yield db.query.bookmarks.findFirst({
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
        });
    },
    getBookmarkById(postId, profileId) {
        return __awaiter(this, void 0, void 0, function* () {
            const cacheKey = getCacheKey(profileId);
            const cachedResponse = yield client.get(cacheKey);
            // cache hit
            if (cachedResponse) {
                console.log("CACHE_HIT: Returning bookmark info from cache.");
                return JSON.parse(cachedResponse);
            }
            // cache miss
            const result = yield this.getBookmarkFromDB(postId, profileId);
            if (!result) {
                throw new AppError(404, "Bookmark not found.", "NotFound");
            }
            yield client.setEx(cacheKey, 3600, JSON.stringify(result));
            return result;
        });
    },
    getBookmarksFromDB(creatorId) {
        return __awaiter(this, void 0, void 0, function* () {
            const result = yield db.query.bookmarks.findMany({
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
        });
    },
    getAllBookmarks(creatorId) {
        return __awaiter(this, void 0, void 0, function* () {
            const cacheKey = getCacheKey(`${creatorId}:all`);
            const cacheResponse = yield client.get(cacheKey);
            // cache hit
            if (cacheResponse) {
                console.log("CACHE_HIT: Returning response from cache.");
                return JSON.parse(cacheResponse);
            }
            // cache miss
            const result = yield this.getBookmarksFromDB(creatorId);
            if (!result || result.length === 0) {
                return [];
            }
            yield client.setEx(cacheKey, 3600, JSON.stringify(result));
            return result;
        });
    },
};
