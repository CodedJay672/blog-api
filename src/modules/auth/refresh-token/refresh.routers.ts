import { Router } from "express";
import { cookie } from "express-validator";

import { refreshController } from "./refresh.controllers.js";
import { config } from "@/config/index.js";

const router = Router();

router.get(
  "/",
  cookie(config.security.refreshTokenName)
    .notEmpty()
    .withMessage("Refresh Token is missing.")
    .isJWT()
    .withMessage("Invalid JWT signature."),
  refreshController,
);

export default router;
