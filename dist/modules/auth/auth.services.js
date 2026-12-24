var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
import { randomInt, randomUUID } from "node:crypto";
import { AppError } from "../../utils/app.error.js";
import { checkPassword, hashPassword } from "../../utils/password-actions.js";
import { authRepository } from "./auth.repositories.js";
import { signAccessToken, signRefreshToken, verifyRefreshToken, } from "../../utils/jwt.js";
import { refreshTokenRepository } from "./refresh-token/refresh.repositories.js";
import { getTokenTTL, hashToken } from "../../utils/hash-refresh-token.js";
import { encryptEmailPayload, encryptPasswordResetEmailPayload, } from "../../utils/email-payload.js";
import { buildPasswordResetLink, createPasswordResetToken, hashPasswordResetToken, } from "../../utils/password-reset-token.js";
import { config } from "../../config/index.js";
export const registerService = (input) => __awaiter(void 0, void 0, void 0, function* () {
    // hash the password
    const hashedPassword = yield hashPassword(input.password);
    // generate otp for email verification
    const otp = randomInt(100000, 1000000).toString();
    const hashedOTP = yield hashPassword(otp);
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
    const encryptedEmailPayload = encryptEmailPayload({
        to: input.email,
        otp,
        purpose: "registration",
    });
    const { user, persistedOTP } = yield authRepository.createUserWithRegistrationOTP(Object.assign(Object.assign({}, input), { password: hashedPassword }), {
        codeHash: hashedOTP,
        email: input.email,
        expiresAt,
        isConsumed: false,
        purpose: "registration",
    }, encryptedEmailPayload);
    return Object.assign(Object.assign({}, user), { otpCreated: !!persistedOTP, emailQueued: true });
});
export const requestPasswordResetService = (email) => __awaiter(void 0, void 0, void 0, function* () {
    if (!config.passwordResetUrl) {
        throw new AppError(500, "Password reset is not configured.", "ServerError");
    }
    buildPasswordResetLink(config.passwordResetUrl, "");
    const user = yield authRepository.findUserByEmail(email);
    if (!user)
        return;
    const { token, tokenHash } = createPasswordResetToken();
    const tokenId = randomUUID();
    const encryptedEmailPayload = encryptPasswordResetEmailPayload({
        to: user.email,
        resetToken: token,
        resetTokenId: tokenId,
    });
    const persistedToken = yield authRepository.createPasswordResetTokenWithEmail({
        tokenId,
        userId: user.id,
        tokenHash,
        expiresAt: new Date(Date.now() + 60 * 60 * 1000),
        encryptedEmailPayload,
    });
    if (!persistedToken)
        throw new AppError(500, "Failed to create reset token.", "ServerError");
    return persistedToken;
});
export const resetPasswordService = (input) => __awaiter(void 0, void 0, void 0, function* () {
    const tokenHash = hashPasswordResetToken(input.token);
    const hasActiveToken = yield authRepository.hasActivePasswordResetToken(tokenHash);
    if (!hasActiveToken)
        throw new AppError(400, "Invalid or expired password reset link.", "ValidationError");
    const hashedPassword = yield hashPassword(input.password);
    const isReset = yield authRepository.completePasswordReset(tokenHash, hashedPassword);
    if (!isReset)
        throw new AppError(400, "Invalid or expired password reset link.", "ValidationError");
    return { message: "Password has been reset successfully." };
});
export const loginService = (input) => __awaiter(void 0, void 0, void 0, function* () {
    // validate the user
    const user = yield authRepository.findUserByEmail(input.email);
    if (!user)
        throw new AppError(404, "User not found.", "NotFound");
    // validate the password
    const isValid = yield checkPassword({
        plainText: input.password,
        hash: user.password,
    });
    if (!isValid)
        throw new AppError(401, "Invalid credentials", "AuthorizationError");
    // user session payload
    const userPayload = {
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
    const result = yield refreshTokenRepository.createRefreshToken({
        userId: user.id,
        isRevoked: false,
        tokenHash: hashedRefreshToken,
        sessionId,
        expiresAt: getTokenTTL(),
    });
    if (!result)
        throw new AppError(500, "Internal Server Error", "ServerError");
    return Object.assign(Object.assign({}, user), { refreshToken,
        accessToken });
});
export const logOutService = (refreshToken) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    // hash the token requested
    const hashedToken = hashToken(refreshToken);
    // validate the refresh token
    const persistedRefreshToken = yield refreshTokenRepository.getRefreshTokenByHash(hashedToken);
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
    const tokenPayload = verifyRefreshToken(refreshToken);
    if (tokenPayload.id !== ((_a = persistedRefreshToken.users) === null || _a === void 0 ? void 0 : _a.id))
        throw new AppError(403, "Session expired", "Forbidden");
    // delete refresh token
    const isLoggedOut = yield refreshTokenRepository.revokeRefreshTokenByHash(tokenPayload.id, persistedRefreshToken.tokenHash);
    return {
        isLoggedOut: !!isLoggedOut,
    };
});
