import { Router } from "express";
import { body, oneOf, param } from "express-validator";

import { authMiddleware } from "../middleware/auth.middleware.js";
import {
  createProfileController,
  updateProfileController,
  deleteUserProfileController,
  getLoggedInUserProfileController,
  getUserByUsernameController,
} from "./profiles.controllers.js";
import { profileMiddleware } from "../middleware/profile.middleware.js";

const router = Router();

router.post(
  "/create",
  body("firstName")
    .trim()
    .notEmpty()
    .withMessage("First name cannot be empty."),
  body("lastName").trim().notEmpty().withMessage("Last name cannot be empty."),
  body("username").trim().notEmpty().withMessage("Username cannot be blank."),
  authMiddleware,
  createProfileController,
);

router.patch(
  "/update",
  oneOf(
    [
      body("firstName")
        .trim()
        .notEmpty()
        .withMessage("First Name is required."),
      body("lastName").trim().notEmpty().withMessage("Lastname is required."),
      body("username").trim().notEmpty().withMessage("Username is required."),
    ],
    { message: "Update at least one field.", errorType: "flat" },
  ),
  authMiddleware,
  profileMiddleware,
  updateProfileController,
);

router.get(
  "/me",
  authMiddleware,
  getLoggedInUserProfileController,
);

router.get(
  "/:username/info",
  param("username").trim().notEmpty().withMessage("Username is missing."),
  authMiddleware,
  profileMiddleware,
  getUserByUsernameController,
);

router.delete(
  "/me",
  authMiddleware,
  profileMiddleware,
  deleteUserProfileController,
);

export default router;
