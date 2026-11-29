import type { Request, Response, NextFunction } from "express";

import { config } from "../../config/index.js";
import { AppError } from "../../utils/app.error.js";

export const errorHander = (
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
) => {
  // handle operational app errors
  if (err instanceof AppError) {
    const { statusCode, status, message, details } = err;
    return res.status(statusCode).json({
      status,
      message,
      ...(details && { details }),
      ...(config.isProduction && { stack: err.stack }),
    });
  }

  // handle unknown errors
  const message = err instanceof Error ? err.message : "Internal Server Error";
  res.status(500).json({
    message,
    status: "ServerError",
    ...(!config.isProduction && {
      stack: err instanceof Error ? err.stack : undefined,
    }),
  });
};
