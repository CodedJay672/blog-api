import { postsRepository } from "../posts/posts.repositories.js";
import { bookmarksRepository } from "./bookmark.repository.js";
import { AppError } from "@/utils/app.error.js";

export const createBookmarkService = async (
  profileId: string,
  postId: string,
) => {
  // check if post exists
  const postExists = await postsRepository.getPostByIdWithUserInfo(
    postId,
    profileId,
  );
  if (!postExists) {
    throw new AppError(404, "Post not found.", "NotFound");
  }

  // check if post is already bookmarked
  if (postExists.isBookmarked) {
    throw new AppError(409, "Post already bookmarked.", "Conflict");
  }

  if (!postExists.author) {
    throw new AppError(404, "Author information is not available", "NotFound");
  }

  // add the user bookmarks
  const result = await bookmarksRepository.createBookmark({
    userId: profileId,
    postId,
  });
  if (!result) {
    throw new AppError(500, "Failed to create bookmark", "ServerError");
  }

  return result;
};

export const removeBookmarkService = async (
  profileId: string,
  postId: string,
) => {
  // check if post exists
  const postExists = await postsRepository.getPostByIdWithUserInfo(
    postId,
    profileId,
  );
  if (!postExists) {
    throw new AppError(404, "Post not found.", "NotFound");
  }

  // check if post is already bookmarked
  if (!postExists.isBookmarked) {
    throw new AppError(409, "Post is not bookmarked.", "Conflict");
  }

  if (!postExists.author) {
    throw new AppError(404, "Author information is not available", "NotFound");
  }

  // remove from bookmarks
  const result = await bookmarksRepository.removeBookmark(profileId, postId);
  if (!result) {
    throw new AppError(500, "Bookmark removal failed.", "ServerError");
  }

  return result;
};

export const getBookmarkByIdService = async (
  postId: string,
  profileId: string,
) => {
  // verify post
  const post = await postsRepository.getPostByIdWithUserInfo(postId, profileId);
  if (!post || !post.author) {
    throw new AppError(404, "Could not get post details.", "NotFound");
  }

  // get the bookmark
  const result = await bookmarksRepository.getBookmarkById(postId, profileId);
  if (!result) {
    throw new AppError(500, "Failed to get bookmark info");
  }

  return result;
};

export const getAllProfileBookmarksService = async (profileId: string) => {
  const result = await bookmarksRepository.getAllBookmarks(profileId);
  return result;
};
