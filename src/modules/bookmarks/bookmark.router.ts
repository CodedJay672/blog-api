import { Router } from "express";
import { header, param } from "express-validator";

import { authMiddleware } from "../middleware/auth.middleware.js";
import {
  createBookmarksController,
  removeBookmarkController,
} from "./bookmark.controller.js";

const router = Router();

router.post(
  "/:postId/add",
  param("postId")
    .trim()
    .notEmpty()
    .withMessage("Post Id is missing.")
    .isUUID()
    .withMessage("Invalid post id."),
  header("Authorization").notEmpty().withMessage("Bearer token is missing."),
  authMiddleware,
  createBookmarksController,
);

router.delete(
  "/:postId/remove",
  param("postId")
    .trim()
    .notEmpty()
    .withMessage("Post id is missing.")
    .isUUID()
    .withMessage("Invalid post Id"),
  header("Authorization").notEmpty().withMessage("Bearer token is missing"),
  authMiddleware,
  removeBookmarkController,
);

export default router;
