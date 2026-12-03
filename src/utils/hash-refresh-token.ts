import { createHash } from "node:crypto";
import ms from "ms";

import { config } from "@/config/index.js";
import { AppError } from "./app.error.js";

export function hashToken(refreshToken: string): string {
  return createHash("sha256").update(refreshToken).digest("hex");
}

export function getTokenTTL(): Date {
  const exp = ms(config.security.refreshTokenTtl);

  if (typeof exp !== "number" || exp <= 0)
    throw new AppError(500, "Internal Server Error", "ServerError");

  return new Date(Date.now() + exp);
}
