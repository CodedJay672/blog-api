var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
import { and, eq } from "drizzle-orm";
import db from "../../../db/data/index.js";
import { refreshTokens, } from "../../../db/schema/refresh-token.js";
import { sessions } from "../../../db/schema/sessions.js";
import { AppError } from "../../../utils/app.error.js";
export const refreshTokenRepository = {
    createRefreshToken(input) {
        return __awaiter(this, void 0, void 0, function* () {
            const session = yield db.transaction((tx) => __awaiter(this, void 0, void 0, function* () {
                const [parentSessionId] = yield tx
                    .insert(sessions)
                    .values({ id: input.sessionId })
                    .returning({ id: sessions.id });
                if (!parentSessionId)
                    return null;
                // create the refresh token for the session
                const [token] = yield tx
                    .insert(refreshTokens)
                    .values(Object.assign(Object.assign({}, input), { sessionId: parentSessionId.id }))
                    .returning({
                    id: refreshTokens.id,
                    sessionId: refreshTokens.sessionId,
                    expiresAt: refreshTokens.expiresAt,
                    isRevoked: refreshTokens.isRevoked,
                });
                return token;
            }));
            return session;
        });
    },
    getRefreshTokenByHash(tokenHash) {
        return __awaiter(this, void 0, void 0, function* () {
            const token = yield db.query.refreshTokens.findFirst({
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
        });
    },
    updateRefreshToken(newTokenRecord, oldTokenHash, sessionId) {
        return __awaiter(this, void 0, void 0, function* () {
            const refreshedToken = yield db.transaction((tx) => __awaiter(this, void 0, void 0, function* () {
                // insert the new token
                const [newToken] = yield tx
                    .insert(refreshTokens)
                    .values(newTokenRecord)
                    .returning({ id: refreshTokens.id });
                if (!newToken) {
                    throw new AppError(500, "Failed to update token", "ServerError");
                }
                // revoke the old
                const [revokedToken] = yield tx
                    .update(refreshTokens)
                    .set({
                    isRevoked: true,
                    replacedByTokenId: newToken.id,
                    revokedAt: new Date(),
                })
                    .where(and(eq(refreshTokens.tokenHash, oldTokenHash), eq(refreshTokens.sessionId, sessionId), eq(refreshTokens.isRevoked, false)))
                    .returning();
                return revokedToken;
            }));
            return refreshedToken;
        });
    },
    revokeRefreshTokenByHash(userId, tokenHash) {
        return __awaiter(this, void 0, void 0, function* () {
            const [token] = yield db
                .update(refreshTokens)
                .set({ isRevoked: true })
                .where(and(eq(refreshTokens.userId, userId), eq(refreshTokens.tokenHash, tokenHash)))
                .returning({ id: refreshTokens.id, userId: refreshTokens.userId });
            return token;
        });
    },
    revokeSession(sessionId) {
        return __awaiter(this, void 0, void 0, function* () {
            const revokedRefreshTokens = yield db
                .update(refreshTokens)
                .set({ isRevoked: true })
                .where(eq(refreshTokens.sessionId, sessionId))
                .returning();
            return revokedRefreshTokens;
        });
    },
};
