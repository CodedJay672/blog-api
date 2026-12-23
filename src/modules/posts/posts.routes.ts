import { Router } from "express";
import { body, param } from "express-validator";

import {
  createPostsController,
  deletePostController,
  getAllPostsController,
  getPostByIdController,
  updatePostController,
} from "./posts.conttollers.js";
import { authMiddleware } from "../middleware/auth.middleware.js";
import { profileMiddleware } from "../middleware/profile.middleware.js";

const router = Router();

router.post(
  "/create",
  body("content").trim().notEmpty().withMessage("Content must not be empty."),
  authMiddleware,
  profileMiddleware,
  createPostsController,
);
router.get(
  "/",
  authMiddleware,
  profileMiddleware,
  getAllPostsController,
);
router.get(
  "/:id",
  param("id")
    .trim()
    .notEmpty()
    .withMessage("Post Id is required.")
    .isUUID()
    .withMessage("Invalid post Id"),
  authMiddleware,
  profileMiddleware,
  getPostByIdController,
);
router.put(
  "/:id/update",
  body("content").trim().notEmpty().withMessage("Content cannot be blank."),
  param("id")
    .trim()
    .notEmpty()
    .withMessage("Post ID is missing.")
    .isUUID()
    .withMessage("Invalid Post ID"),
  authMiddleware,
  profileMiddleware,
  updatePostController,
);
router.delete(
  "/:id",
  param("id")
    .trim()
    .notEmpty()
    .withMessage("Post Id is missing.")
    .isUUID()
    .withMessage("Invalid post id"),
  authMiddleware,
  profileMiddleware,
  deletePostController,
);

export default router;
