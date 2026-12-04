import { Router } from "express";
import { header, param } from "express-validator";

import { authMiddleware } from "../middleware/auth.middleware.js";
import {
  addFollowerController,
  removeFollowerController,
} from "./follows.controller.js";

const router = Router();

router.post(
  "/:username/add",
  header("Authorization").notEmpty().withMessage("Bearer token is missing."),
  param("username").trim().notEmpty().withMessage("Username is missing."),
  authMiddleware,
  addFollowerController,
);

router.delete(
  "/:username/remove",
  header("Authorization").notEmpty().withMessage("Bearer token is missing."),
  param("username").trim().notEmpty().withMessage("Username is missing."),
  authMiddleware,
  removeFollowerController,
);

export default router;
