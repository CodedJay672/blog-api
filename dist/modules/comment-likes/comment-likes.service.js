var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
import { AppError } from "../../utils/app.error.js";
import { commentLikeRepository } from "./comment-likes.repository.js";
import { commentsRepository, invalidateCommentsCache, } from "../comments/comments.repository.js";
import { invalidatePostCache } from "../posts/posts.repositories.js";
export const likeCommentService = (postId, profileId) => __awaiter(void 0, void 0, void 0, function* () {
    // verify comment exists
    const comment = yield commentsRepository.getCommentById(postId, profileId);
    if (!comment) {
        throw new AppError(404, "Comment not found.", "NotFound");
    }
    // check if user has already liked the comment
    if (comment.isLiked) {
        throw new AppError(409, "You have already liked this comment.", "Conflict");
    }
    const result = yield commentLikeRepository.addCommentLike({
        postId,
        creator: profileId,
    });
    // invalidate comments cache
    if (result && comment.parentId) {
        console.log("INVALIDATING_CACHE: Invalidating comments cache.");
        yield invalidateCommentsCache(comment.id);
        yield invalidateCommentsCache(`${comment.parentId}:all`);
        yield invalidatePostCache(comment.parentId);
    }
    return result;
});
export const unlikeCommentService = (postId, profileId) => __awaiter(void 0, void 0, void 0, function* () {
    // verify comment exists
    const comment = yield commentsRepository.getCommentById(postId, profileId);
    if (!comment) {
        throw new AppError(404, "Comment not found.", "NotFound");
    }
    // check if user has already liked the comment
    if (!comment.isLiked) {
        throw new AppError(409, "You have not liked this comment.", "Conflict");
    }
    const result = yield commentLikeRepository.removeCommentLike(postId, profileId);
    // invalidate comments cache
    if (result) {
        console.log("INVALIDATE_CACHE: Invalidating comment cache.");
        yield invalidateCommentsCache(comment.id);
        yield invalidatePostCache(comment.parentId);
        yield invalidateCommentsCache(`${comment.parentId}:all`);
    }
    return result;
});
