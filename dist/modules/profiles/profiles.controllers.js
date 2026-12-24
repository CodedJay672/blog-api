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
import { deleteImage } from "../../config/cloudinary.js";
export const createProfileController = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { createProfileService } = yield import("./profiles.services.js");
    // parse validation result
    const parsedValidation = validationResult(req);
    if (!parsedValidation.isEmpty()) {
        return res.status(400).send({ error: parsedValidation.array() });
    }
    // get req body
    const data = matchedData(req, { locations: ["body"] });
    const userId = req.user.id;
    const result = yield createProfileService(userId, data, req.file);
    res.status(201).json(result);
});
export const updateProfileController = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { updateProfileService } = yield import("./profiles.services.js");
    // validate request body data
    const parsedData = validationResult(req);
    if (!parsedData.isEmpty()) {
        res.status(400).send({ error: parsedData.array() });
    }
    // get request body data with user payload from header
    const data = matchedData(req, {
        locations: ["body"],
    });
    const img = req.file;
    if (!data && !img) {
        return res.status(200).json({ message: "Nothing to update." });
    }
    if (!req.profile) {
        return res.status(401).send({ error: "Unauthorized profile request." });
    }
    const { id, imageId } = req.profile;
    const result = yield updateProfileService({
        profileId: id,
        data,
        imageId,
        image: img,
    });
    res.status(200).json(result);
});
export const getUserProfileController = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { getUserProfileInfo } = yield import("./profiles.services.js");
    // get request validation result
    const parsedValidation = validationResult(req);
    if (!parsedValidation.isEmpty()) {
        return res.status(400).send({ error: parsedValidation.array() });
    }
    // get the request data
    const data = matchedData(req, { locations: ["params"] });
    const result = yield getUserProfileInfo(data.id);
    res.status(200).json(result);
});
export const getLoggedInUserProfileController = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { getUserProfileInfo } = yield import("./profiles.services.js");
    const { id } = req.user;
    const result = yield getUserProfileInfo(id);
    res.status(200).json(result);
});
export const getUserByUsernameController = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { getUserProfileByusernameService } = yield import("./profiles.services.js");
    //validate
    const validate = validationResult(req);
    if (!validate.isEmpty()) {
        return res.status(400).send({ error: validate.array() });
    }
    const { username } = matchedData(req, {
        locations: ["params"],
    });
    const result = yield getUserProfileByusernameService(username);
    res.status(200).json(result);
});
export const deleteUserProfileController = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { deleteUserProfile } = yield import("./profiles.services.js");
    const { id } = req.user;
    if (!req.profile) {
        return res.status(401).send({ error: "Unauthorized profile request." });
    }
    const { imageId } = req.profile;
    // delete the image first;
    if (imageId) {
        yield deleteImage(imageId);
    }
    yield deleteUserProfile(id);
    res.status(204).end();
});
