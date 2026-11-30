import { Router } from "express";
import { cookie } from "express-validator";

import { refreshController } from "./refresh.controllers.js";

const router = Router();

router.get(
  "/",
  cookie("refreshToken")
    .notEmpty()
    .withMessage("Refresh Token is missing.")
    .isJWT()
    .withMessage("Invalid JWT signature."),
  refreshController,
);

export default router;
