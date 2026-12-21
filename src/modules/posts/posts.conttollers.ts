import { matchedData, validationResult } from "express-validator";
import type { Request, Response } from "express";

import { invalidatePostCache } from "./posts.repositories.js";
import { invalidateProfileCache } from "../profiles/profiles.repositories.js";
import type { TUPloadFileResponse } from "@/@types/express/index.js";
import { uploadImage } from "@/config/cloudinary.js";
import { AppError } from "@/utils/app.error.js";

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
  let uploadResponse: TUPloadFileResponse | null = null;

  // handle image upload to get image url
  const postBanner = req.file;
  if (postBanner) {
    uploadResponse = await uploadImage(postBanner.buffer);
    if (!uploadResponse || !uploadResponse.public_id || !uploadResponse.url) {
      throw new AppError(
        500,
        "Failed to upload post banner image.",
        "ServerError",
      );
    }
  }

  const result = await createPostsServices({
    ...data,
    authorId: id,
    imageId: uploadResponse?.public_id,
    imgUrl: uploadResponse?.url,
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
  }>(req, { locations: ["body", "params"] });

  if (!req.profile) {
    return res.status(400).send({ error: "Profile is required." });
  }
  const { id } = req.profile;
  const newBannerImage = req.file;

  const result = await updatePostService(id, {
    ...data,
    newImage: newBannerImage,
  });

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
