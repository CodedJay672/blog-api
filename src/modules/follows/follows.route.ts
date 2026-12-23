import { Router } from "express";
import { param } from "express-validator";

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
  param("username").trim().notEmpty().withMessage("Username is missing."),
  authMiddleware,
  profileMiddleware,
  addFollowerController,
);

router.get(
  "/all/followers",
  authMiddleware,
  profileMiddleware,
  getAllFollowersController,
);

router.get(
  "/all/following",
  authMiddleware,
  profileMiddleware,
  getAllFollowingController,
);

router.delete(
  "/:username/remove",
  param("username").trim().notEmpty().withMessage("Username is missing."),
  authMiddleware,
  profileMiddleware,
  removeFollowerController,
);

export default router;
