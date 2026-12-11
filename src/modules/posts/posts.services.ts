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

export const getPostsServices = async (profileId: string) => {
  const posts = await postsRepository.getAllPosts(profileId);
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
  profileId: string,
  data: {
    content: string;
    id: string;
    imgUrl: string;
  },
) => {
  // get the post
  const oldPost = await postsRepository.getPostByIdWithUserInfo(
    data.id,
    profileId,
  );
  if (!oldPost) {
    throw new AppError(404, "Post not found.", "NotFound");
  }

  // logged in user must be the creator
  if (oldPost.authorId !== profileId) {
    throw new AppError(
      401,
      "You cannot update this post.",
      "AuthorizationError",
    );
  }

  const post = await postsRepository.updatePostByProfileId(data.id, profileId, {
    content: data.content,
    imgUrl: data.imgUrl,
  });
  if (!post) {
    throw new AppError(500, "Post update failed", "ServerError");
  }

  return post;
};

export const deletePostService = async (profileId: string, postId: string) => {
  // get the post
  const post = await postsRepository.getPostByIdWithUserInfo(postId, profileId);
  if (!post) {
    throw new AppError(404, "Post not found.", "NotFound");
  }

  // logged in user must be the creator
  const creatorId = post.authorId;
  if (profileId !== creatorId) {
    throw new AppError(
      401,
      "You cannot delete this post",
      "AuthorizationError",
    );
  }

  const result = await postsRepository.deletePost(postId, creatorId);
  return { isDeleted: !!result };
};
