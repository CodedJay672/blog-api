import type { Response } from "express";

import { AppError } from "@/utils/app.error.js";
import { refreshTokenRepository } from "./refresh.repositories.js";
import { hashToken } from "@/utils/hash-refresh-token.js";
import { signAccessToken, signRefreshToken } from "@/utils/jwt.js";
import type { RefreshTokensInsert } from "@/db/schema/refresh-token.js";
import { clearCookie } from "@/utils/cookie.js";

export const refreshAccessTokenService = async (
  token: string,
  res: Response,
) => {
  //verify token
  const tokenHash = hashToken(token);
  const persistedToken =
    await refreshTokenRepository.getRefreshTokenByHash(tokenHash);
  if (!persistedToken) {
    throw new AppError(404, "Token not found.", "AuthenticationError");
  }

  if (!persistedToken.users) {
    throw new AppError(
      404,
      "Could not get user information.",
      "AuthenticationError",
    );
  }

  if (persistedToken.isRevoked) {
    // revoke the whole session
    await refreshTokenRepository.revokeSession(persistedToken.sessionId);
    // clear the auth cookies
    clearCookie(res);

    throw new AppError(
      409,
      "Suspected fraudulent request. Sessions revoked.",
      "AuthorizationError",
    );
  }

  if (persistedToken.expiresAt.getTime() <= Date.now()) {
    // revoke the token
    await refreshTokenRepository.revokeRefreshTokenByHash(
      persistedToken.users.id,
      persistedToken.tokenHash,
    );
    throw new AppError(
      401,
      "Session expired please login",
      "AuthenticationError",
    );
  }

  const newToken = signRefreshToken(persistedToken.users);
  const newTokenHash = hashToken(newToken);
  const newAccessToken = signAccessToken(persistedToken.users);

  const newData = {
    userId: persistedToken.users.id,
    expiresAt: persistedToken.expiresAt,
    sessionId: persistedToken.sessionId,
    tokenHash: newTokenHash,
  } as RefreshTokensInsert;

  // get user info
  const result = await refreshTokenRepository.updateRefreshToken(
    newData,
    persistedToken.tokenHash,
    persistedToken.sessionId,
  );

  if (!result) {
    throw new AppError(500, "Failed to refresh the session.", "ServerError");
  }

  return {
    user: persistedToken.users,
    newToken,
    newAccessToken,
  };
};
