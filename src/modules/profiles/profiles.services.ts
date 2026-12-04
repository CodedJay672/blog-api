import type { ProfilesInsert, ProfilesUpdate } from "@/db/schema/profiles.js";
import { authRepository } from "../auth/auth.repositories.js";
import { AppError } from "@/utils/app.error.js";
import { profilesRepository } from "./profiles.repositories.js";

export const createProfileService = async (
  userId: string,
  input: ProfilesInsert,
) => {
  // verify user existence
  const user = await authRepository.findUserById(userId);
  if (!user) {
    throw new AppError(404, "User not found.", "AuthorizationError");
  }

  // check if user already has a profile
  const userProfile = await profilesRepository.getProfileByUserId(user.id);
  if (userProfile) {
    throw new AppError(409, "User already has a profile", "Conflict");
  }

  // create the profile with the userId
  const profile = await profilesRepository.createProfile({ ...input, userId });
  if (!profile) {
    throw new AppError(500, "Profile creation failed", "ServerError");
  }

  return {
    id: profile.id,
    firstName: profile.firstName,
    lastName: profile.lastName,
    username: profile.userName,
    user,
  };
};

export const updateProfileService = async (
  userId: string,
  data: ProfilesUpdate,
) => {
  // get the existing profile details
  const profile = await profilesRepository.getProfileByUserId(userId);
  if (!profile) {
    throw new AppError(404, "Profile not found", "NotFound");
  }

  // update the profile information with data
  const updatedProfile = await profilesRepository.updateProfile(
    profile.id,
    data,
  );
  return updatedProfile;
};

export const getUserProfileInfo = async (input: string) => {
  // get the user by id or username
  const profile = await profilesRepository.selectProfileWithUserInfo(input);
  if (!profile) {
    throw new AppError(404, "User profile not found.", "NotFound");
  }

  return profile;
};

export const getUserProfileByusernameService = async (username: string) => {
  const profile = profilesRepository.getUserProfileByUsername(username);
  if (!profile) {
    throw new AppError(404, "Profile not found.", "NotFound");
  }

  return profile;
};

export const deleteUserProfile = async (userId: string) => {
  // get user profile info
  const profile = await profilesRepository.getProfileByUserId(userId);
  if (!profile) {
    throw new AppError(404, "Profile was not found.", "NotFound");
  }

  // go ahead and delete
  const result = await authRepository.deleteUserAccount(userId);
  return result;
};
