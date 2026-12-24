var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
import { postsRepository } from "./posts.repositories.js";
import { AppError } from "../../utils/app.error.js";
import { deleteImage, uploadImage } from "../../config/cloudinary.js";
export const createPostsServices = (input, image) => __awaiter(void 0, void 0, void 0, function* () {
    let uploadResponse = null;
    if (image) {
        uploadResponse = yield uploadImage(image.buffer);
        if (!uploadResponse || !uploadResponse.public_id || !uploadResponse.url) {
            throw new AppError(500, "Failed to upload post banner image.", "ServerError");
        }
    }
    const upload = yield postsRepository.createPost(Object.assign(Object.assign({}, input), { imageId: uploadResponse === null || uploadResponse === void 0 ? void 0 : uploadResponse.public_id, imgUrl: uploadResponse === null || uploadResponse === void 0 ? void 0 : uploadResponse.url }));
    if (!upload) {
        // remove the uploaded asset
        if (input.imageId)
            yield deleteImage(input.imageId);
        throw new AppError(500, "Failed to create post.", "ServerError");
    }
    return upload;
});
export const getPostsServices = (profileId) => __awaiter(void 0, void 0, void 0, function* () {
    const posts = yield postsRepository.getAllPosts(profileId);
    if (!posts || posts.length === 0) {
        return [];
    }
    return posts;
});
export const getPostByIdService = (postId, profileId) => __awaiter(void 0, void 0, void 0, function* () {
    const post = yield postsRepository.getPostByIdWithUserInfo(postId, profileId);
    if (!post) {
        throw new AppError(404, "Post was not found", "NotFound");
    }
    return post;
});
export const updatePostService = (profileId, data) => __awaiter(void 0, void 0, void 0, function* () {
    // get the post
    const oldPost = yield postsRepository.getPostByIdWithUserInfo(data.id, profileId);
    if (!oldPost) {
        throw new AppError(404, "Post not found.", "NotFound");
    }
    // logged in user must be the creator
    if (oldPost.authorId !== profileId) {
        throw new AppError(401, "You cannot update this post.", "AuthorizationError");
    }
    // handle new banner upload
    let uploadResponse = null;
    if (data.newImage) {
        uploadResponse = yield uploadImage(data.newImage.buffer, oldPost.imageId);
        if (!uploadResponse || !uploadResponse.public_id || !uploadResponse.url) {
            throw new AppError(500, "Failed to upload new image.", "ServerError");
        }
    }
    const post = yield postsRepository.updatePostByProfileId(data.id, profileId, {
        content: data.content,
        imgUrl: uploadResponse === null || uploadResponse === void 0 ? void 0 : uploadResponse.url,
        imageId: uploadResponse === null || uploadResponse === void 0 ? void 0 : uploadResponse.public_id,
    });
    if (!post) {
        // delete the updated image
        if (uploadResponse && uploadResponse.public_id) {
            yield deleteImage(uploadResponse.public_id);
        }
        throw new AppError(500, "Post update failed", "ServerError");
    }
    return post;
});
export const deletePostService = (profileId, postId) => __awaiter(void 0, void 0, void 0, function* () {
    // get the post
    const post = yield postsRepository.getPostByIdWithUserInfo(postId, profileId);
    if (!post) {
        throw new AppError(404, "Post not found.", "NotFound");
    }
    // logged in user must be the creator
    const creatorId = post.authorId;
    if (profileId !== creatorId) {
        throw new AppError(401, "You cannot delete this post", "AuthorizationError");
    }
    // delete the post banner first
    if (post.imageId) {
        yield deleteImage(post.imageId);
    }
    // delete the post record
    const result = yield postsRepository.deletePost(postId, creatorId);
    return { isDeleted: !!result };
});
