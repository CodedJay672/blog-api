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

  async getPostByIdWithUserInfo(postId: string) {
    const postWithUserId = await db.query.posts.findFirst({
      where: {
        id: postId,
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
      },
    });

    return postWithUserId;
  },

  async updatedPost(postId: string, creatorId: string, values: PostsUpdate) {
    const [post] = await db
      .update(posts)
      .set(values)
      .where(and(eq(posts.id, postId), eq(posts.authorId, creatorId)))
      .returning({ id: posts.id, content: posts.content });

    return post;
  },

  async deletePost(postId: string, creatorId: string) {
    const [post] = await db
      .delete(posts)
      .where(and(eq(posts.id, postId), eq(posts.authorId, creatorId)))
      .returning();

    return post;
  },
};
