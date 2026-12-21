import { Router } from "express";
import { body, header, oneOf, param } from "express-validator";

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
  header("Authorization")
    .trim()
    .notEmpty()
    .withMessage("Access token is missing."),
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
  header("Authorization").notEmpty().withMessage("Access token is missing."),
  authMiddleware,
  profileMiddleware,
  updateProfileController,
);

router.get(
  "/me",
  header("Authorization").notEmpty().withMessage("Bearer token is missing."),
  authMiddleware,
  getLoggedInUserProfileController,
);

router.get(
  "/:username/info",
  param("username").trim().notEmpty().withMessage("Username is missing."),
  header("Authorization").notEmpty().withMessage("Authorization is missing"),
  authMiddleware,
  profileMiddleware,
  getUserByUsernameController,
);

router.delete(
  "/me",
  header("Authorization")
    .notEmpty()
    .withMessage("Unauthorized. Token is missing"),
  authMiddleware,
  profileMiddleware,
  deleteUserProfileController,
);

export default router;
