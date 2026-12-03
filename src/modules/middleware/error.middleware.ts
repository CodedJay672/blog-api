import type { Request, Response, NextFunction } from "express";
import { MulterError } from "multer";
import jwt from "jsonwebtoken";

import { config } from "../../config/index.js";
import { AppError } from "../../utils/app.error.js";
import { DatabaseError } from "pg";

type ErrorType = {
  status: string;
  message: string;
  details?: string | Error;
  stack?: string;
};

export const errorHander = (
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): Response<ErrorType> => {
  // handle multer errors (file-uploads)
  if (err instanceof MulterError) {
    return res.status(500).json({
      status: err.code,
      message: `${err.name}: ${err.message}`,
      ...(err.field && { details: err.field }),
      ...(!config.isProduction && { stack: err.stack }),
    });
  }

  // handle database errors
  if (err instanceof DatabaseError) {
    return res.status(500).json({
      status: err.code,
      message: `${err.name}: ${err.message}`,
      details: err.detail,
      ...(!config.isProduction && { stack: err.stack }),
    });
  }

  // handle jwt errors
  if (err instanceof jwt.JsonWebTokenError) {
    return res.status(401).json({
      status: "AuthorizationError",
      message: err.message,
      details: err.inner,
      ...(!config.isProduction && { stack: err.stack }),
    });
  }

  if (err instanceof jwt.TokenExpiredError) {
    return res.status(403).json({
      status: err.name,
      message: err.message,
      details: err.inner,
      ...(!config.isProduction && { stack: err.stack }),
    });
  }

  // handle operational app errors
  if (err instanceof AppError) {
    const { statusCode, status, message, details } = err;
    return res.status(statusCode).json({
      status,
      message,
      ...(details && { details }),
      ...(!config.isProduction && { stack: err.stack }),
    });
  }

  // handle unknown errors
  const message = err instanceof Error ? err.message : "Internal Server Error";
  return res.status(500).json({
    message,
    status: "ServerError",
    ...(!config.isProduction && {
      stack: err instanceof Error ? err.stack : undefined,
    }),
  });
};
