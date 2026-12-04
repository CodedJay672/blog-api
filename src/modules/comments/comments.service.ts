import { AppError } from "@/utils/app.error.js";
import { profilesRepository } from "../profiles/profiles.repositories.js";
import { commentsRepository } from "./comments.repository.js";
import { CommentsInsert, CommentsUpdate } from "@/db/schema/comments.js";
import { postsRepository } from "../posts/posts.repositories.js";

export const createCommentService = async (
  postId: string,
  userId: string,
  comment: { content: string; imgUrl: string },
) => {
  // get user profile
  const profile = await profilesRepository.getProfileByUserId(userId);
  if (!profile) {
    throw new AppError(404, "User profile not found.", "NotFound");
  }

  // check parent post
  const parentPost = await postsRepository.getPostById(postId);
  if (!parentPost) {
    throw new AppError(404, "Post not found.", "NotFound");
  }

  const data = {
    ...comment,
    author: profile.id,
    parentId: postId,
  } as CommentsInsert;

  const result = await commentsRepository.createComment(data);
  return result;
};

export const updateCommentService = async (
  commentId: string,
  userId: string,
  content: CommentsUpdate,
) => {
  const profile = await profilesRepository.getProfileByUserId(userId);
  if (!profile) {
    throw new AppError(404, "User profile not found.", "NotFound");
  }

  // get the post
  const comment = await commentsRepository.getCommentById(commentId);
  if (!comment) {
    throw new AppError(404, "Comment does not exist", "NotFound");
  }

  if (comment.author !== profile.id) {
    throw new AppError(403, "You cannot update this comment", "Forbidden");
  }

  const result = await commentsRepository.updateCommentById(
    commentId,
    profile.id,
    content,
  );
  if (!result) {
    throw new AppError(500, "Comment update failed.", "ServerError");
  }

  return result;
};

export const deleteCommentService = async (
  userId: string,
  commentId: string,
) => {
  // check if profile exists
  const profile = await profilesRepository.getProfileByUserId(userId);
  if (!profile) {
    throw new AppError(404, "User profile not found", "NotFound");
  }

  // check if comment exists
  const comment = await commentsRepository.getCommentById(commentId);
  if (!comment) {
    throw new AppError(404, "Comment not found.", "NotFound");
  }

  // confirm author
  if (comment.author !== profile.id) {
    throw new AppError(403, "You cannot delete this comment", "Conflict");
  }

  // allow delete
  const result = await commentsRepository.deleteCommentId(
    commentId,
    profile.id,
  );
  return result;
};

export const getCommentService = async (commentId: string) => {
  const result = await commentsRepository.getCommentById(commentId);
  if (!result) {
    throw new AppError(404, "Comment not found.", "NotFound");
  }

  return result;
};
