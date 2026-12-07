import { Router } from "express";
import { body, header, param } from "express-validator";
import { authMiddleware } from "../middleware/auth.middleware.js";
import {
  createCommentController,
  deleteCommentController,
  getCommentController,
  updateCommentController,
} from "./comments.controller.js";
import { profileMiddleware } from "../middleware/profile.middleware.js";

const router = Router();

router.get(
  "/:commentId/info",
  param("commentId")
    .trim()
    .notEmpty()
    .withMessage("Comment Id is required.")
    .isUUID()
    .withMessage("Invalid comment id."),
  getCommentController,
);
router.post(
  "/:id/create-comment",
  body("content").trim().notEmpty().withMessage("Comment cannot be blank."),
  param("id")
    .trim()
    .notEmpty()
    .withMessage("Post Id is missing.")
    .isUUID()
    .withMessage("Invalid comment Id"),
  header("Authorization").notEmpty().withMessage("Bearer token is missing."),
  authMiddleware,
  profileMiddleware,
  createCommentController,
);
router.put(
  "/:id/update-comment",
  header("Authorization").notEmpty().withMessage("Missing bearer token."),
  body("content").trim().notEmpty().withMessage("Content cannot be blank."),
  body("imgUrl").isString().optional(),
  param("id")
    .trim()
    .notEmpty()
    .withMessage("Comment Id is required.")
    .isUUID()
    .withMessage("Invalid comment id."),
  authMiddleware,
  profileMiddleware,
  updateCommentController,
);
router.delete(
  "/:commentId/delete-comment",
  param("commentId")
    .trim()
    .notEmpty()
    .withMessage("Comment Id is missing")
    .isUUID()
    .withMessage("Invalid comment Id"),
  header("Authorization").notEmpty().withMessage("Bearer token is missing."),
  authMiddleware,
  profileMiddleware,
  deleteCommentController,
);

export default router;
