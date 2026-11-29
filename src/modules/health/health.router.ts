import { Router } from "express";

// controllers
import {
  dbCheckController,
  healthCheckController,
} from "./health.controller.js";

const healthRouter = Router();

healthRouter.get("/", healthCheckController);

healthRouter.get("/ready", dbCheckController);

export default healthRouter;
