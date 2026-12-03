import { and, eq } from "drizzle-orm";

import db from "../../../db/data/index.js";
import {
  refreshTokens,
  type RefreshTokensUpdate,
  type RefreshTokensInsert,
} from "../../../db/schema/refresh-token.js";
import { sessions } from "@/db/schema/sessions.js";
import { AppError } from "@/utils/app.error.js";

export const refreshTokenRepository = {
  async createRefreshToken(input: RefreshTokensInsert) {
    const session = await db.transaction(async (tx) => {
      const [parentSessionId] = await tx
        .insert(sessions)
        .values({ id: input.sessionId })
        .returning({ id: sessions.id });
      if (!parentSessionId) return null;

      // create the refresh token for the session
      const [token] = await tx
        .insert(refreshTokens)
        .values({ ...input, sessionId: parentSessionId.id })
        .returning({
          id: refreshTokens.id,
          sessionId: refreshTokens.sessionId,
          expiresAt: refreshTokens.expiresAt,
          isRevoked: refreshTokens.isRevoked,
        });

      return token;
    });

    return session;
  },

  async getRefreshTokenByHash(tokenHash: string) {
    const token = await db.query.refreshTokens.findFirst({
      where: {
        tokenHash: tokenHash,
      },
      columns: {
        id: true,
        isRevoked: true,
        tokenHash: true,
        expiresAt: true,
        sessionId: true,
        replacedByTokenId: true,
      },
      with: {
        users: {
          columns: {
            id: true,
            email: true,
            isVerified: true,
          },
        },
      },
    });

    return token;
  },

  async updateRefreshToken(
    newTokenRecord: RefreshTokensInsert,
    oldTokenHash: string,
    sessionId: string,
  ) {
    const refreshedToken = await db.transaction(async (tx) => {
      // insert the new token
      const [newToken] = await tx
        .insert(refreshTokens)
        .values(newTokenRecord)
        .returning({ id: refreshTokens.id });
      if (!newToken) {
        throw new AppError(500, "Failed to update token", "ServerError");
      }

      // revoke the old
      const [revokedToken] = await tx
        .update(refreshTokens)
        .set({
          isRevoked: true,
          replacedByTokenId: newToken.id,
          revokedAt: new Date(),
        })
        .where(
          and(
            eq(refreshTokens.tokenHash, oldTokenHash),
            eq(refreshTokens.sessionId, sessionId),
            eq(refreshTokens.isRevoked, false),
          ),
        )
        .returning();

      return revokedToken;
    });

    return refreshedToken;
  },

  async revokeRefreshTokenByHash(userId: string, tokenHash: string) {
    const [token] = await db
      .update(refreshTokens)
      .set({ isRevoked: true })
      .where(
        and(
          eq(refreshTokens.userId, userId),
          eq(refreshTokens.tokenHash, tokenHash),
        ),
      )
      .returning({ id: refreshTokens.id, userId: refreshTokens.userId });

    return token;
  },

  async revokeSession(sessionId: string) {
    const revokedRefreshTokens = await db
      .update(refreshTokens)
      .set({ isRevoked: true })
      .where(eq(refreshTokens.sessionId, sessionId))
      .returning();

    return revokedRefreshTokens;
  },
};
