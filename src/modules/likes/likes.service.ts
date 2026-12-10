import { AppError } from "@/utils/app.error.js";
import {
  invalidatePostCache,
  postsRepository,
} from "../posts/posts.repositories.js";
import { likesRepository } from "./likes.repository.js";

export const addLikeService = async (
  postId: string,
  creatorId: string,
  authorId: string,
) => {
  // check post existence
  const postExists = await postsRepository.getPostByIdWithUserInfo(
    postId,
    authorId,
  );
  if (!postExists) {
    throw new AppError(404, "Post does not exist.", "NotFound");
  }

  // like the post
  const isLiked = await likesRepository.addLike(postId, creatorId);
  if (isLiked) {
    await invalidatePostCache(postId);
  }

  return { isLiked: !!isLiked };
};

export const removeLikeService = async (
  postId: string,
  profileId: string,
  authorId: string,
) => {
  const post = await postsRepository.getPostByIdWithUserInfo(postId, authorId);
  if (!post) {
    throw new AppError(404, "Post was not found.", "NotFound");
  }

  const result = await likesRepository.removeLike(postId, profileId);
  if (result) {
    await invalidatePostCache(postId);
  }

  return { isUnliked: !!result };
};
