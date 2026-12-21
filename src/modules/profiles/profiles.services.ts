import type { ProfilesInsert, ProfilesUpdate } from "@/db/schema/profiles.js";
import { authRepository } from "../auth/auth.repositories.js";
import { AppError } from "@/utils/app.error.js";
import { profilesRepository } from "./profiles.repositories.js";
import { uploadImage } from "@/config/cloudinary.js";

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
  const userProfile = await profilesRepository.selectProfileWithUserInfo(
    user.id,
  );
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
  profileId: string,
  data: ProfilesUpdate,
  imageId: string | null,
  image?: Express.Multer.File,
) => {
  // handle file upload
  let imageUploadResponse:
    | { public_id: string; secure_url: string; url: string }
    | undefined = undefined;

  if (image) {
    imageUploadResponse = await uploadImage(image.buffer, imageId);
    if (
      !imageUploadResponse ||
      !imageUploadResponse.public_id ||
      !imageUploadResponse.url
    ) {
      throw new AppError(500, "Failed to upload your image.", "ServerError");
    }
  }

  // update the profile information with data
  const updatedProfile = await profilesRepository.updateProfile(profileId, {
    ...data,
    imgUrl: imageUploadResponse?.url,
    imageId: imageUploadResponse?.public_id,
  });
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
  // go ahead and delete
  const result = await authRepository.deleteUserAccount(userId);
  return result;
};
