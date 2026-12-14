import type { Request, Response } from "express";
import { matchedData, validationResult } from "express-validator";

import { CommentsUpdate } from "@/db/schema/comments.js";

export const createCommentController = async (req: Request, res: Response) => {
  const { createCommentService } = await import("./comments.service.js");

  // validation
  const validated = validationResult(req);
  if (!validated.isEmpty()) {
    return res.status(400).send({ error: validated.array() });
  }

  const { id, ...content } = matchedData<{
    id: string;
    content: string;
    imgUrl: string;
  }>(req, {
    locations: ["params", "body"],
  });

  // get profile from request
  if (!req.profile) {
    return res.status(400).send({ error: "Profile is required." });
  }
  const { id: profileId } = req.profile;

  // insert comment
  const result = await createCommentService(id, profileId, content);
  res.status(201).json(result);
};

export const updateCommentController = async (req: Request, res: Response) => {
  const { updateCommentService } = await import("./comments.service.js");

  // validation
  const validate = validationResult(req);
  if (!validate.isEmpty()) {
    return res.status(400).send({ error: validate.array() });
  }

  const data = matchedData<{ id: string; content: string; imgUrl: string }>(
    req,
    {
      locations: ["body", "params"],
    },
  );

  // get user profile from request
  if (!req.profile) {
    return res.status(400).send({ error: "Profile is required." });
  }
  const { id: profileId } = req.profile;

  const payload = {
    content: data.content,
    imgUrl: data.imgUrl,
  } as CommentsUpdate;

  const result = await updateCommentService(data.id, profileId, payload);
  res.status(200).json(result);
};

export const deleteCommentController = async (req: Request, res: Response) => {
  const { deleteCommentService } = await import("./comments.service.js");

  // validation
  const validate = validationResult(req);
  if (!validate.isEmpty()) {
    return res.status(400).send({ error: validate.array() });
  }

  // request data
  const { commentId } = matchedData<{ commentId: string }>(req, {
    locations: ["params"],
  });
  if (!req.profile) {
    return res.status(400).send({ error: "Profile is required." });
  }
  const { id } = req.profile;

  const result = await deleteCommentService(id, commentId);
  res.status(204).end();
};

export const getCommentController = async (req: Request, res: Response) => {
  const { getCommentService } = await import("./comments.service.js");

  //validation
  const validate = validationResult(req);
  if (!validate.isEmpty()) {
    return res.status(400).send({ error: validate.array() });
  }

  const { commentId } = matchedData<{ commentId: string }>(req, {
    locations: ["params"],
  });
  if (!req.profile) {
    return res.status(401).send({ error: "Unauthorized profile request." });
  }
  const { id } = req.profile;

  const result = await getCommentService(commentId, id);
  res.status(200).json(result);
};

export const getPostCommentsController = async (
  req: Request,
  res: Response,
) => {
  const { getPostCommentsService } = await import("./comments.service.js");

  // validate postId
  const validate = validationResult(req);
  if (!validate.isEmpty()) {
    return res.status(400).send({ error: validate.array() });
  }

  const { postId } = matchedData<{ postId: string }>(req, {
    locations: ["params"],
  });

  if (!req.profile) {
    return res.status(401).send({ error: "Authorization Error" });
  }

  const { id } = req.profile;

  const result = await getPostCommentsService(postId, id);
  res.status(200).json(result);
};
