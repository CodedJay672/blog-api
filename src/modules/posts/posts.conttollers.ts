import { matchedData, validationResult } from "express-validator";
import type { Request, Response } from "express";

import type { PostsInsert } from "@/db/schema/posts.js";

export const postsController = async (req: Request, res: Response) => {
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

  // handle image upload to get image url
  const imgFiles = req.files;
  if (Array.isArray(imgFiles) && imgFiles.length > 0) {
    // handle file upload here
  }

  // post content shape
  const postContent: PostsInsert = {
    authorId: req.user.id,
    content: data.content,
  };

  const result = await createPostsServices(postContent);
  res.status(201).json(result);
};
