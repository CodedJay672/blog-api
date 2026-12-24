var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
import { postsRepository } from "../posts/posts.repositories.js";
import { bookmarksRepository } from "./bookmark.repository.js";
import { AppError } from "../../utils/app.error.js";
export const createBookmarkService = (profileId, postId) => __awaiter(void 0, void 0, void 0, function* () {
    // check if post exists
    const postExists = yield postsRepository.getPostByIdWithUserInfo(postId, profileId);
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
    const result = yield bookmarksRepository.createBookmark({
        userId: profileId,
        postId,
    });
    if (!result) {
        throw new AppError(500, "Failed to create bookmark", "ServerError");
    }
    return result;
});
export const removeBookmarkService = (profileId, postId) => __awaiter(void 0, void 0, void 0, function* () {
    // check if post exists
    const postExists = yield postsRepository.getPostByIdWithUserInfo(postId, profileId);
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
    const result = yield bookmarksRepository.removeBookmark(profileId, postId);
    if (!result) {
        throw new AppError(500, "Bookmark removal failed.", "ServerError");
    }
    return result;
});
export const getBookmarkByIdService = (postId, profileId) => __awaiter(void 0, void 0, void 0, function* () {
    // verify post
    const post = yield postsRepository.getPostByIdWithUserInfo(postId, profileId);
    if (!post || !post.author) {
        throw new AppError(404, "Could not get post details.", "NotFound");
    }
    // get the bookmark
    const result = yield bookmarksRepository.getBookmarkById(postId, profileId);
    if (!result) {
        throw new AppError(500, "Failed to get bookmark info");
    }
    return result;
});
export const getAllProfileBookmarksService = (profileId) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield bookmarksRepository.getAllBookmarks(profileId);
    return result;
});
