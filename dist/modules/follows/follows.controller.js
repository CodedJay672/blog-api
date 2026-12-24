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
import { invalidateProfileCache } from "../profiles/profiles.repositories.js";
export const addFollowerController = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { followProfileService } = yield import("./follows.service.js");
    //validate
    const validate = validationResult(req);
    if (!validate.isEmpty()) {
        return res.status(400).send({ error: validate.array() });
    }
    const { username } = matchedData(req, {
        locations: ["params"],
    });
    if (!req.profile) {
        return res.status(400).send({ error: "Profile is required." });
    }
    const { id, username: profileUsername } = req.profile;
    if (profileUsername === username) {
        return res.status(409).send({ error: "You cannot follow yourself." });
    }
    const result = yield followProfileService(id, username);
    // invalidate the user cache
    yield invalidateProfileCache(req.user.id);
    res.status(200).json({ success: !!result });
});
export const removeFollowerController = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { unfollowProfileService } = yield import("./follows.service.js");
    //validate
    const validate = validationResult(req);
    if (!validate.isEmpty()) {
        return res.status(400).send({ error: validate.array() });
    }
    const { username } = matchedData(req, {
        locations: ["params"],
    });
    if (!req.profile) {
        return res.status(400).send({ error: "Profile is required." });
    }
    const { id, username: profileUsername } = req.profile;
    if (profileUsername === username) {
        return res.status(409).send({ error: "You cannot unfollow yourself." });
    }
    const result = yield unfollowProfileService(id, username);
    yield invalidateProfileCache(req.user.id);
    res.status(200).json({ success: !!result });
});
export const getAllFollowersController = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { getAllFollowersService } = yield import("./follows.service.js");
    if (!req.profile) {
        return res.status(401).send({ error: "Unauthorized profile request." });
    }
    const { id } = req.profile;
    const result = yield getAllFollowersService(id);
    res.status(200).json(result);
});
export const getAllFollowingController = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { getAllFollowingService } = yield import("./follows.service.js");
    if (!req.profile) {
        return res.status(401).send({ error: "Unauthorized profile request." });
    }
    const { id } = req.profile;
    const result = yield getAllFollowingService(id);
    res.status(200).json(result);
});
