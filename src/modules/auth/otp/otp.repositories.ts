import { and, eq } from "drizzle-orm";

import db from "../../../db/data/index.js";
import { otp, OTPInsert } from "../../../db/schema/otp.js";
import { users } from "@/db/schema/users.js";

export const otpRepository = {
  async createOTP(input: OTPInsert) {
    const [newOTP] = await db.insert(otp).values(input).returning();

    return newOTP;
  },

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

  async updateOTPHash(tokenId: string, newHash: string) {
    const [updatedOTP] = await db
      .update(otp)
      .set({
        codeHash: newHash,
        expiresAt: new Date(Date.now() + 10 * 60 * 1000),
      })
      .where(eq(otp.id, tokenId))
      .returning({ id: otp.id, codeHash: otp.codeHash });

    return updatedOTP;
  },

  async deleteOTP(tokenId: string) {
    const [deletedOTP] = await db
      .delete(otp)
      .where(eq(otp.id, tokenId))
      .returning({ id: otp.id });

    return deletedOTP;
  },
};
