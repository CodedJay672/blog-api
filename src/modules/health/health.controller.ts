import type { Request, Response, NextFunction } from "express";
import { getDb } from "../../db/client.js";
import { config } from "../../config/index.js";

export const healthCheckController = (_req: Request, res: Response) => {
  res.status(200).json({
    message: "Welcome to the Blog API",
  });
};

export const dbCheckController = async (
  _req: Request,
  res: Response,
  next: NextFunction,
) => {
  const db = getDb(config.databaseUrl);

  try {
    // ping the database to check if it's reachable
    await db.execute("SELECT 1");
    res.status(200).json({
      message: "Database is reachable",
    });
  } catch (error) {
    next(error);
  }
};
