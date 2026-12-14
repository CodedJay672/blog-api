import { Router } from "express";
import { header, param } from "express-validator";

import { authMiddleware } from "../middleware/auth.middleware.js";
import {
  addFollowerController,
  getAllFollowersController,
  getAllFollowingController,
  removeFollowerController,
} from "./follows.controller.js";
import { profileMiddleware } from "../middleware/profile.middleware.js";

const router = Router();

router.post(
  "/:username/add",
  header("Authorization").notEmpty().withMessage("Bearer token is missing."),
  param("username").trim().notEmpty().withMessage("Username is missing."),
  authMiddleware,
  profileMiddleware,
  addFollowerController,
);

router.get(
  "/all/followers",
  header("Authorization").notEmpty().withMessage("Unauthorized request."),
  authMiddleware,
  profileMiddleware,
  getAllFollowersController,
);

router.get(
  "/all/following",
  header("Authorization").notEmpty().withMessage("Unauthorized request."),
  authMiddleware,
  profileMiddleware,
  getAllFollowingController,
);

router.delete(
  "/:username/remove",
  header("Authorization").notEmpty().withMessage("Bearer token is missing."),
  param("username").trim().notEmpty().withMessage("Username is missing."),
  authMiddleware,
  profileMiddleware,
  removeFollowerController,
);

export default router;
