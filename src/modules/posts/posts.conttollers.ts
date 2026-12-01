import { matchedData, validationResult } from "express-validator";
import type { Request, Response } from "express";

import type { PostsInsert } from "@/db/schema/posts.js";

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
  const userId = req.user.id;

  // handle image upload to get image url
  const imgFiles = req.files;
  if (Array.isArray(imgFiles) && imgFiles.length > 0) {
    // handle file upload here
  }

  const result = await createPostsServices(userId, {
    ...data,
    authorId: "",
  });
  res.status(201).json(result);
};
