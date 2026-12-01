import type { PostsInsert } from "@/db/schema/posts.js";
import { postsRepository } from "./posts.repositories.js";
import { AppError } from "@/utils/app.error.js";
import { profilesRepository } from "../profiles/profiles.repositories.js";

export const createPostsServices = async (
  userId: string,
  input: PostsInsert,
) => {
  // verify the user profile
  const profile = await profilesRepository.selectProfileWithUserInfo(userId);
  if (!profile) {
    throw new AppError(404, "User profile not found", "AuthorizationError");
  }

  // update the authorId
  const postPayload = {
    ...input,
    authorId: profile.id,
  } as PostsInsert;

  const upload = await postsRepository.createPost(postPayload);
  if (!upload) {
    throw new AppError(500, "Failed to create post.", "ServerError");
  }

  return upload;
};
