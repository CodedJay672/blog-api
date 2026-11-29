import { Router } from "express";
import { query } from "express-validator";

import { requestOTPController } from "./otp.controllers.js";

const router = Router();

router.get(
  "/request-otp",
  query("userId").trim().notEmpty().isUUID().withMessage("UserId is required."),
  query("purpose").trim().isIn(["registration"]),
  requestOTPController,
);

export default router;
