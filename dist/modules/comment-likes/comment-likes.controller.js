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
export const likeCommentController = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { likeCommentService } = yield import("./comment-likes.service.js");
    // validate
    const validate = validationResult(req);
    if (!validate.isEmpty()) {
        return res.status(400).send({ error: validate.array() });
    }
    const { postId } = matchedData(req);
    if (!req.profile) {
        return res.status(401).send({ error: "User profile not found." });
    }
    const { id } = req.profile;
    const result = yield likeCommentService(postId, id);
    return res.status(200).json(result);
});
export const unlikeCommentController = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { unlikeCommentService } = yield import("./comment-likes.service.js");
    // validate
    const validate = validationResult(req);
    if (!validate.isEmpty()) {
        return res.status(400).send({ error: validate.array() });
    }
    const { postId } = matchedData(req);
    if (!req.profile) {
        return res.status(401).send({ error: "User profile not found." });
    }
    const { id } = req.profile;
    const result = yield unlikeCommentService(postId, id);
    return res.status(200).json(result);
});
