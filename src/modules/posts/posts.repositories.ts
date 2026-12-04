import { and, eq } from "drizzle-orm";

import db from "@/db/data/index.js";
import { posts, PostsUpdate, type PostsInsert } from "../../db/schema/posts.js";

export const postsRepository = {
  async createPost(input: PostsInsert) {
    const [post] = await db.insert(posts).values(input).returning({
      id: posts.id,
      content: posts.content,
      imageUrl: posts.imgUrl,
    });

    return post;
  },

  async getPostById(postId: string) {
    const [result] = await db
      .select({
        id: posts.id,
        content: posts.content,
        imgUrl: posts.imgUrl,
        authorId: posts.authorId,
      })
      .from(posts)
      .where(eq(posts.id, postId));

    return result;
  },

  async getPostByIdWithUserInfo(postId: string, authorId: string) {
    const postWithUserId = await db.query.posts.findFirst({
      where: {
        id: postId,
        authorId: authorId,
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
        comments: {
          with: {
            likes: true,
          },
        },
        likes: {
          columns: {
            userId: true,
            postId: true,
          },
        },
        bookmarks: {
          columns: {
            userId: true,
            createdAt: true,
          },
        },
      },
    });

    return postWithUserId;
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

    return post;
  },

  async getAllPosts() {
    const allPosts = await db.query.posts.findMany({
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
        comments: {
          with: {
            likes: true,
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
        },
        likes: {
          columns: {
            userId: true,
            postId: true,
          },
        },
        bookmarks: {
          columns: {
            userId: true,
            createdAt: true,
          },
        },
      },
    });

    return allPosts;
  },

  async deletePost(postId: string, creatorId: string) {
    const [post] = await db
      .delete(posts)
      .where(and(eq(posts.id, postId), eq(posts.authorId, creatorId)))
      .returning();

    return post;
  },
};
