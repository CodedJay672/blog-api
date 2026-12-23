import { Router } from "express";
import { param, query } from "express-validator";

import { authMiddleware } from "../middleware/auth.middleware.js";
import { profileMiddleware } from "../middleware/profile.middleware.js";
import {
  getNotificationsController,
  markNotificationReadController,
} from "./notifications.controller.js";

const router = Router();

router.get(
  "/",
  query("limit")
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage("Limit must be between 1 and 100.")
    .toInt(),
  query("offset")
    .optional()
    .isInt({ min: 0, max: 1_000_000 })
    .withMessage("Offset must be a non-negative integer.")
    .toInt(),
  authMiddleware,
  profileMiddleware,
  getNotificationsController,
);

router.patch(
  "/:notificationId/read",
  param("notificationId")
    .trim()
    .notEmpty()
    .isUUID()
    .withMessage("Invalid notification ID."),
  authMiddleware,
  profileMiddleware,
  markNotificationReadController,
);

export default router;
