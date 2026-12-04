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

  const data = matchedData<{ id: string; content: string }>(req, {
    locations: ["params", "body"],
  });
  const { id: userId } = req.user;

  // insert comment
  const result = await createCommentService(data.id, userId, {
    content: data.content,
    imgUrl: "fake-image",
  });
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
  const { id: userId } = req.user;

  const payload = {
    content: data.content,
    imgUrl: data.imgUrl,
  } as CommentsUpdate;

  const result = await updateCommentService(data.id, userId, payload);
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
  const { id } = req.user;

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
  const result = await getCommentService(commentId);
  res.status(200).json(result);
};
