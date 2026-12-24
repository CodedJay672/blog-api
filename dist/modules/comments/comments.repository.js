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
import { comments, } from "../../db/schema/comments.js";
import { notificationOutbox } from "../../db/schema/outbox.js";
import { invalidatePostCache } from "../posts/posts.repositories.js";
import { commentLikes } from "../../db/schema/comments-likes.js";
import { client } from "../../config/redis.js";
import { AppError } from "../../utils/app.error.js";
const getCacheKey = (input) => `comments:${input}`;
export const invalidateCommentsCache = (input) => __awaiter(void 0, void 0, void 0, function* () {
    yield client.del(getCacheKey(input));
});
export const commentsRepository = {
    createComment(data, recipientId) {
        return __awaiter(this, void 0, void 0, function* () {
            const result = yield db.transaction((tx) => __awaiter(this, void 0, void 0, function* () {
                const [comment] = yield tx.insert(comments).values(data).returning();
                if (comment && comment.author !== recipientId && comment.parentId) {
                    yield tx.insert(notificationOutbox).values({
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
            }));
            if (result && result.parentId) {
                invalidatePostCache(result.parentId);
                invalidateCommentsCache(`${result.parentId}:all`);
            }
            return result;
        });
    },
    getCommentByIdFromDB(commentId, profileId) {
        return __awaiter(this, void 0, void 0, function* () {
            const result = yield db.query.comments.findFirst({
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
                    likes: (table, { sql }) => sql `(select count(*) from ${commentLikes} where ${table.id} = ${commentLikes.postId})`.mapWith(Number),
                    isLiked: (table, { sql }) => sql `exists (select 1 from ${commentLikes} where ${commentLikes.postId} = ${table.id} and ${commentLikes.creator} = ${profileId})`,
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
        });
    },
    getCommentById(commentId, profileId) {
        return __awaiter(this, void 0, void 0, function* () {
            const cacheKey = getCacheKey(commentId);
            const cachedResponse = yield client.get(cacheKey);
            // cache hit
            if (cachedResponse) {
                console.log("CACHE_HIT: Return comment from cache.");
                return JSON.parse(cachedResponse);
            }
            const dbResponse = yield this.getCommentByIdFromDB(commentId, profileId);
            if (!dbResponse) {
                throw new AppError(404, "Comment not found.", "NotFound");
            }
            // cache miss
            yield client.setEx(cacheKey, 3600, JSON.stringify(dbResponse));
            return dbResponse;
        });
    },
    getPostCommentsFromDB(postId, profileId) {
        return __awaiter(this, void 0, void 0, function* () {
            const result = yield db.query.comments.findMany({
                columns: {
                    id: true,
                    content: true,
                    imgUrl: true,
                    createdAt: true,
                    parentId: true,
                },
                extras: {
                    likes: (table, { sql }) => sql `(select count(*) from ${commentLikes} where ${table.id} = ${commentLikes.postId})`.mapWith(Number),
                    isLiked: (table, { sql }) => sql `exists (select 1 from ${commentLikes} where ${table.id} = ${commentLikes.postId} and ${commentLikes.creator} = ${profileId})`,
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
        });
    },
    getPostComments(postId, profileId) {
        return __awaiter(this, void 0, void 0, function* () {
            const cacheKey = getCacheKey(`${postId}:all`);
            const cacheResponse = yield client.get(cacheKey);
            // cache hit
            if (cacheResponse) {
                console.log("CACHE_HIT: Returning comments from cache");
                return JSON.parse(cacheResponse);
            }
            // cache miss
            const result = yield this.getPostCommentsFromDB(postId, profileId);
            if (!result) {
                return [];
            }
            yield client.setEx(cacheKey, 3600, JSON.stringify(result));
            return result;
        });
    },
    updateCommentById(commentId, commenterId, data) {
        return __awaiter(this, void 0, void 0, function* () {
            const [result] = yield db
                .update(comments)
                .set(data)
                .where(and(eq(comments.id, commentId), eq(comments.author, commenterId)))
                .returning();
            // invalidate the comment cache
            invalidateCommentsCache(commentId);
            invalidateCommentsCache(`${result.parentId}:all`);
            return result;
        });
    },
    deleteCommentId(commentId, commenterId) {
        return __awaiter(this, void 0, void 0, function* () {
            const [result] = yield db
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
        });
    },
};
