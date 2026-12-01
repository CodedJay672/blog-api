import { Router } from "express";
import { body, header } from "express-validator";

import { createPostsController } from "./posts.conttollers.js";
import { authMiddleware } from "../middleware/auth.middleware.js";

const router = Router();

router.post(
  "/create",
  header("Authorization")
    .exists()
    .withMessage("Missing access token")
    .notEmpty()
    .withMessage("Invalid access token."),
  body("content")
    .trim()
    .notEmpty()
    .withMessage("Content must not be empty.")
    .escape(),
  authMiddleware,
  createPostsController,
);

export default router;
