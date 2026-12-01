import { Router } from "express";
import { body, header } from "express-validator";

import { authMiddleware } from "../middleware/auth.middleware.js";
import { createProfileController } from "./profiles.controllers.js";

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

export default router;
