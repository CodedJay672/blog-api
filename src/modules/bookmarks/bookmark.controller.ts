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
  const { id } = req.user;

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
  const { id } = req.user;

  const result = await removeBookmarkService(id, postId);
  res.status(204).end();
};
