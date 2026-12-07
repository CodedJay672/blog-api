import { Router } from "express";
import { header, param, query } from "express-validator";

import {
  likePostController,
  unlikePostController,
} from "./likes.controller.js";
import { authMiddleware } from "../middleware/auth.middleware.js";
import { profileMiddleware } from "../middleware/profile.middleware.js";

const router = Router();

router.post(
  "/:id/like-post",
  header("Authorization").notEmpty().withMessage("Missing Bearer token."),
  param("id")
    .trim()
    .notEmpty()
    .withMessage("Post Id is missing.")
    .isUUID()
    .withMessage("Invalid post Id"),
  query("authorId")
    .trim()
    .notEmpty()
    .withMessage("AuthorId is missing")
    .isUUID()
    .withMessage("Invalid author Id"),
  authMiddleware,
  profileMiddleware,
  likePostController,
);
router.delete(
  "/:id/unlike-post",
  param("id")
    .trim()
    .notEmpty()
    .withMessage("Post id is required.")
    .isUUID()
    .withMessage("Invalid post Id"),
  query("authorId")
    .trim()
    .notEmpty()
    .withMessage("Author Id is missing.")
    .isUUID()
    .withMessage("Invalid author Id"),
  header("Authorization").notEmpty().withMessage("Missing bearer token"),
  authMiddleware,
  profileMiddleware,
  unlikePostController,
);

export default router;
