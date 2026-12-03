import type { PostsInsert } from "@/db/schema/posts.js";
import { postsRepository } from "./posts.repositories.js";
import { AppError } from "@/utils/app.error.js";
import { profilesRepository } from "../profiles/profiles.repositories.js";

export const createPostsServices = async (
  userId: string,
  input: PostsInsert,
) => {
  // verify the user profile
  const profile = await profilesRepository.getProfileByUserId(userId);
  if (!profile) {
    throw new AppError(404, "User profile not found", "AuthorizationError");
  }

  const upload = await postsRepository.createPost({
    ...input,
    authorId: profile.id,
  });
  if (!upload) {
    throw new AppError(500, "Failed to create post.", "ServerError");
  }

  return upload;
};

export const getPostsServices = async () => {
  const posts = await postsRepository.getAllPosts();
  if (!posts || posts.length === 0) {
    return [];
  }

  return posts;
};

export const getPostByIdService = async (postId: string, profileId: string) => {
  const post = await postsRepository.getPostByIdWithUserInfo(postId, profileId);
  if (!post) {
    throw new AppError(404, "Post was not found", "NotFound");
  }

  return post;
};

export const updatePostService = async (
  userId: string,
  data: {
    content: string;
    id: string;
    creatorId: string;
    imgUrl: string;
  },
) => {
  // get the profile
  const profileInfo = await profilesRepository.getProfileByUserId(userId);
  if (!profileInfo) {
    throw new AppError(404, "User not found.", "AuthorizationError");
  }

  // logged in user must be the creator
  if (profileInfo.id !== data.creatorId) {
    throw new AppError(
      401,
      "You cannot update this post.",
      "AuthorizationError",
    );
  }

  const post = await postsRepository.updatePostByProfileId(
    data.id,
    data.creatorId,
    { content: data.content, imgUrl: data.imgUrl },
  );
  if (!post) {
    throw new AppError(500, "Post update failed", "ServerError");
  }

  return post;
};

export const deletePostService = async (
  userId: string,
  postId: string,
  creatorId: string,
) => {
  const profile = await profilesRepository.getProfileByUserId(userId);
  if (!profile) {
    throw new AppError(404, "Profile not found.", "NotFound.");
  }

  if (profile.id !== creatorId) {
    throw new AppError(
      401,
      "You cannot delete this post",
      "AuthorizationError",
    );
  }

  const result = await postsRepository.deletePost(postId, creatorId);
  return { isDeleted: !!result };
};
