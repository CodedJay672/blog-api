import { matchedData, validationResult } from "express-validator";
import type { Request, Response } from "express";

export const createPostsController = async (req: Request, res: Response) => {
  const { createPostsServices } = await import("./posts.services.js");

  // check validation error status
  const error = validationResult(req);
  if (!error.isEmpty()) {
    return res.status(400).send({ error: error.array() });
  }

  // get the post content;
  const data = matchedData<{ content: string }>(req, {
    locations: ["body"],
  });
  const { id } = req.user;

  // handle image upload to get image url
  const imgFiles = req.files;
  if (Array.isArray(imgFiles) && imgFiles.length > 0) {
    // TODO: handle file upload here
  }

  const result = await createPostsServices(id, {
    ...data,
    authorId: "",
  });
  res.status(201).json(result);
};

export const getAllPostsController = async (_req: Request, res: Response) => {
  const { getPostsServices } = await import("./posts.services.js");

  const posts = await getPostsServices();
  res.status(200).json(posts);
};

export const getPostByIdController = async (req: Request, res: Response) => {
  const { getPostByIdService } = await import("./posts.services.js");

  // validation layer
  const validation = validationResult(req);
  if (!validation.isEmpty()) {
    return res.status(400).send({ error: validation.array() });
  }

  // get request data
  const data = matchedData<{ id: string; authorId: string }>(req, {
    locations: ["params", "query"],
  });

  const post = await getPostByIdService(data.id, data.authorId);
  res.status(200).json(post);
};

export const updatePostController = async (req: Request, res: Response) => {
  const { updatePostService } = await import("./posts.services.js");

  const validate = validationResult(req);
  if (!validate.isEmpty()) {
    return res.status(400).send({ error: validate.array() });
  }

  const data = matchedData<{
    content: string;
    id: string;
    creatorId: string;
    imgUrl: string;
  }>(req, { locations: ["body", "params", "query"] });
  const { id } = req.user;

  const result = await updatePostService(id, data);

  res.status(200).json(result);
};

export const deletePostController = async (req: Request, res: Response) => {
  const { deletePostService } = await import("./posts.services.js");

  // validation
  const validation = validationResult(req);
  if (!validation.isEmpty()) {
    res.status(400).send({ error: validation.array() });
  }

  // request data
  const data = matchedData<{
    id: string;
    creatorId: string;
  }>(req, { locations: ["params", "query"] });
  const { id } = req.user;

  const result = await deletePostService(id, data.id, data.creatorId);
  res.status(200).json(result);
};
