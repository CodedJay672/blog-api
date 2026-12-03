import { Router } from "express";
import { body, header, param, query } from "express-validator";

import {
  createPostsController,
  deletePostController,
  getAllPostsController,
  getPostByIdController,
  updatePostController,
} from "./posts.conttollers.js";
import { authMiddleware } from "../middleware/auth.middleware.js";

const router = Router();

router.post(
  "/create",
  header("Authorization")
    .exists()
    .withMessage("Missing access token")
    .notEmpty()
    .withMessage("Invalid access token."),
  body("content").trim().notEmpty().withMessage("Content must not be empty."),
  body("imgUrl").trim().isString().withMessage("Invalid image url").optional(),
  authMiddleware,
  createPostsController,
);
router.get("/", getAllPostsController);
router.get(
  "/:id",
  param("id")
    .trim()
    .notEmpty()
    .withMessage("Post Id is required.")
    .isUUID()
    .withMessage("Invalid post Id"),
  query("authorId")
    .trim()
    .notEmpty()
    .withMessage("Post author id is required.")
    .isUUID()
    .withMessage("Invalid post author id."),
  getPostByIdController,
);
router.put(
  "/:id/update",
  body("content").trim().notEmpty().withMessage("Content cannot be blank."),
  body("imgUrl").trim().isString().withMessage("Invalid image url").optional(),
  param("id")
    .trim()
    .notEmpty()
    .withMessage("Post ID is missing.")
    .isUUID()
    .withMessage("Invalid Post ID"),
  query("creatorId")
    .trim()
    .notEmpty()
    .withMessage("Author ID is missing.")
    .isUUID()
    .withMessage("Invalid creator ID"),
  header("Authorization").notEmpty().withMessage("Unauthorized user"),
  authMiddleware,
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
  query("creatorId")
    .trim()
    .notEmpty()
    .withMessage("Creator Id is missing.")
    .isUUID()
    .withMessage("Invalid creator id"),
  header("Authorization").notEmpty().withMessage("Missing access token."),
  authMiddleware,
  deletePostController,
);

export default router;
