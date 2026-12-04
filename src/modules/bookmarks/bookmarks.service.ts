import { bookmarksRepository } from "./bookmark.repository.js";
import { AppError } from "@/utils/app.error.js";
import { profilesRepository } from "../profiles/profiles.repositories.js";

export const createBookmarkService = async (userId: string, postId: string) => {
  // verify user profile
  const profile = await profilesRepository.getProfileByUserId(userId);
  if (!profile) {
    throw new AppError(404, "User profile was not found", "NotFound");
  }

  // check if user already bookmarked post
  const bookmarkExists = await bookmarksRepository.getBookmark(
    profile.id,
    postId,
  );
  if (!!bookmarkExists) {
    throw new AppError(
      403,
      "You cannot bookmark this post again.",
      "Forbidden",
    );
  }

  // add the user bookmarks
  const result = await bookmarksRepository.createBookmark({
    userId: profile.id,
    postId,
  });
  if (!result) {
    throw new AppError(500, "Failed to create bookmark", "ServerError");
  }

  return result;
};

export const removeBookmarkService = async (userId: string, postId: string) => {
  // verify user profile
  const profile = await profilesRepository.getProfileByUserId(userId);
  if (!profile) {
    throw new AppError(404, "User profile was not found", "NotFound");
  }

  // confirm bookmark
  const isExisting = await bookmarksRepository.getBookmark(profile.id, postId);
  if (!isExisting) {
    throw new AppError(404, "Post was not found.", "NotFound");
  }

  // remove from bookmarks
  const result = await bookmarksRepository.removeBookmark(profile.id, postId);
  if (!result) {
    throw new AppError(500, "Bookmark removal failed.", "ServerError");
  }

  return result;
};
