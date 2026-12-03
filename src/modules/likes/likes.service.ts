import { AppError } from "@/utils/app.error.js";
import { postsRepository } from "../posts/posts.repositories.js";
import { likesRepository } from "./likes.repository.js";
import { profilesRepository } from "../profiles/profiles.repositories.js";

export const addLikeService = async (
  postId: string,
  creatorId: string,
  authorId: string,
) => {
  // get the user profile
  const profile = await profilesRepository.getProfileByUserId(creatorId);
  if (!profile) {
    throw new AppError(404, "User profile was not found.", "NotFound");
  }

  // check post existence
  const postExists = await postsRepository.getPostByIdWithUserInfo(
    postId,
    authorId,
  );
  if (!postExists) {
    throw new AppError(404, "Post does not exist.", "NotFound");
  }

  // like the post
  const isLiked = await likesRepository.addLike(postId, profile.id);
  return { isLiked: !!isLiked };
};

export const removeLikeService = async (
  postId: string,
  userId: string,
  authorId: string,
) => {
  // verify user profile
  const profile = await profilesRepository.getProfileByUserId(userId);
  if (!profile) {
    throw new AppError(404, "User profile not found.", "NotFound");
  }

  const post = await postsRepository.getPostByIdWithUserInfo(postId, authorId);
  if (!post) {
    throw new AppError(404, "Post was not found.", "NotFound");
  }

  const result = await likesRepository.removeLike(postId, profile.id);
  return { isUnliked: !!result };
};
