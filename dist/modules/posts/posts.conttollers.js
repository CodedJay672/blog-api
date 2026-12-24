var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
import { matchedData, validationResult } from "express-validator";
import { invalidatePostCache } from "./posts.repositories.js";
import { invalidateProfileCache } from "../profiles/profiles.repositories.js";
export const createPostsController = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { createPostsServices } = yield import("./posts.services.js");
    // check validation error status
    const error = validationResult(req);
    if (!error.isEmpty()) {
        return res.status(400).send({ error: error.array() });
    }
    // get the post content;
    const data = matchedData(req, {
        locations: ["body"],
    });
    if (!req.profile) {
        return res.status(400).send({ error: "Profile is required." });
    }
    const { id } = req.profile;
    // handle image upload to get image url
    const postBanner = req.file;
    const result = yield createPostsServices(Object.assign(Object.assign({}, data), { authorId: id }), postBanner);
    yield invalidatePostCache(result.id);
    yield invalidateProfileCache(req.user.id);
    res.status(201).json(result);
});
export const getAllPostsController = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { getPostsServices } = yield import("./posts.services.js");
    const profileInfo = req.profile;
    if (!profileInfo) {
        return res
            .status(401)
            .send({ error: "User profile information is missing." });
    }
    const posts = yield getPostsServices(profileInfo.id);
    res.status(200).json(posts);
});
export const getPostByIdController = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { getPostByIdService } = yield import("./posts.services.js");
    // validation layer
    const validation = validationResult(req);
    if (!validation.isEmpty()) {
        return res.status(400).send({ error: validation.array() });
    }
    // get request data
    const { id: postId } = matchedData(req, {
        locations: ["params"],
    });
    if (!req.profile) {
        return res.status(401).send({ error: "Unauthorized acces." });
    }
    const { id } = req.profile;
    const post = yield getPostByIdService(postId, id);
    res.status(200).json(post);
});
export const updatePostController = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { updatePostService } = yield import("./posts.services.js");
    const validate = validationResult(req);
    if (!validate.isEmpty()) {
        return res.status(400).send({ error: validate.array() });
    }
    const data = matchedData(req, { locations: ["body", "params"] });
    if (!req.profile) {
        return res.status(400).send({ error: "Profile is required." });
    }
    const { id } = req.profile;
    const newBannerImage = req.file;
    const result = yield updatePostService(id, Object.assign(Object.assign({}, data), { newImage: newBannerImage }));
    res.status(200).json(result);
});
export const deletePostController = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { deletePostService } = yield import("./posts.services.js");
    // validation
    const validation = validationResult(req);
    if (!validation.isEmpty()) {
        res.status(400).send({ error: validation.array() });
    }
    // request data
    const data = matchedData(req, { locations: ["params"] });
    if (!req.profile) {
        return res.status(400).send({ error: "Profile is required." });
    }
    const { id } = req.profile;
    const result = yield deletePostService(id, data.id);
    yield invalidatePostCache(data.id);
    yield invalidateProfileCache(req.user.id);
    res.status(200).json(result);
});
