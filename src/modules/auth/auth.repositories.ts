import { and, eq, gt, isNull, or } from "drizzle-orm";

import db from "../../db/data/index.js";
import { users, UserUpdate, type UserInsert } from "../../db/schema/users.js";
import { emailOutbox } from "@/db/schema/email-outbox.js";
import { otp, type OTPInsert } from "@/db/schema/otp.js";
import { passwordResetTokens } from "@/db/schema/password-reset-tokens.js";
import { refreshTokens } from "@/db/schema/refresh-token.js";
import { AppError } from "@/utils/app.error.js";

export const authRepository = {
  async createUserWithRegistrationOTP(
    userInput: UserInsert,
    otpInput: OTPInsert,
    encryptedEmailPayload: string,
  ) {
    return db.transaction(async (tx) => {
      const [user] = await tx
        .insert(users)
        .values(userInput)
        .returning({ id: users.id, email: users.email });
      const [persistedOTP] = await tx
        .insert(otp)
        .values(otpInput)
        .returning({ id: otp.id });

      await tx
        .insert(emailOutbox)
        .values({ encryptedPayload: encryptedEmailPayload });

      return { user, persistedOTP };
    });
  },

  async findUserById(id: string) {
    const [user] = await db
      .select({
        id: users.id,
        email: users.email,
        isVerified: users.isVerified,
      })
      .from(users)
      .where(eq(users.id, id));

    return user;
  },

  async findUserByEmail(email: string) {
    const [user] = await db.select().from(users).where(eq(users.email, email));

    return user;
  },

  async updateUserInfo(input: UserUpdate) {
    const [user] = await db
      .update(users)
      .set(input)
      .returning({ id: users.id, email: users.email });

    return user;
  },

  async createPasswordResetTokenWithEmail(input: {
    tokenId: string;
    userId: string;
    tokenHash: string;
    expiresAt: Date;
    encryptedEmailPayload: string;
  }) {
    return db.transaction(async (tx) => {
      const [token] = await tx
        .insert(passwordResetTokens)
        .values({
          id: input.tokenId,
          userId: input.userId,
          tokenHash: input.tokenHash,
          expiresAt: input.expiresAt,
        })
        .returning({ id: passwordResetTokens.id });
      if (!token) return null;

      await tx
        .insert(emailOutbox)
        .values({ encryptedPayload: input.encryptedEmailPayload });

      return token;
    });
  },

  async isPasswordResetTokenActive(tokenId: string, tokenHash: string) {
    const [token] = await db
      .select({ id: passwordResetTokens.id })
      .from(passwordResetTokens)
      .where(
        and(
          eq(passwordResetTokens.id, tokenId),
          eq(passwordResetTokens.tokenHash, tokenHash),
          isNull(passwordResetTokens.usedAt),
          gt(passwordResetTokens.expiresAt, new Date()),
        ),
      )
      .limit(1);

    return !!token;
  },

  async hasActivePasswordResetToken(tokenHash: string) {
    const [token] = await db
      .select({ id: passwordResetTokens.id })
      .from(passwordResetTokens)
      .where(
        and(
          eq(passwordResetTokens.tokenHash, tokenHash),
          isNull(passwordResetTokens.usedAt),
          gt(passwordResetTokens.expiresAt, new Date()),
        ),
      )
      .limit(1);

    return !!token;
  },

  async completePasswordReset(tokenHash: string, hashedPassword: string) {
    return db.transaction(async (tx) => {
      const now = new Date();
      const [token] = await tx
        .update(passwordResetTokens)
        .set({ usedAt: now })
        .where(
          and(
            eq(passwordResetTokens.tokenHash, tokenHash),
            isNull(passwordResetTokens.usedAt),
            gt(passwordResetTokens.expiresAt, now),
          ),
        )
        .returning({ userId: passwordResetTokens.userId });

      if (!token) return false;

      const [user] = await tx
        .update(users)
        .set({ password: hashedPassword })
        .where(eq(users.id, token.userId))
        .returning({ id: users.id });
      if (!user) {
        throw new AppError(
          500,
          "Password reset token references a missing user.",
          "ServerError",
        );
      }

      await tx
        .update(refreshTokens)
        .set({ isRevoked: true, revokedAt: now })
        .where(
          and(
            eq(refreshTokens.userId, token.userId),
            or(
              eq(refreshTokens.isRevoked, false),
              isNull(refreshTokens.isRevoked),
            ),
          ),
        );

      return true;
    });
  },

  async deleteUserAccount(id: string) {
    const [deletedUser] = await db
      .delete(users)
      .where(eq(users.id, id))
      .returning();

    return deletedUser;
  },
};
