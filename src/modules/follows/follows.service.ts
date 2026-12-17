import type { FollowsInsert } from "@/db/schema/follows.js";
import { AppError } from "@/utils/app.error.js";
import { profilesRepository } from "../profiles/profiles.repositories.js";
import { followsRepository } from "./follows.repository.js";

export const followProfileService = async (
  profileId: string,
  username: string,
) => {
  //verify followed user profile
  const exists = await profilesRepository.getUserProfileByUsername(username);
  if (!exists) {
    throw new AppError(
      404,
      "Username is not linked to any account.",
      "NotFound",
    );
  }

  const isFollowing = await followsRepository.getFollow(profileId, exists.id);
  if (!!isFollowing) {
    throw new AppError(
      409,
      "You are already following this profile",
      "Forbidden",
    );
  }

  const input = {
    followerId: profileId,
    followingId: exists.id,
  } as FollowsInsert;

  // add following
  const result = await followsRepository.addFollow(input);
  if (!result) {
    throw new AppError(
      409,
      "You are already following this profile",
      "Forbidden",
    );
  }
  return result;
};

export const unfollowProfileService = async (
  profileId: string,
  username: string,
) => {
  // username is linked to valid profile
  const exists = await profilesRepository.getUserProfileByUsername(username);
  if (!exists) {
    throw new AppError(
      404,
      "This userame is not linked to any account.",
      "NotFound",
    );
  }

  // add follow
  const isFollowing = await followsRepository.getFollow(profileId, exists.id);
  if (!isFollowing) {
    throw new AppError(409, "You are not following this profile", "Forbidden");
  }

  const result = await followsRepository.removeFollow(profileId, exists.id);
  return result;
};

export const getAllFollowersService = async (profileId: string) => {
  const result = await followsRepository.getAllFollowers(profileId);
  if (!result || result.length === 0) {
    return [];
  }

  return result;
};

export const getAllFollowingService = async (profileId: string) => {
  const result = await followsRepository.getAllFollowing(profileId);
  if (!result || result.length === 0) {
    return [];
  }

  return result;
};
