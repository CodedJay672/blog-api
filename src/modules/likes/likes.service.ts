import { AppError } from "@/utils/app.error.js";
import {
  invalidatePostCache,
  postsRepository,
} from "../posts/posts.repositories.js";
import { likesRepository } from "./likes.repository.js";

export const addLikeService = async (postId: string, creatorId: string) => {
  // check post existence
  const postExists = await postsRepository.getPostByIdWithUserInfo(
    postId,
    creatorId,
  );
  if (!postExists) {
    throw new AppError(404, "Post does not exist.", "NotFound");
  }
  if (postExists.isLiked) {
    throw new AppError(409, "You have already liked this post", "Conflict");
  }

  // like the post
  const isLiked = await likesRepository.addLike(postId, creatorId);
  if (isLiked) {
    await invalidatePostCache(postId);
  }

  return { isLiked: !!isLiked };
};

export const removeLikeService = async (postId: string, profileId: string) => {
  const post = await postsRepository.getPostByIdWithUserInfo(postId, profileId);
  if (!post) {
    throw new AppError(404, "Post was not found.", "NotFound");
  }

  if (!post.isLiked) {
    throw new AppError(409, "You already unliked this post.", "Conflict");
  }

  const result = await likesRepository.removeLike(postId, profileId);
  if (result) {
    await invalidatePostCache(postId);
  }

  return { isUnliked: !!result };
};
