import type { Request, Response, NextFunction } from "express";
import { matchedData, validationResult } from "express-validator";
import type { JwtPayload } from "jsonwebtoken";

import { AppError } from "@/utils/app.error.js";
import { verifyAccessToken } from "@/utils/jwt.js";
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

  const data = matchedData<{ authorization: string }>(req, {
    locations: ["headers"],
  });

  const [scheme, token] = data.authorization.split(" ");
  if (scheme !== "Bearer" || !token) {
    throw new AppError(401, "Missing bearer token", "AuthorizationError");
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
