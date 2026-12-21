import type { Request, Response } from "express";
import { matchedData, validationResult } from "express-validator";

import { ProfilesInsert, ProfilesUpdate } from "@/db/schema/profiles.js";
import { deleteImage, uploadImage } from "@/config/cloudinary.js";

export const createProfileController = async (req: Request, res: Response) => {
  const { createProfileService } = await import("./profiles.services.js");

  // parse validation result
  const parsedValidation = validationResult(req);
  if (!parsedValidation.isEmpty()) {
    return res.status(400).send({ error: parsedValidation.array() });
  }

  // get req body
  const data = matchedData<ProfilesInsert>(req, { locations: ["body"] });
  const userId = req.user.id;
  const img = req.file;

  let imgUploadResponse:
    | { public_id: string; secure_url: string; url: string }
    | undefined = undefined;

  if (img) {
    // handle Image upload
    imgUploadResponse = await uploadImage(img.buffer);
    if (
      !imgUploadResponse ||
      !imgUploadResponse.public_id ||
      !imgUploadResponse.url
    ) {
      return res
        .status(500)
        .send({ error: "Something went wrong while uploading your file." });
    }
  }

  const result = await createProfileService(userId, {
    ...data,
    imgUrl: imgUploadResponse?.url,
    imageId: imgUploadResponse?.public_id,
  });
  res.status(201).json(result);
};

export const updateProfileController = async (req: Request, res: Response) => {
  const { updateProfileService } = await import("./profiles.services.js");

  // validate request body data
  const parsedData = validationResult(req);
  if (!parsedData.isEmpty()) {
    res.status(400).send({ error: parsedData.array() });
  }

  // get request body data with user payload from header
  const data = matchedData<ProfilesUpdate>(req, {
    locations: ["body"],
  });
  const img = req.file;

  if (!req.profile) {
    return res.status(401).send({ error: "Unauthorized profile request." });
  }
  const { id, imageId } = req.profile;

  const result = await updateProfileService(id, data, imageId, img);
  res.status(200).json(result);
};

export const getUserProfileController = async (req: Request, res: Response) => {
  const { getUserProfileInfo } = await import("./profiles.services.js");

  // get request validation result
  const parsedValidation = validationResult(req);
  if (!parsedValidation.isEmpty()) {
    return res.status(400).send({ error: parsedValidation.array() });
  }

  // get the request data
  const data = matchedData<{
    id: string;
  }>(req, { locations: ["params"] });

  const result = await getUserProfileInfo(data.id);
  res.status(200).json(result);
};

export const getLoggedInUserProfileController = async (
  req: Request,
  res: Response,
) => {
  const { getUserProfileInfo } = await import("./profiles.services.js");

  const { id } = req.user;
  const result = await getUserProfileInfo(id);

  res.status(200).json(result);
};

export const getUserByUsernameController = async (
  req: Request,
  res: Response,
) => {
  const { getUserProfileByusernameService } =
    await import("./profiles.services.js");

  //validate
  const validate = validationResult(req);
  if (!validate.isEmpty()) {
    return res.status(400).send({ error: validate.array() });
  }
  const { username } = matchedData<{ username: string }>(req, {
    locations: ["params"],
  });

  const result = await getUserProfileByusernameService(username);
  res.status(200).json(result);
};

export const deleteUserProfileController = async (
  req: Request,
  res: Response,
) => {
  const { deleteUserProfile } = await import("./profiles.services.js");
  const { id } = req.user;

  if (!req.profile) {
    return res.status(401).send({ error: "Unauthorized profile request." });
  }
  const { imageId } = req.profile;

  // delete the image first;
  if (imageId) {
    await deleteImage(imageId);
  }
  await deleteUserProfile(id);
  res.status(204).end();
};
