import type { Request, Response, NextFunction } from "express";
import { profilesRepository } from "../profiles/profiles.repositories.js";

export const profileMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const { id } = req.user;
  if (!id) {
    return res.status(400).json({ message: "User ID is required" });
  }

  const profile = await profilesRepository.getProfileByUserId(id);
  if (!profile) {
    return res.status(404).json({ message: "Profile not found." });
  }

  req.profile = profile;
  next();
};
