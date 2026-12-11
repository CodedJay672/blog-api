import type { Request, Response, NextFunction } from "express";

export const profileMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const { getUserProfileInfo } =
    await import("../profiles/profiles.services.js");

  const { id } = req.user;
  if (!id) {
    return res.status(400).json({ message: "User ID is required" });
  }

  const profile = await getUserProfileInfo(id);
  if (!profile) {
    return res.status(404).json({ message: "Profile not found." });
  }

  req.profile = profile;
  next();
};
