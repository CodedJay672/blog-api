import { Router } from "express";
import { query, body, cookie } from "express-validator";

import {
  loginController,
  registerController,
  logOutController,
  requestPasswordResetController,
  resetPasswordController,
} from "./auth.controllers.js";
import { verifyOTPController } from "./otp/otp.controllers.js";
import { authRepository } from "./auth.repositories.js";
import { AppError } from "@/utils/app.error.js";
import { config } from "@/config/index.js";
import { passwordResetLimiterRules } from "@/config/security.js";

const router = Router();

router.post(
  "/forgot-password",
  passwordResetLimiterRules(config.security.passwordResetLimiter),
  body("email")
    .trim()
    .toLowerCase()
    .isEmail()
    .normalizeEmail()
    .withMessage("Invalid email address."),
  requestPasswordResetController,
);
router.post(
  "/reset-password",
  passwordResetLimiterRules(config.security.passwordResetLimiter),
  body("token")
    .trim()
    .matches(/^[A-Za-z0-9_-]{43}$/)
    .withMessage("Invalid or expired password reset link."),
  body("password")
    .trim()
    .notEmpty()
    .withMessage("Password is required")
    .isStrongPassword({
      minLength: 8,
      minLowercase: 1,
      minNumbers: 1,
      minSymbols: 1,
      minUppercase: 1,
    }),
  resetPasswordController,
);

router.post(
  "/register",
  body("email")
    .trim()
    .isEmail()
    .normalizeEmail()
    .withMessage("Invalid email address.")
    .custom(async (val: string) => {
      const isExisting = await authRepository.findUserByEmail(
        val.toLowerCase(),
      );

      if (!!isExisting)
        throw new AppError(401, "Email already exists", "AuthenticationError");
    }),
  body("password")
    .trim()
    .notEmpty()
    .withMessage("Password is required")
    .isStrongPassword({
      minLength: 8,
      minLowercase: 1,
      minNumbers: 1,
      minSymbols: 1,
      minUppercase: 1,
    }),
  registerController,
);
router.post(
  "/verify-otp",
  query("userId").trim().notEmpty().isUUID().withMessage("UserId is required."),
  query("purpose").trim().isIn(["registration"]),
  body("otp")
    .trim()
    .notEmpty()
    .isLength({ min: 6, max: 6 })
    .withMessage("OTP must be 6 digits"),
  verifyOTPController,
);
router.post(
  "/login",
  body("email")
    .trim()
    .toLowerCase()
    .isEmail()
    .normalizeEmail()
    .withMessage("Invalid email address.")
    .custom(async (val: string) => {
      const isExisting = await authRepository.findUserByEmail(val);

      if (!isExisting)
        throw new AppError(401, "Invalid credentials", "AuthenticationError");
    }),
  body("password")
    .trim()
    .notEmpty()
    .withMessage("Password is required")
    .isStrongPassword({
      minLength: 8,
      minLowercase: 1,
      minNumbers: 1,
      minSymbols: 1,
      minUppercase: 1,
    }),
  loginController,
);
router.post(
  "/logout",
  cookie(config.security.refreshTokenName)
    .notEmpty()
    .withMessage("Refresh token is required."),
  cookie(config.security.accessTokenName)
    .notEmpty()
    .withMessage("Access token is required."),
  logOutController,
);

export default router;
