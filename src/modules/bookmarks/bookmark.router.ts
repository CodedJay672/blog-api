import { Router } from "express";
import { header, param } from "express-validator";

import { authMiddleware } from "../middleware/auth.middleware.js";
import {
  createBookmarksController,
  getAllProfileBookmarksController,
  getBookmarkByIdControler,
  removeBookmarkController,
} from "./bookmark.controller.js";
import { profileMiddleware } from "../middleware/profile.middleware.js";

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
  profileMiddleware,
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
  profileMiddleware,
  removeBookmarkController,
);

router.get(
  "/:postId/",
  param("postId").exists().isUUID().withMessage("Invalid post id."),
  header("Authorization")
    .notEmpty()
    .withMessage("Invalid authorization token."),
  authMiddleware,
  profileMiddleware,
  getBookmarkByIdControler,
);

router.get(
  "/me",
  header("Authorization").notEmpty().withMessage("Invalid authorization token"),
  authMiddleware,
  profileMiddleware,
  getAllProfileBookmarksController,
);

export default router;
