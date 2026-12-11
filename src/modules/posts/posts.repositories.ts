import { and, eq } from "drizzle-orm";

import db from "@/db/data/index.js";
import { posts, PostsUpdate, type PostsInsert } from "../../db/schema/posts.js";
import { likes } from "../../db/schema/likes.js";
import { client } from "@/config/redis.js";
import { bookmarks } from "@/db/schema/bookmarks.js";
import { comments } from "@/db/schema/comments.js";
import { TPost } from "@/@types/express/index.js";

const getCacheKey = (input: string) => `post:${input}`;

export async function invalidatePostCache(postId: string) {
  await client.del(getCacheKey(postId));
  await client.del(getCacheKey("all"));
}

export const postsRepository = {
  async createPost(input: PostsInsert) {
    const [post] = await db.insert(posts).values(input).returning({
      id: posts.id,
      content: posts.content,
      imageUrl: posts.imgUrl,
    });

    return post;
  },

  async getPostByIdWithUserInfoFromDB(postId: string, profileId: string) {
    const postWithUserId = await db.query.posts.findFirst({
      where: {
        id: postId,
      },
      extras: {
        likesCount: (fields, { sql }) =>
          sql<number>`(select count(*) from ${likes} where ${likes.postId} = ${fields.id})`.mapWith(
            Number,
          ),
        bookmarksCount: (fields, { sql }) =>
          sql<number>`select count(*) from ${bookmarks} where ${bookmarks.postId} = ${fields.id}`.mapWith(
            Number,
          ),
        comments: (fields, { sql }) =>
          sql<number>`select count(*) from ${comments} where ${comments.parentId} = ${fields.id}`.mapWith(
            Number,
          ),
        isLiked: (fields, { sql }) =>
          sql<boolean>`exists (select 1 from ${likes} where ${likes.postId} = ${fields.id} and ${likes.userId} = ${profileId} )`,
        isBookmarked: (fields, { sql }) =>
          sql<boolean>`exists (select 1 from ${bookmarks} where ${bookmarks.postId} = ${fields.id} and ${bookmarks.userId} = ${profileId} )`,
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
  },

  async getPostByIdWithUserInfo(
    postId: string,
    profileId: string,
  ): Promise<TPost | null> {
    const cachedKey = getCacheKey(postId);
    const cachedPost = await client.get(cachedKey);

    if (cachedPost) {
      console.log("CACHE_HIT: Post with user info retrieved from cache.");
      return JSON.parse(cachedPost);
    }

    console.log(
      "CACHE_MISS: Post with user info not found in cache. Fetching from database.",
    );
    const post = await this.getPostByIdWithUserInfoFromDB(postId, profileId);

    if (!post) {
      return null;
    }

    await client.setEx(cachedKey, 3600, JSON.stringify(post));
    return post;
  },

  async updatePostByProfileId(
    postId: string,
    creatorId: string,
    values: PostsUpdate,
  ) {
    const [post] = await db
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
  },

  async getAllPostsFromDB(profileId: string) {
    const allPosts = await db.query.posts.findMany({
      extras: {
        likesCount: (fields, { sql }) =>
          sql<number>`(select count(*) from ${likes} where ${likes.postId} = ${fields.id})`.mapWith(
            Number,
          ),
        bookmarksCount: (fields, { sql }) =>
          sql<number>`select count(*) from ${bookmarks} where ${bookmarks.postId} = ${fields.id}`.mapWith(
            Number,
          ),
        comments: (fields, { sql }) =>
          sql<number>`select count(*) from ${comments} where ${comments.parentId} = ${fields.id}`.mapWith(
            Number,
          ),
        isLiked: (fields, { sql }) =>
          sql<boolean>`exists (select 1 from ${likes} where ${likes.postId} = ${fields.id} and ${likes.userId} = ${profileId} )`,
        isBookmarked: (fields, { sql }) =>
          sql<boolean>`exists (select 1 from ${bookmarks} where ${bookmarks.postId} = ${fields.id} and ${bookmarks.userId} = ${profileId} )`,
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
  },

  async getAllPosts(profileId: string) {
    const cachedKey = getCacheKey("all");
    const cachedPosts = await client.get(cachedKey);

    if (cachedPosts) {
      console.log("CACHE_HIT: All posts retrieved from cache.");
      return JSON.parse(cachedPosts);
    }

    console.log(
      "CACHE_MISS: All posts not found in cache. Fetching from database.",
    );
    const posts = await this.getAllPostsFromDB(profileId);

    if (!posts || posts.length === 0) {
      return [];
    }

    await client.setEx(cachedKey, 3600, JSON.stringify(posts));
    return posts;
  },

  async deletePost(postId: string, creatorId: string) {
    const [post] = await db
      .delete(posts)
      .where(and(eq(posts.id, postId), eq(posts.authorId, creatorId)))
      .returning();

    if (post) {
      invalidatePostCache(postId);
    }

    return post;
  },
};
