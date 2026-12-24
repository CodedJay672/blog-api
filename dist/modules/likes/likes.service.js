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
import { invalidatePostCache, postsRepository, } from "../posts/posts.repositories.js";
import { likesRepository } from "./likes.repository.js";
export const addLikeService = (postId, creatorId) => __awaiter(void 0, void 0, void 0, function* () {
    // check post existence
    const postExists = yield postsRepository.getPostByIdWithUserInfo(postId, creatorId);
    if (!postExists) {
        throw new AppError(404, "Post does not exist.", "NotFound");
    }
    if (postExists.isLiked) {
        throw new AppError(409, "You have already liked this post", "Conflict");
    }
    // like the post
    const result = yield likesRepository.addLike(postId, creatorId, postExists.authorId);
    if (!result) {
        throw new AppError(409, "You have already liked this post", "Conflict");
    }
    yield invalidatePostCache(postId);
    return { isLiked: true };
});
export const removeLikeService = (postId, profileId) => __awaiter(void 0, void 0, void 0, function* () {
    const post = yield postsRepository.getPostByIdWithUserInfo(postId, profileId);
    if (!post) {
        throw new AppError(404, "Post was not found.", "NotFound");
    }
    if (!post.isLiked) {
        throw new AppError(409, "You already unliked this post.", "Conflict");
    }
    const result = yield likesRepository.removeLike(postId, profileId);
    if (result) {
        yield invalidatePostCache(postId);
    }
    return { isUnliked: !!result };
});
