import { Router } from "express";
import { body, header, param } from "express-validator";

import { authMiddleware } from "../middleware/auth.middleware.js";
import {
  createProfileController,
  updateProfileController,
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
  "/:profileId/update",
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
  param("profileId").notEmpty().withMessage("Profile id is missing."),
  header("Authorization").notEmpty().withMessage("Access token is missing."),
  authMiddleware,
  updateProfileController,
);

export default router;
