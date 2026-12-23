import { eq } from "drizzle-orm";

import db from "../../db/data/index.js";
import { users, UserUpdate, type UserInsert } from "../../db/schema/users.js";
import { emailOutbox } from "@/db/schema/email-outbox.js";
import { otp, type OTPInsert } from "@/db/schema/otp.js";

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

  async deleteUserAccount(id: string) {
    const [deletedUser] = await db
      .delete(users)
      .where(eq(users.id, id))
      .returning();

    return deletedUser;
  },
};
