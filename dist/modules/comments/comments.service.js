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
import { commentsRepository } from "./comments.repository.js";
import { postsRepository } from "../posts/posts.repositories.js";
export const createCommentService = (postId, profileId, comment) => __awaiter(void 0, void 0, void 0, function* () {
    // check parent post
    const parentPost = yield postsRepository.getPostByIdWithUserInfo(postId, profileId);
    if (!parentPost) {
        throw new AppError(404, "Post not found.", "NotFound");
    }
    const data = Object.assign(Object.assign({}, comment), { author: profileId, parentId: postId });
    const result = yield commentsRepository.createComment(data, parentPost.authorId);
    return result;
});
export const updateCommentService = (commentId, profileId, content) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    // get the post
    const comment = yield commentsRepository.getCommentById(commentId, profileId);
    if (!comment) {
        throw new AppError(404, "Comment does not exist", "NotFound");
    }
    if (((_a = comment.creator) === null || _a === void 0 ? void 0 : _a.id) !== profileId) {
        throw new AppError(403, "You cannot update this comment", "Forbidden");
    }
    const result = yield commentsRepository.updateCommentById(commentId, profileId, content);
    if (!result) {
        throw new AppError(500, "Comment update failed.", "ServerError");
    }
    return result;
});
export const deleteCommentService = (profileId, commentId) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    // check if comment exists
    const comment = yield commentsRepository.getCommentById(commentId, profileId);
    if (!comment) {
        throw new AppError(404, "Comment not found.", "NotFound");
    }
    // confirm author
    if (((_a = comment.creator) === null || _a === void 0 ? void 0 : _a.id) !== profileId) {
        throw new AppError(403, "You cannot delete this comment", "Conflict");
    }
    // allow delete
    const result = yield commentsRepository.deleteCommentId(commentId, profileId);
    return result;
});
export const getCommentService = (commentId, profileId) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield commentsRepository.getCommentById(commentId, profileId);
    if (!result) {
        throw new AppError(404, "Comment not found.", "NotFound");
    }
    return result;
});
export const getPostCommentsService = (postId, profileId) => __awaiter(void 0, void 0, void 0, function* () {
    // validate the post
    const post = yield postsRepository.getPostByIdWithUserInfo(postId, profileId);
    if (!post) {
        throw new AppError(404, "The post was not found.", "NotFound.");
    }
    const result = yield commentsRepository.getPostComments(postId, profileId);
    return result;
});
