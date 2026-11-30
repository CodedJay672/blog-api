import type { Response } from "express";
import ms from "ms";

import { config } from "@/config/index.js";

const sharedCookieConfig = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: config.isProduction,
  path: "/",
} as const;

function setAccessToken(response: Response, token: string) {
  return response.cookie(config.security.accessTokenName, token, {
    ...sharedCookieConfig,
    maxAge: ms(config.security.accessTokenTtl),
  });
}

function setRefreshToken(response: Response, token: string) {
  return response.cookie(config.security.refreshTokenName, token, {
    ...sharedCookieConfig,
    maxAge: ms(config.security.refreshTokenTtl),
  });
}

function deleteAccessToken(response: Response) {
  return response.clearCookie(config.security.accessTokenName, {
    ...sharedCookieConfig,
    maxAge: 0,
  });
}

function deleteRefreshToken(response: Response) {
  return response.clearCookie(config.security.refreshTokenName, {
    ...sharedCookieConfig,
    maxAge: 0,
  });
}

export function setAuthCookie(
  response: Response,
  token: { accessToken: string; refreshToken: string },
) {
  setRefreshToken(response, token.refreshToken);
  setAccessToken(response, token.accessToken);
}

export function clearCookie(response: Response) {
  deleteAccessToken(response);
  deleteRefreshToken(response);
}
