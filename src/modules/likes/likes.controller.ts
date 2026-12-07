import type { Request, Response } from "express";
import { matchedData, validationResult } from "express-validator";

export const likePostController = async (req: Request, res: Response) => {
  const { addLikeService } = await import("./likes.service.js");

  // validation
  const validation = validationResult(req);
  if (!validation.isEmpty()) {
    return res.status(400).send({ error: validation.array() });
  }

  // request data
  const data = matchedData<{ id: string; authorId: string }>(req, {
    locations: ["params", "query"],
  });

  if (!req.profile) {
    return res.status(400).send({ error: "Profile is required." });
  }
  const { id: profileId } = req.profile;

  const result = await addLikeService(data.id, profileId, data.authorId);
  res.status(201).json(result);
};

export const unlikePostController = async (req: Request, res: Response) => {
  const { removeLikeService } = await import("./likes.service.js");

  // validation
  const validate = validationResult(req);
  if (!validate.isEmpty()) {
    return res.status(400).send({ error: validate.array() });
  }

  const data = matchedData<{ id: string; authorId: string }>(req, {
    locations: ["params", "query"],
  });
  if (!req.profile) {
    return res.status(400).send({ error: "Profile is required." });
  }
  const { id: profileId } = req.profile;

  const result = await removeLikeService(data.id, profileId, data.authorId);
  res.status(200).json(result);
};
