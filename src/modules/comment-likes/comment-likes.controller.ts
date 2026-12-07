import type { Request, Response } from "express";
import { matchedData, validationResult } from "express-validator";

export const likeCommentController = async (req: Request, res: Response) => {
  const { likeCommentService } = await import("./comment-likes.service.js");

  // validate
  const validate = validationResult(req);
  if (!validate.isEmpty()) {
    return res.status(400).send({ error: validate.array() });
  }

  const { postId } = matchedData<{ postId: string }>(req);

  if (!req.profile) {
    return res.status(401).send({ error: "User profile not found." });
  }

  const { id } = req.profile;

  const result = await likeCommentService(postId, id);
  return res.status(200).json(result);
};

export const unlikeCommentController = async (req: Request, res: Response) => {
  const { unlikeCommentService } = await import("./comment-likes.service.js");

  // validate
  const validate = validationResult(req);
  if (!validate.isEmpty()) {
    return res.status(400).send({ error: validate.array() });
  }

  const { postId } = matchedData<{ postId: string }>(req);

  if (!req.profile) {
    return res.status(401).send({ error: "User profile not found." });
  }

  const { id } = req.profile;

  const result = await unlikeCommentService(postId, id);
  return res.status(200).json(result);
};
