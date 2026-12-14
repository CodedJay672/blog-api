import type { Request, Response } from "express";
import { matchedData, validationResult } from "express-validator";
import { invalidateProfileCache } from "../profiles/profiles.repositories.js";

export const addFollowerController = async (req: Request, res: Response) => {
  const { followProfileService } = await import("./follows.service.js");

  //validate
  const validate = validationResult(req);
  if (!validate.isEmpty()) {
    return res.status(400).send({ error: validate.array() });
  }

  const { username } = matchedData<{ username: string }>(req, {
    locations: ["params"],
  });

  if (!req.profile) {
    return res.status(400).send({ error: "Profile is required." });
  }
  const { id, username: profileUsername } = req.profile;

  if (profileUsername === username) {
    return res.status(409).send({ error: "You cannot follow yourself." });
  }

  const result = await followProfileService(id, username);

  // invalidate the user cache
  await invalidateProfileCache(req.user.id);

  res.status(200).json({ success: !!result });
};

export const removeFollowerController = async (req: Request, res: Response) => {
  const { unfollowProfileService } = await import("./follows.service.js");

  //validate
  const validate = validationResult(req);
  if (!validate.isEmpty()) {
    return res.status(400).send({ error: validate.array() });
  }

  const { username } = matchedData<{ username: string }>(req, {
    locations: ["params"],
  });

  if (!req.profile) {
    return res.status(400).send({ error: "Profile is required." });
  }
  const { id, username: profileUsername } = req.profile;

  if (profileUsername === username) {
    return res.status(409).send({ error: "You cannot unfollow yourself." });
  }

  const result = await unfollowProfileService(id, username);

  await invalidateProfileCache(req.user.id);
  res.status(200).json({ success: !!result });
};

export const getAllFollowersController = async (
  req: Request,
  res: Response,
) => {
  const { getAllFollowersService } = await import("./follows.service.js");

  if (!req.profile) {
    return res.status(401).send({ error: "Unauthorized profile request." });
  }

  const { id } = req.profile;

  const result = await getAllFollowersService(id);
  res.status(200).json(result);
};

export const getAllFollowingController = async (
  req: Request,
  res: Response,
) => {
  const { getAllFollowingService } = await import("./follows.service.js");

  if (!req.profile) {
    return res.status(401).send({ error: "Unauthorized profile request." });
  }

  const { id } = req.profile;

  const result = await getAllFollowingService(id);
  res.status(200).json(result);
};
