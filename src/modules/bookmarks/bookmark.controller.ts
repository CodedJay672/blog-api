import type { Request, Response } from "express";
import { matchedData, validationResult } from "express-validator";

export const createBookmarksController = async (
  req: Request,
  res: Response,
) => {
  const { createBookmarkService } = await import("./bookmarks.service.js");

  // validate
  const validate = validationResult(req);
  if (!validate.isEmpty()) {
    return res.status(400).send({ error: validate.array() });
  }

  const { postId } = matchedData<{ postId: string }>(req, {
    locations: ["params"],
  });

  if (!req.profile) {
    return res.status(400).json({ message: "User profile is required" });
  }

  const { id } = req.profile;

  const result = await createBookmarkService(id, postId);
  res.status(201).json(result);
};

export const removeBookmarkController = async (req: Request, res: Response) => {
  const { removeBookmarkService } = await import("./bookmarks.service.js");

  //validate
  const validate = validationResult(req);
  if (!validate.isEmpty()) {
    return res.status(400).send({ error: validate.array() });
  }

  const { postId } = matchedData<{ postId: string }>(req, {
    locations: ["params"],
  });
  if (!req.profile) {
    return res.status(400).json({ message: "User profile is required." });
  }

  const { id } = req.profile;

  const result = await removeBookmarkService(id, postId);
  res.status(204).end();
};

export const getBookmarkByIdControler = async (req: Request, res: Response) => {
  const { getBookmarkByIdService } = await import("./bookmarks.service.js");

  // validate postId
  const validate = validationResult(req);
  if (!validate.isEmpty()) {
    return res.status(400).send({ error: validate.array() });
  }

  // get req data
  const { postId } = matchedData<{ postId: string }>(req, {
    locations: ["params"],
  });
  if (!req.profile) {
    return res.status(401).send({ error: "Unauthorized profile request." });
  }

  const { id } = req.profile;

  const result = await getBookmarkByIdService(postId, id);
  res.status(200).json(result);
};

export const getAllProfileBookmarksController = async (
  req: Request,
  res: Response,
) => {
  const { getAllProfileBookmarksService } =
    await import("./bookmarks.service.js");

  // get user profile
  if (!req.profile) {
    return res.status(401).send({ error: "Unauthorized profile request" });
  }

  const { id } = req.profile;

  const result = await getAllProfileBookmarksService(id);
  res.status(200).json(result);
};
