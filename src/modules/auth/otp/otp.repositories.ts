import { and, eq, isNull, lte, or } from "drizzle-orm";

import db from "../../../db/data/index.js";
import { otp, OTPInsert } from "../../../db/schema/otp.js";
import { users } from "@/db/schema/users.js";
import { emailOutbox } from "@/db/schema/email-outbox.js";

export const otpRepository = {
  async getOTPByEmail(email: string, purpose: OTPInsert["purpose"]) {
    const [existingOTP] = await db
      .select({
        id: otp.id,
        codeHash: otp.codeHash,
        isConsumed: otp.isConsumed,
        expiredAt: otp.expiresAt,
        purpose: otp.purpose,
        email: otp.email,
      })
      .from(otp)
      .where(
        and(eq(otp.email, email), eq(otp.purpose, purpose || "registration")),
      );

    return existingOTP;
  },

  async updateOTP(tokenId: string) {
    const isVerified = await db.transaction(async (tx) => {
      // update the otp.isConsumed to true
      const [updatedOTP] = await tx
        .update(otp)
        .set({ isConsumed: true })
        .where(eq(otp.id, tokenId))
        .returning({
          id: otp.id,
          isConsumed: otp.isConsumed,
          email: otp.email,
        });
      if (!updatedOTP) return null;

      const [user] = await tx
        .update(users)
        .set({ isVerified: true })
        .where(eq(users.email, updatedOTP.email))
        .returning({ id: users.id, isVerified: users.isVerified });

      return user;
    });

    return isVerified;
  },

  async updateOTPHashWithEmail(input: {
    tokenId: string;
    expectedHash: string;
    newHash: string;
    encryptedEmailPayload: string;
  }) {
    return db.transaction(async (tx) => {
      const [updatedOTP] = await tx
        .update(otp)
        .set({
          codeHash: input.newHash,
          expiresAt: new Date(Date.now() + 10 * 60 * 1000),
        })
        .where(
          and(
            eq(otp.id, input.tokenId),
            eq(otp.codeHash, input.expectedHash),
            or(eq(otp.isConsumed, false), isNull(otp.isConsumed)),
            lte(otp.expiresAt, new Date(Date.now() + 60 * 1000)),
          ),
        )
        .returning({ id: otp.id });

      if (!updatedOTP) return null;

      await tx
        .insert(emailOutbox)
        .values({ encryptedPayload: input.encryptedEmailPayload });

      return updatedOTP;
    });
  },

  async deleteOTP(tokenId: string) {
    const [deletedOTP] = await db
      .delete(otp)
      .where(eq(otp.id, tokenId))
      .returning({ id: otp.id });

    return deletedOTP;
  },
};
