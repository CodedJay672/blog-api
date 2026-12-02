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
  const data = matchedData<ProfilesUpdate & { profileId: string }>(req, {
    locations: ["body", "params"],
  });
  const user = req.user;

  if (req.file) {
    // handle profile picture change
  }

  const result = await updateProfileService(user.id, data.profileId, data);
  res.status(200).json(result);
};
