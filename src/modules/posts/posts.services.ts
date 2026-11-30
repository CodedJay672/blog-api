import type { PostsInsert } from "@/db/schema/posts.js";
import { postsRepository } from "./posts.repositories.js";
import { AppError } from "@/utils/app.error.js";

export const createPostsServices = async (input: PostsInsert) => {
  const upload = await postsRepository.createPost(input);

  if (!upload) throw new AppError(500, "Failed to create post.", "ServerError");

  return upload;
};
