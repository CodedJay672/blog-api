import type { Request, Response } from "express";
import { matchedData, validationResult } from "express-validator";

import { ProfilesInsert, ProfilesUpdate } from "@/db/schema/profiles.js";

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

  const result = await createProfileService(userId, data);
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
  const data = matchedData<ProfilesUpdate & { id: string }>(req, {
    locations: ["body", "params"],
  });
  const user = req.user;

  if (req.file) {
    // handle profile picture change
  }

  const result = await updateProfileService(user.id, data.id, data);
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

export const deleteUserProfileController = async (
  req: Request,
  res: Response,
) => {
  const { deleteUserProfile } = await import("./profiles.services.js");

  // validation result
  const validation = validationResult(req);
  if (!validation.isEmpty()) {
    return res.status(400).send({ error: validation.array() });
  }

  const data = matchedData<{ id: string }>(req, { locations: ["params"] });
  const { id } = req.user;

  await deleteUserProfile(id, data.id);
  res.status(204).end();
};
