import type { Request, Response } from "express";
import { matchedData, validationResult } from "express-validator";

import { ProfilesInsert } from "@/db/schema/profiles.js";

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
