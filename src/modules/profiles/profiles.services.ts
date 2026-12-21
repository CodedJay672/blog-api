import type { ProfilesInsert, ProfilesUpdate } from "@/db/schema/profiles.js";
import { authRepository } from "../auth/auth.repositories.js";
import { AppError } from "@/utils/app.error.js";
import { profilesRepository } from "./profiles.repositories.js";
import { deleteImage, uploadImage } from "@/config/cloudinary.js";

export const createProfileService = async (
  userId: string,
  input: ProfilesInsert,
  image?: Express.Multer.File,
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

  let imgUploadResponse:
    | { public_id: string; secure_url: string; url: string }
    | undefined = undefined;

  if (image) {
    // handle Image upload
    imgUploadResponse = await uploadImage(image.buffer);
    if (
      !imgUploadResponse ||
      !imgUploadResponse.public_id ||
      !imgUploadResponse.url
    ) {
      throw new AppError(
        500,
        "Something went wrong while uploading image.",
        "ServerError",
      );
    }
  }

  // create the profile with the userId
  const profile = await profilesRepository.createProfile({ ...input, userId });
  if (!profile) {
    // remove the uploaded image
    if (imgUploadResponse?.public_id) {
      await deleteImage(imgUploadResponse?.public_id);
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
};

export const updateProfileService = async (input: {
  profileId: string;
  data: ProfilesUpdate;
  imageId: string | null;
  image?: Express.Multer.File;
}) => {
  // handle file upload
  let imageUploadResponse:
    | { public_id: string; secure_url: string; url: string }
    | undefined = undefined;

  if (input.image) {
    imageUploadResponse = await uploadImage(
      input.image?.buffer,
      input.data.imageId,
    );
    if (
      !imageUploadResponse ||
      !imageUploadResponse.public_id ||
      !imageUploadResponse.url
    ) {
      throw new AppError(500, "Failed to upload your image.", "ServerError");
    }
  }

  // update the profile information with data
  const updatedProfile = await profilesRepository.updateProfile(
    input.profileId,
    {
      ...input.data,
      imgUrl: imageUploadResponse?.url,
      imageId: imageUploadResponse?.public_id,
    },
  );
  if (!updatedProfile) {
    if (imageUploadResponse?.public_id) {
      await deleteImage(imageUploadResponse.public_id);
    }
    throw new AppError(500, "Failed to update profile.", "ServerError");
  }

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
