import { AppError } from "@/utils/app.error.js";
import { commentsRepository } from "./comments.repository.js";
import { CommentsInsert, CommentsUpdate } from "@/db/schema/comments.js";
import { postsRepository } from "../posts/posts.repositories.js";

export const createCommentService = async (
  postId: string,
  profileId: string,
  comment: { content: string; imgUrl: string },
) => {
  // check parent post
  const parentPost = await postsRepository.getPostByIdWithUserInfo(
    postId,
    profileId,
  );
  if (!parentPost) {
    throw new AppError(404, "Post not found.", "NotFound");
  }

  const data = {
    ...comment,
    author: profileId,
    parentId: postId,
  } as CommentsInsert;

  const result = await commentsRepository.createComment(
    data,
    parentPost.authorId,
  );
  return result;
};

export const updateCommentService = async (
  commentId: string,
  profileId: string,
  content: CommentsUpdate,
) => {
  // get the post
  const comment = await commentsRepository.getCommentById(commentId, profileId);
  if (!comment) {
    throw new AppError(404, "Comment does not exist", "NotFound");
  }

  if (comment.creator?.id !== profileId) {
    throw new AppError(403, "You cannot update this comment", "Forbidden");
  }

  const result = await commentsRepository.updateCommentById(
    commentId,
    profileId,
    content,
  );
  if (!result) {
    throw new AppError(500, "Comment update failed.", "ServerError");
  }

  return result;
};

export const deleteCommentService = async (
  profileId: string,
  commentId: string,
) => {
  // check if comment exists
  const comment = await commentsRepository.getCommentById(commentId, profileId);
  if (!comment) {
    throw new AppError(404, "Comment not found.", "NotFound");
  }

  // confirm author
  if (comment.creator?.id !== profileId) {
    throw new AppError(403, "You cannot delete this comment", "Conflict");
  }

  // allow delete
  const result = await commentsRepository.deleteCommentId(commentId, profileId);
  return result;
};

export const getCommentService = async (
  commentId: string,
  profileId: string,
) => {
  const result = await commentsRepository.getCommentById(commentId, profileId);
  if (!result) {
    throw new AppError(404, "Comment not found.", "NotFound");
  }

  return result;
};

export const getPostCommentsService = async (
  postId: string,
  profileId: string,
) => {
  // validate the post
  const post = await postsRepository.getPostByIdWithUserInfo(postId, profileId);
  if (!post) {
    throw new AppError(404, "The post was not found.", "NotFound.");
  }

  const result = await commentsRepository.getPostComments(postId, profileId);
  return result;
};
