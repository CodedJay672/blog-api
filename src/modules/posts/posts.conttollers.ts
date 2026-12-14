import { matchedData, validationResult } from "express-validator";
import type { Request, Response } from "express";
import { invalidatePostCache } from "./posts.repositories.js";
import { invalidateProfileCache } from "../profiles/profiles.repositories.js";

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
  if (!req.profile) {
    return res.status(400).send({ error: "Profile is required." });
  }
  const { id } = req.profile;

  // handle image upload to get image url
  const imgFiles = req.files;
  if (Array.isArray(imgFiles) && imgFiles.length > 0) {
    // TODO: handle file upload here
  }

  const result = await createPostsServices(id, {
    ...data,
    authorId: "",
  });

  await invalidatePostCache(result.id);
  await invalidateProfileCache(req.user.id);
  res.status(201).json(result);
};

export const getAllPostsController = async (req: Request, res: Response) => {
  const { getPostsServices } = await import("./posts.services.js");

  const profileInfo = req.profile;
  if (!profileInfo) {
    return res
      .status(401)
      .send({ error: "User profile information is missing." });
  }

  const posts = await getPostsServices(profileInfo.id);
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
  const { id: postId } = matchedData<{ id: string }>(req, {
    locations: ["params"],
  });
  if (!req.profile) {
    return res.status(401).send({ error: "Unauthorized acces." });
  }

  const { id } = req.profile;

  const post = await getPostByIdService(postId, id);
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
    imgUrl: string;
  }>(req, { locations: ["body", "params"] });

  if (!req.profile) {
    return res.status(400).send({ error: "Profile is required." });
  }
  const { id } = req.profile;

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
  }>(req, { locations: ["params"] });

  if (!req.profile) {
    return res.status(400).send({ error: "Profile is required." });
  }
  const { id } = req.profile;

  const result = await deletePostService(id, data.id);

  await invalidatePostCache(data.id);
  await invalidateProfileCache(req.user.id);
  res.status(200).json(result);
};
