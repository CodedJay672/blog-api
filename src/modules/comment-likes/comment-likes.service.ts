import { AppError } from "@/utils/app.error.js";
import { commentLikeRepository } from "./comment-likes.repository.js";
import {
  commentsRepository,
  invalidateCommentsCache,
} from "../comments/comments.repository.js";
import { invalidatePostCache } from "../posts/posts.repositories.js";

export const likeCommentService = async (postId: string, profileId: string) => {
  // verify comment exists
  const comment = await commentsRepository.getCommentById(postId, profileId);
  if (!comment) {
    throw new AppError(404, "Comment not found.", "NotFound");
  }

  // check if user has already liked the comment
  if (comment.isLiked) {
    throw new AppError(409, "You have already liked this comment.", "Conflict");
  }

  const result = await commentLikeRepository.addCommentLike({
    postId,
    creator: profileId,
  });

  // invalidate comments cache
  if (result && comment.parentId) {
    console.log("INVALIDATING_CACHE: Invalidating comments cache.");
    await invalidateCommentsCache(comment.id);
    await invalidateCommentsCache(`${comment.parentId}:all`);
    await invalidatePostCache(comment.parentId);
  }

  return result;
};

export const unlikeCommentService = async (
  postId: string,
  profileId: string,
) => {
  // verify comment exists
  const comment = await commentsRepository.getCommentById(postId, profileId);
  if (!comment) {
    throw new AppError(404, "Comment not found.", "NotFound");
  }

  // check if user has already liked the comment
  if (!comment.isLiked) {
    throw new AppError(409, "You have not liked this comment.", "Conflict");
  }

  const result = await commentLikeRepository.removeCommentLike(
    postId,
    profileId,
  );

  // invalidate comments cache
  if (result) {
    console.log("INVALIDATE_CACHE: Invalidating comment cache.");
    await invalidateCommentsCache(comment.id);
    await invalidatePostCache(comment.parentId!);
    await invalidateCommentsCache(`${comment.parentId}:all`);
  }

  return result;
};
