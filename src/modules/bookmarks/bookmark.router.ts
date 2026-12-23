import { Router } from "express";
import { param } from "express-validator";

import { authMiddleware } from "../middleware/auth.middleware.js";
import {
  createBookmarksController,
  getAllProfileBookmarksController,
  getBookmarkByIdControler,
  removeBookmarkController,
} from "./bookmark.controller.js";
import { profileMiddleware } from "../middleware/profile.middleware.js";

const router = Router();

router.get(
  "/",
  authMiddleware,
  profileMiddleware,
  getAllProfileBookmarksController,
);

router.post(
  "/:postId/add",
  param("postId")
    .trim()
    .notEmpty()
    .withMessage("Post Id is missing.")
    .isUUID()
    .withMessage("Invalid post id."),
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
  authMiddleware,
  profileMiddleware,
  removeBookmarkController,
);

router.get(
  "/:postId",
  param("postId").exists().isUUID().withMessage("Invalid post id."),
  authMiddleware,
  profileMiddleware,
  getBookmarkByIdControler,
);

export default router;
