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
import { posts } from "../../db/schema/posts.js";
import { likes } from "../../db/schema/likes.js";
import { client } from "../../config/redis.js";
import { bookmarks } from "../../db/schema/bookmarks.js";
import { comments } from "../../db/schema/comments.js";
const getCacheKey = (input) => `post:${input}`;
export function invalidatePostCache(postId) {
    return __awaiter(this, void 0, void 0, function* () {
        yield client.del(getCacheKey(postId));
        yield client.del(getCacheKey("all"));
    });
}
export const postsRepository = {
    createPost(input) {
        return __awaiter(this, void 0, void 0, function* () {
            const [post] = yield db.insert(posts).values(input).returning({
                id: posts.id,
                content: posts.content,
                imageUrl: posts.imgUrl,
            });
            return post;
        });
    },
    getPostByIdWithUserInfoFromDB(postId, profileId) {
        return __awaiter(this, void 0, void 0, function* () {
            const postWithUserId = yield db.query.posts.findFirst({
                where: {
                    id: postId,
                },
                extras: {
                    likesCount: (fields, { sql }) => sql `(select count(*) from ${likes} where ${likes.postId} = ${fields.id})`.mapWith(Number),
                    bookmarksCount: (fields, { sql }) => sql `select count(*) from ${bookmarks} where ${bookmarks.postId} = ${fields.id}`.mapWith(Number),
                    comments: (fields, { sql }) => sql `select count(*) from ${comments} where ${comments.parentId} = ${fields.id}`.mapWith(Number),
                    isLiked: (fields, { sql }) => sql `exists (select 1 from ${likes} where ${likes.postId} = ${fields.id} and ${likes.userId} = ${profileId} )`,
                    isBookmarked: (fields, { sql }) => sql `exists (select 1 from ${bookmarks} where ${bookmarks.postId} = ${fields.id} and ${bookmarks.userId} = ${profileId} )`,
                },
                with: {
                    author: {
                        columns: {
                            id: true,
                            firstName: true,
                            lastName: true,
                            imgUrl: true,
                            username: true,
                            userId: true,
                        },
                    },
                },
            });
            return postWithUserId;
        });
    },
    getPostByIdWithUserInfo(postId, profileId) {
        return __awaiter(this, void 0, void 0, function* () {
            const cachedKey = getCacheKey(postId);
            const cachedPost = yield client.get(cachedKey);
            if (cachedPost) {
                console.log("CACHE_HIT: Post with user info retrieved from cache.");
                return JSON.parse(cachedPost);
            }
            console.log("CACHE_MISS: Post with user info not found in cache. Fetching from database.");
            const post = yield this.getPostByIdWithUserInfoFromDB(postId, profileId);
            if (!post) {
                return null;
            }
            yield client.setEx(cachedKey, 3600, JSON.stringify(post));
            return post;
        });
    },
    updatePostByProfileId(postId, creatorId, values) {
        return __awaiter(this, void 0, void 0, function* () {
            const [post] = yield db
                .update(posts)
                .set(values)
                .where(and(eq(posts.id, postId), eq(posts.authorId, creatorId)))
                .returning({
                id: posts.id,
                content: posts.content,
                authorId: posts.authorId,
            });
            if (post) {
                invalidatePostCache(postId);
            }
            return post;
        });
    },
    getAllPostsFromDB(profileId) {
        return __awaiter(this, void 0, void 0, function* () {
            const allPosts = yield db.query.posts.findMany({
                extras: {
                    likesCount: (fields, { sql }) => sql `(select count(*) from ${likes} where ${likes.postId} = ${fields.id})`.mapWith(Number),
                    bookmarksCount: (fields, { sql }) => sql `select count(*) from ${bookmarks} where ${bookmarks.postId} = ${fields.id}`.mapWith(Number),
                    comments: (fields, { sql }) => sql `select count(*) from ${comments} where ${comments.parentId} = ${fields.id}`.mapWith(Number),
                    isLiked: (fields, { sql }) => sql `exists (select 1 from ${likes} where ${likes.postId} = ${fields.id} and ${likes.userId} = ${profileId} )`,
                    isBookmarked: (fields, { sql }) => sql `exists (select 1 from ${bookmarks} where ${bookmarks.postId} = ${fields.id} and ${bookmarks.userId} = ${profileId} )`,
                },
                with: {
                    author: {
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
            return allPosts;
        });
    },
    getAllPosts(profileId) {
        return __awaiter(this, void 0, void 0, function* () {
            const cachedKey = getCacheKey("all");
            const cachedPosts = yield client.get(cachedKey);
            if (cachedPosts) {
                console.log("CACHE_HIT: All posts retrieved from cache.");
                return JSON.parse(cachedPosts);
            }
            console.log("CACHE_MISS: All posts not found in cache. Fetching from database.");
            const posts = yield this.getAllPostsFromDB(profileId);
            if (!posts || posts.length === 0) {
                return [];
            }
            yield client.setEx(cachedKey, 3600, JSON.stringify(posts));
            return posts;
        });
    },
    deletePost(postId, creatorId) {
        return __awaiter(this, void 0, void 0, function* () {
            const [post] = yield db
                .delete(posts)
                .where(and(eq(posts.id, postId), eq(posts.authorId, creatorId)))
                .returning();
            return post;
        });
    },
};
