var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __rest = (this && this.__rest) || function (s, e) {
    var t = {};
    for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p) && e.indexOf(p) < 0)
        t[p] = s[p];
    if (s != null && typeof Object.getOwnPropertySymbols === "function")
        for (var i = 0, p = Object.getOwnPropertySymbols(s); i < p.length; i++) {
            if (e.indexOf(p[i]) < 0 && Object.prototype.propertyIsEnumerable.call(s, p[i]))
                t[p[i]] = s[p[i]];
        }
    return t;
};
import { matchedData, validationResult } from "express-validator";
export const createCommentController = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { createCommentService } = yield import("./comments.service.js");
    // validation
    const validated = validationResult(req);
    if (!validated.isEmpty()) {
        return res.status(400).send({ error: validated.array() });
    }
    const _a = matchedData(req, {
        locations: ["params", "body"],
    }), { id } = _a, content = __rest(_a, ["id"]);
    // get profile from request
    if (!req.profile) {
        return res.status(400).send({ error: "Profile is required." });
    }
    const { id: profileId } = req.profile;
    // insert comment
    const result = yield createCommentService(id, profileId, content);
    res.status(201).json(result);
});
export const updateCommentController = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { updateCommentService } = yield import("./comments.service.js");
    // validation
    const validate = validationResult(req);
    if (!validate.isEmpty()) {
        return res.status(400).send({ error: validate.array() });
    }
    const data = matchedData(req, {
        locations: ["body", "params"],
    });
    // get user profile from request
    if (!req.profile) {
        return res.status(400).send({ error: "Profile is required." });
    }
    const { id: profileId } = req.profile;
    const payload = {
        content: data.content,
        imgUrl: data.imgUrl,
    };
    const result = yield updateCommentService(data.id, profileId, payload);
    res.status(200).json(result);
});
export const deleteCommentController = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { deleteCommentService } = yield import("./comments.service.js");
    // validation
    const validate = validationResult(req);
    if (!validate.isEmpty()) {
        return res.status(400).send({ error: validate.array() });
    }
    // request data
    const { commentId } = matchedData(req, {
        locations: ["params"],
    });
    if (!req.profile) {
        return res.status(400).send({ error: "Profile is required." });
    }
    const { id } = req.profile;
    const result = yield deleteCommentService(id, commentId);
    res.status(204).end();
});
export const getCommentController = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { getCommentService } = yield import("./comments.service.js");
    //validation
    const validate = validationResult(req);
    if (!validate.isEmpty()) {
        return res.status(400).send({ error: validate.array() });
    }
    const { commentId } = matchedData(req, {
        locations: ["params"],
    });
    if (!req.profile) {
        return res.status(401).send({ error: "Unauthorized profile request." });
    }
    const { id } = req.profile;
    const result = yield getCommentService(commentId, id);
    res.status(200).json(result);
});
export const getPostCommentsController = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { getPostCommentsService } = yield import("./comments.service.js");
    // validate postId
    const validate = validationResult(req);
    if (!validate.isEmpty()) {
        return res.status(400).send({ error: validate.array() });
    }
    const { postId } = matchedData(req, {
        locations: ["params"],
    });
    if (!req.profile) {
        return res.status(401).send({ error: "Authorization Error" });
    }
    const { id } = req.profile;
    const result = yield getPostCommentsService(postId, id);
    res.status(200).json(result);
});
