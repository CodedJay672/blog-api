import { eq } from "drizzle-orm";

import db from "../../../db/data/index.js";
import {
  refreshTokens,
  type RefreshTokensInsert,
} from "../../../db/schema/refresh-token.js";

export const refreshTokenRepository = {
  async createRefreshToken(input: RefreshTokensInsert) {
    const [newToken] = await db.insert(refreshTokens).values(input).returning();
    return newToken;
  },

  async getRefreshTokenByHash(tokenHash: string) {
    const [token] = await db
      .select({
        id: refreshTokens.id,
        isRevoked: refreshTokens.isRevoked,
        email: refreshTokens.userId,
        tokenHash: refreshTokens.tokenHash,
        expiresAt: refreshTokens.expiresAt,
        userId: refreshTokens.userId,
      })
      .from(refreshTokens)
      .where(eq(refreshTokens.tokenHash, tokenHash));

    return token;
  },

  async deleteRefreshTokenByUserId(userId: string) {
    const [token] = await db
      .delete(refreshTokens)
      .where(eq(refreshTokens.userId, userId))
      .returning({ id: refreshTokens.id, userId: refreshTokens.userId });

    return token;
  },
};
