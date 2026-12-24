var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
import { authRepository } from "../auth/auth.repositories.js";
import { AppError } from "../../utils/app.error.js";
import { profilesRepository } from "./profiles.repositories.js";
import { deleteImage, uploadImage } from "../../config/cloudinary.js";
export const createProfileService = (userId, input, image) => __awaiter(void 0, void 0, void 0, function* () {
    // verify user existence
    const user = yield authRepository.findUserById(userId);
    if (!user) {
        throw new AppError(404, "User not found.", "AuthorizationError");
    }
    // check if user already has a profile
    const userProfile = yield profilesRepository.selectProfileWithUserInfo(user.id);
    if (userProfile) {
        throw new AppError(409, "User already has a profile", "Conflict");
    }
    let imgUploadResponse = undefined;
    if (image) {
        // handle Image upload
        imgUploadResponse = yield uploadImage(image.buffer);
        if (!imgUploadResponse ||
            !imgUploadResponse.public_id ||
            !imgUploadResponse.url) {
            throw new AppError(500, "Something went wrong while uploading image.", "ServerError");
        }
    }
    // create the profile with the userId
    const profile = yield profilesRepository.createProfile(Object.assign(Object.assign({}, input), { userId }));
    if (!profile) {
        // remove the uploaded image
        if (imgUploadResponse === null || imgUploadResponse === void 0 ? void 0 : imgUploadResponse.public_id) {
            yield deleteImage(imgUploadResponse === null || imgUploadResponse === void 0 ? void 0 : imgUploadResponse.public_id);
        }
        throw new AppError(500, "Profile creation failed", "ServerError");
    }
    return {
        id: profile.id,
        firstName: profile.firstName,
        lastName: profile.lastName,
        username: profile.userName,
        user,
    };
});
export const updateProfileService = (input) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    // handle file upload
    let imageUploadResponse = undefined;
    if (input.image) {
        imageUploadResponse = yield uploadImage((_a = input.image) === null || _a === void 0 ? void 0 : _a.buffer, input.data.imageId);
        if (!imageUploadResponse ||
            !imageUploadResponse.public_id ||
            !imageUploadResponse.url) {
            throw new AppError(500, "Failed to upload your image.", "ServerError");
        }
    }
    // update the profile information with data
    const updatedProfile = yield profilesRepository.updateProfile(input.profileId, Object.assign(Object.assign({}, input.data), { imgUrl: imageUploadResponse === null || imageUploadResponse === void 0 ? void 0 : imageUploadResponse.url, imageId: imageUploadResponse === null || imageUploadResponse === void 0 ? void 0 : imageUploadResponse.public_id }));
    if (!updatedProfile) {
        if (imageUploadResponse === null || imageUploadResponse === void 0 ? void 0 : imageUploadResponse.public_id) {
            yield deleteImage(imageUploadResponse.public_id);
        }
        throw new AppError(500, "Failed to update profile.", "ServerError");
    }
    return updatedProfile;
});
export const getUserProfileInfo = (input) => __awaiter(void 0, void 0, void 0, function* () {
    // get the user by id or username
    const profile = yield profilesRepository.selectProfileWithUserInfo(input);
    if (!profile) {
        throw new AppError(404, "User profile not found.", "NotFound");
    }
    return profile;
});
export const getUserProfileByusernameService = (username) => __awaiter(void 0, void 0, void 0, function* () {
    const profile = profilesRepository.getUserProfileByUsername(username);
    if (!profile) {
        throw new AppError(404, "Profile not found.", "NotFound");
    }
    return profile;
});
export const deleteUserProfile = (userId) => __awaiter(void 0, void 0, void 0, function* () {
    // go ahead and delete
    const result = yield authRepository.deleteUserAccount(userId);
    return result;
});
