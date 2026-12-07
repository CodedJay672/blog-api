import { bookmarksRepository } from "./bookmark.repository.js";
import { AppError } from "@/utils/app.error.js";

export const createBookmarkService = async (
  profileId: string,
  postId: string,
) => {
  // check if user already bookmarked post
  const bookmarkExists = await bookmarksRepository.getBookmark(
    profileId,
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
  // confirm bookmark
  const isExisting = await bookmarksRepository.getBookmark(profileId, postId);
  if (!isExisting) {
    throw new AppError(404, "Post was not found.", "NotFound");
  }

  // remove from bookmarks
  const result = await bookmarksRepository.removeBookmark(profileId, postId);
  if (!result) {
    throw new AppError(500, "Bookmark removal failed.", "ServerError");
  }

  return result;
};
