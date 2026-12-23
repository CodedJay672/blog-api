import { Router } from "express";
import { param } from "express-validator";

import { authMiddleware } from "../middleware/auth.middleware.js";
import { profileMiddleware } from "../middleware/profile.middleware.js";
import {
  likeCommentController,
  unlikeCommentController,
} from "./comment-likes.controller.js";

const router = Router();

router.post(
  "/:postId/like",
  param("postId")
    .trim()
    .notEmpty()
    .withMessage("Post Id is required.")
    .isUUID()
    .withMessage("Invalid postId"),
  authMiddleware,
  profileMiddleware,
  likeCommentController,
);

router.delete(
  "/:postId/unlike",
  param("postId")
    .trim()
    .notEmpty()
    .withMessage("Post Id is required.")
    .isUUID()
    .withMessage("Invalid postId"),
  authMiddleware,
  profileMiddleware,
  unlikeCommentController,
);

export default router;
