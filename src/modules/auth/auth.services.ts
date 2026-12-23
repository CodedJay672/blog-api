import { randomInt, randomUUID } from "node:crypto";

import type { UserInsert } from "../../db/schema/users.js";
import { AppError } from "../../utils/app.error.js";
import { checkPassword, hashPassword } from "../../utils/password-actions.js";
import { authRepository } from "./auth.repositories.js";
import { otpRepository } from "./otp/otp.repositories.js";
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from "../../utils/jwt.js";
import type { SessionPayload } from "../../@types/express/index.js";
import { refreshTokenRepository } from "./refresh-token/refresh.repositories.js";
import { getTokenTTL, hashToken } from "@/utils/hash-refresh-token.js";
import { transporter } from "@/config/email.js";
import nodemailer from "nodemailer";

export const registerService = async (input: UserInsert) => {
  // hash the password
  const hashedPassword = await hashPassword(input.password);

  // insert the password hash into the DB
  const user = await authRepository.createUser({
    ...input,
    password: hashedPassword,
  });

  // generate otp for email verification
  const otp = randomInt(100000, 1000000).toString();
  const hashedOTP = await hashPassword(otp);
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

  // send otp via email
  const info = await transporter.sendMail({
    from: "Blog Api <info@onlygadgets.ng>",
    to: user.email,
    subject: "OTP",
    html: `<p>Your OTP is <b>${otp}</b>. This code expires in 10 minutess.</p>`,
  });

  if (info) {
    console.log("Message %s delivered successfully", info.messageId);
    console.log("Preview URL: ", nodemailer.getTestMessageUrl(info));
  }

  // save the otphash to the db
  const persistedOTP = await otpRepository.createOTP({
    codeHash: hashedOTP,
    email: user.email,
    expiresAt,
    isConsumed: false,
    purpose: "registration",
  });

  return {
    ...user,
    otpCreated: !!persistedOTP,
  };
};

export const loginService = async (input: UserInsert) => {
  // validate the user
  const user = await authRepository.findUserByEmail(input.email);
  if (!user) throw new AppError(404, "User not found.", "NotFound");

  // validate the password
  const isValid = await checkPassword({
    plainText: input.password,
    hash: user.password,
  });
  if (!isValid)
    throw new AppError(401, "Invalid credentials", "AuthorizationError");

  // user session payload
  const userPayload: SessionPayload = {
    id: user.id,
    email: user.email,
    isVerified: user.isVerified,
  };

  // create refresh and access tokens for successful user/password validation
  const refreshToken = signRefreshToken(userPayload);
  const hashedRefreshToken = hashToken(refreshToken);
  const accessToken = signAccessToken(userPayload);
  const sessionId = randomUUID();

  // persist the refresh token
  const result = await refreshTokenRepository.createRefreshToken({
    userId: user.id,
    isRevoked: false,
    tokenHash: hashedRefreshToken,
    sessionId,
    expiresAt: getTokenTTL(),
  });
  if (!result) throw new AppError(500, "Internal Server Error", "ServerError");

  return {
    ...user,
    refreshToken,
    accessToken,
  };
};

export const logOutService = async (refreshToken: string) => {
  // hash the token requested
  const hashedToken = hashToken(refreshToken);

  // validate the refresh token
  const persistedRefreshToken =
    await refreshTokenRepository.getRefreshTokenByHash(hashedToken);

  // confirm refresh token exists
  if (!persistedRefreshToken)
    throw new AppError(403, "Invalid refresh token", "AuthenticationError");

  // check if token is revoked
  if (persistedRefreshToken.isRevoked)
    throw new AppError(403, "Invalid refresh token.", "Forbidden");

  // check if token is expired
  if (persistedRefreshToken.expiresAt.getTime() <= Date.now())
    throw new AppError(403, "Session expired", "Forbidden");

  // verify the access and refresh tokens to decode session Id
  const tokenPayload = verifyRefreshToken(refreshToken) as {
    id: string;
    email: string;
  };
  if (tokenPayload.id !== persistedRefreshToken.users?.id)
    throw new AppError(403, "Session expired", "Forbidden");

  // delete refresh token
  const isLoggedOut = await refreshTokenRepository.revokeRefreshTokenByHash(
    tokenPayload.id,
    persistedRefreshToken.tokenHash,
  );

  return {
    isLoggedOut: !!isLoggedOut,
  };
};
