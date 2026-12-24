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
export const createBookmarksController = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { createBookmarkService } = yield import("./bookmarks.service.js");
    // validate
    const validate = validationResult(req);
    if (!validate.isEmpty()) {
        return res.status(400).send({ error: validate.array() });
    }
    const { postId } = matchedData(req, {
        locations: ["params"],
    });
    if (!req.profile) {
        return res.status(400).json({ message: "User profile is required" });
    }
    const { id } = req.profile;
    const result = yield createBookmarkService(id, postId);
    res.status(201).json(result);
});
export const removeBookmarkController = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { removeBookmarkService } = yield import("./bookmarks.service.js");
    //validate
    const validate = validationResult(req);
    if (!validate.isEmpty()) {
        return res.status(400).send({ error: validate.array() });
    }
    const { postId } = matchedData(req, {
        locations: ["params"],
    });
    if (!req.profile) {
        return res.status(400).json({ message: "User profile is required." });
    }
    const { id } = req.profile;
    const result = yield removeBookmarkService(id, postId);
    res.status(204).end();
});
export const getBookmarkByIdControler = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { getBookmarkByIdService } = yield import("./bookmarks.service.js");
    // validate postId
    const validate = validationResult(req);
    if (!validate.isEmpty()) {
        return res.status(400).send({ error: validate.array() });
    }
    // get req data
    const { postId } = matchedData(req, {
        locations: ["params"],
    });
    if (!req.profile) {
        return res.status(401).send({ error: "Unauthorized profile request." });
    }
    const { id } = req.profile;
    const result = yield getBookmarkByIdService(postId, id);
    res.status(200).json(result);
});
export const getAllProfileBookmarksController = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { getAllProfileBookmarksService } = yield import("./bookmarks.service.js");
    // get user profile
    if (!req.profile) {
        return res.status(401).send({ error: "Unauthorized profile request" });
    }
    const { id } = req.profile;
    const result = yield getAllProfileBookmarksService(id);
    res.status(200).json(result);
});
