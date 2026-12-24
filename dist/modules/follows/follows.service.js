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
import { profilesRepository } from "../profiles/profiles.repositories.js";
import { followsRepository } from "./follows.repository.js";
export const followProfileService = (profileId, username) => __awaiter(void 0, void 0, void 0, function* () {
    //verify followed user profile
    const exists = yield profilesRepository.getUserProfileByUsername(username);
    if (!exists) {
        throw new AppError(404, "Username is not linked to any account.", "NotFound");
    }
    const isFollowing = yield followsRepository.getFollow(profileId, exists.id);
    if (!!isFollowing) {
        throw new AppError(409, "You are already following this profile", "Forbidden");
    }
    const input = {
        followerId: profileId,
        followingId: exists.id,
    };
    // add following
    const result = yield followsRepository.addFollow(input);
    if (!result) {
        throw new AppError(409, "You are already following this profile", "Forbidden");
    }
    return result;
});
export const unfollowProfileService = (profileId, username) => __awaiter(void 0, void 0, void 0, function* () {
    // username is linked to valid profile
    const exists = yield profilesRepository.getUserProfileByUsername(username);
    if (!exists) {
        throw new AppError(404, "This userame is not linked to any account.", "NotFound");
    }
    // add follow
    const isFollowing = yield followsRepository.getFollow(profileId, exists.id);
    if (!isFollowing) {
        throw new AppError(409, "You are not following this profile", "Forbidden");
    }
    const result = yield followsRepository.removeFollow(profileId, exists.id);
    return result;
});
export const getAllFollowersService = (profileId) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield followsRepository.getAllFollowers(profileId);
    if (!result || result.length === 0) {
        return [];
    }
    return result;
});
export const getAllFollowingService = (profileId) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield followsRepository.getAllFollowing(profileId);
    if (!result || result.length === 0) {
        return [];
    }
    return result;
});
