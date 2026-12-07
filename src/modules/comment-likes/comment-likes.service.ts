import { AppError } from "@/utils/app.error.js";
import { commentLikeRepository } from "./comment-likes.repository.js";
import { commentsRepository } from "../comments/comments.repository.js";

export const likeCommentService = async (postId: string, profileId: string) => {
  // verify comment exists
  const comment = await commentsRepository.getCommentById(postId);
  if (!comment) {
    throw new AppError(404, "Comment not found.", "NotFound");
  }

  // check if user has already liked the comment
  const existingLike = await commentLikeRepository.getCommentLike(
    postId,
    profileId,
  );
  if (!!existingLike) {
    throw new AppError(409, "You have already liked this comment.", "Conflict");
  }

  const result = await commentLikeRepository.addCommentLike({
    postId,
    creator: profileId,
  });
  return result;
};

export const unlikeCommentService = async (
  postId: string,
  profileId: string,
) => {
  // verify comment exists
  const comment = await commentsRepository.getCommentById(postId);
  if (!comment) {
    throw new AppError(404, "Comment not found.", "NotFound");
  }

  // check if user has already liked the comment
  const existingLike = await commentLikeRepository.getCommentLike(
    postId,
    profileId,
  );
  if (!existingLike) {
    throw new AppError(409, "You have not liked this comment.", "Conflict");
  }

  const result = await commentLikeRepository.removeCommentLike(
    postId,
    profileId,
  );
  return result;
};
