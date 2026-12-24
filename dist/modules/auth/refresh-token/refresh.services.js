var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
import { AppError } from "../../../utils/app.error.js";
import { refreshTokenRepository } from "./refresh.repositories.js";
import { hashToken } from "../../../utils/hash-refresh-token.js";
import { signAccessToken, signRefreshToken } from "../../../utils/jwt.js";
import { clearCookie } from "../../../utils/cookie.js";
export const refreshAccessTokenService = (token, res) => __awaiter(void 0, void 0, void 0, function* () {
    //verify token
    const tokenHash = hashToken(token);
    const persistedToken = yield refreshTokenRepository.getRefreshTokenByHash(tokenHash);
    if (!persistedToken) {
        throw new AppError(404, "Token not found.", "AuthenticationError");
    }
    if (!persistedToken.users) {
        throw new AppError(404, "Could not get user information.", "AuthenticationError");
    }
    if (persistedToken.isRevoked) {
        // revoke the whole session
        yield refreshTokenRepository.revokeSession(persistedToken.sessionId);
        // clear the auth cookies
        clearCookie(res);
        throw new AppError(409, "Suspected fraudulent request. Sessions revoked.", "AuthorizationError");
    }
    if (persistedToken.expiresAt.getTime() <= Date.now()) {
        // revoke the token
        yield refreshTokenRepository.revokeRefreshTokenByHash(persistedToken.users.id, persistedToken.tokenHash);
        throw new AppError(401, "Session expired please login", "AuthenticationError");
    }
    const newToken = signRefreshToken(persistedToken.users);
    const newTokenHash = hashToken(newToken);
    const newAccessToken = signAccessToken(persistedToken.users);
    const newData = {
        userId: persistedToken.users.id,
        expiresAt: persistedToken.expiresAt,
        sessionId: persistedToken.sessionId,
        tokenHash: newTokenHash,
    };
    // get user info
    const result = yield refreshTokenRepository.updateRefreshToken(newData, persistedToken.tokenHash, persistedToken.sessionId);
    if (!result) {
        throw new AppError(500, "Failed to refresh the session.", "ServerError");
    }
    return {
        user: persistedToken.users,
        newToken,
        newAccessToken,
    };
});
