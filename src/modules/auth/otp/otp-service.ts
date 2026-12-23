import { randomInt } from "node:crypto";

import type { OTPInsert } from "@/db/schema/otp.js";
import { AppError } from "../../../utils/app.error.js";
import {
  checkPassword,
  hashPassword,
} from "../../../utils/password-actions.js";
import { otpRepository } from "./otp.repositories.js";
import { UserSelect } from "@/db/schema/users.js";
import { encryptEmailPayload } from "@/utils/email-payload.js";

async function getOTPByEmailAndPurpose(
  email: string,
  purpose: OTPInsert["purpose"],
) {
  const otp = await otpRepository.getOTPByEmail(email, purpose);
  if (!otp)
    throw new AppError(401, "Invalid or Expired OTP", "ValidationError");

  return otp;
}

export const verifyOTPService = async (
  plainOTP: string,
  user: Omit<UserSelect, "password" | "createdAt" | "updatedAt">,
  purpose: OTPInsert["purpose"],
) => {
  // get persisted otp
  const persistedOTP = await getOTPByEmailAndPurpose(user.email, purpose);
  if (user.email !== persistedOTP.email)
    throw new AppError(401, "Invalid user email", "AuthorizationError");

  // verify the OTP
  const verifyOTP = await checkPassword({
    plainText: plainOTP,
    hash: persistedOTP.codeHash,
  });
  if (!verifyOTP)
    throw new AppError(401, "Invalid or Expired token", "ValidationError");

  // validate otp expiry
  if (
    persistedOTP.isConsumed ||
    !persistedOTP.expiredAt ||
    persistedOTP.expiredAt.getTime() <= Date.now()
  )
    throw new AppError(401, "OTP expired", "AuthenticationError");

  const result = await otpRepository.updateOTP(persistedOTP.id);
  if (!result)
    throw new AppError(500, "OTP verification failed", "ServerError");

  return {
    user: {
      id: user.id,
      email: user.email,
    },
    isVerified: result?.isVerified,
  };
};

export const requestOTPService = async (
  email: string,
  purpose: OTPInsert["purpose"],
) => {
  const persistedOTP = await getOTPByEmailAndPurpose(email, purpose);

  // check expiry and isConsumed
  if (
    persistedOTP.isConsumed ||
    persistedOTP.expiredAt?.getTime() > Date.now() + 60 * 1000
  )
    throw new AppError(409, "Cannot request a new OTP code.", "Conflict");

  if (!purpose) {
    throw new AppError(400, "OTP purpose is required.", "ValidationError");
  }

  // generate and hash new otp
  const newOTP = randomInt(100000, 1000000).toString();
  const newHashedOTP = await hashPassword(newOTP);
  const encryptedEmailPayload = encryptEmailPayload({
    to: email,
    otp: newOTP,
    purpose,
  });

  const updatedOTP = await otpRepository.updateOTPHashWithEmail({
    tokenId: persistedOTP.id,
    expectedHash: persistedOTP.codeHash,
    newHash: newHashedOTP,
    encryptedEmailPayload,
  });
  if (!updatedOTP)
    throw new AppError(409, "Cannot request a new OTP code.", "Conflict");

  return {
    otpCreated: true,
    emailQueued: true,
  };
};
