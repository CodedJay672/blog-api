import { AppError } from "@/utils/app.error.js";
import { profilesRepository } from "../profiles/profiles.repositories.js";
import { followsRepository } from "./follows.repository.js";
import type { FollowsInsert } from "@/db/schema/follows.js";

export const followProfileService = async (
  userId: string,
  username: string,
) => {
  // verify the user profile
  const profile = await profilesRepository.getProfileByUserId(userId);
  if (!profile) {
    throw new AppError(404, "Profile not found.", "NotFound");
  }

  if (profile.username === username) {
    throw new AppError(409, "You cannot follow yourself.", "Forbidden");
  }

  //verify followed user profile
  const exists = await profilesRepository.getUserProfileByUsername(username);
  if (!exists) {
    throw new AppError(
      404,
      "Username is not linked to any account.",
      "NotFound",
    );
  }

  const isFollowing = await followsRepository.getFollow(profile.id, exists.id);
  if (!!isFollowing) {
    throw new AppError(
      409,
      "You are already following this profile",
      "Forbidden",
    );
  }

  const input = {
    followerId: profile.id,
    followingId: exists.id,
  } as FollowsInsert;

  // add following
  const result = await followsRepository.addFollow(input);
  return result;
};

export const unfollowProfileService = async (
  userId: string,
  username: string,
) => {
  // verify the user profile
  const profile = await profilesRepository.getProfileByUserId(userId);
  if (!profile) {
    throw new AppError(404, "Profile not found.", "NotFound");
  }

  // user cannot following him self
  if (profile.username === username) {
    throw new AppError(409, "You cannot unfollow yourself", "Forbidden");
  }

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
  const isFollowing = await followsRepository.getFollow(profile.id, exists.id);
  if (!isFollowing) {
    throw new AppError(409, "You are not following this profile", "Forbidden");
  }

  const result = await followsRepository.removeFollow(profile.id, exists.id);
  return result;
};
