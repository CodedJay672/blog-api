import { Router } from "express";
import { body, header, param, query } from "express-validator";

import { authMiddleware } from "../middleware/auth.middleware.js";
import {
  createProfileController,
  updateProfileController,
  getUserProfileController,
  deleteUserProfileController,
} from "./profiles.controllers.js";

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

router.put(
  "/:id/update",
  body("firstName")
    .trim()
    .notEmpty()
    .withMessage("First Name is required.")
    .escape(),
  body("lastName")
    .trim()
    .notEmpty()
    .withMessage("Lastname is required.")
    .escape(),
  body("username").trim().notEmpty().withMessage("Username is required."),
  param("id")
    .trim()
    .notEmpty()
    .withMessage("Username or Profile id is missing."),
  header("Authorization").notEmpty().withMessage("Access token is missing."),
  authMiddleware,
  updateProfileController,
);

router.get(
  "/:id",
  param("id")
    .trim()
    .notEmpty()
    .withMessage("Username or Profile Id is missing."),
  getUserProfileController,
);

router.delete(
  "/:id",
  param("id")
    .trim()
    .notEmpty()
    .withMessage("Profile ID is missing.")
    .isUUID()
    .withMessage("Invalid profile ID signature"),
  header("Authorization")
    .notEmpty()
    .withMessage("Unauthorized. Token is missing"),
  authMiddleware,
  deleteUserProfileController,
);

export default router;
