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
export const likePostController = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { addLikeService } = yield import("./likes.service.js");
    // validation
    const validation = validationResult(req);
    if (!validation.isEmpty()) {
        return res.status(400).send({ error: validation.array() });
    }
    // request data
    const data = matchedData(req, {
        locations: ["params"],
    });
    if (!req.profile) {
        return res.status(400).send({ error: "Profile is required." });
    }
    const { id: profileId } = req.profile;
    const result = yield addLikeService(data.id, profileId);
    res.status(201).json(result);
});
export const unlikePostController = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { removeLikeService } = yield import("./likes.service.js");
    // validation
    const validate = validationResult(req);
    if (!validate.isEmpty()) {
        return res.status(400).send({ error: validate.array() });
    }
    const data = matchedData(req, {
        locations: ["params"],
    });
    if (!req.profile) {
        return res.status(400).send({ error: "Profile is required." });
    }
    const { id: profileId } = req.profile;
    const result = yield removeLikeService(data.id, profileId);
    res.status(200).json(result);
});
