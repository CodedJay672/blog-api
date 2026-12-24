import type { Request, Response, NextFunction } from "express";
import { validationResult } from "express-validator";
import type { JwtPayload } from "jsonwebtoken";

import { AppError } from "@/utils/app.error.js";
import { verifyAccessToken } from "@/utils/jwt.js";
import { config } from "@/config/index.js";
import { SessionPayload } from "@/@types/express/index.js";
import { authRepository } from "../auth/auth.repositories.js";

export const authMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  // get validation result
  const validation = validationResult(req);
  if (!validation.isEmpty()) {
    return res.status(400).send({ error: validation.array() });
  }

  const authorization = req.get("Authorization");
  const bearerToken = authorization?.match(/^Bearer\s+(\S+)$/i)?.[1];
  const token =
    bearerToken || req.cookies?.[config.security.accessTokenName];
  if (!token) {
    throw new AppError(401, "Access token is required.", "AuthorizationError");
  }

  // verify the accessToken to get request payload {userid: string, email: string}
  const userPayload = verifyAccessToken(token) as JwtPayload & SessionPayload;
  if (!userPayload) {
    throw new AppError(401, "Token verification failed.", "AuthorizationError");
  }

  // get persisted user information
  const userExists = await authRepository.findUserById(userPayload.id);
  if (!userExists) {
    throw new AppError(404, "User is not registered", "NotFound");
  }

  // append the payload to the request
  req.user = userExists;
  next();
};
