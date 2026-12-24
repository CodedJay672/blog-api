var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
import { and, eq, gt, isNull, or } from "drizzle-orm";
import db from "../../db/data/index.js";
import { users } from "../../db/schema/users.js";
import { emailOutbox } from "../../db/schema/email-outbox.js";
import { otp } from "../../db/schema/otp.js";
import { passwordResetTokens } from "../../db/schema/password-reset-tokens.js";
import { refreshTokens } from "../../db/schema/refresh-token.js";
import { AppError } from "../../utils/app.error.js";
export const authRepository = {
    createUserWithRegistrationOTP(userInput, otpInput, encryptedEmailPayload) {
        return __awaiter(this, void 0, void 0, function* () {
            return db.transaction((tx) => __awaiter(this, void 0, void 0, function* () {
                const [user] = yield tx
                    .insert(users)
                    .values(userInput)
                    .returning({ id: users.id, email: users.email });
                const [persistedOTP] = yield tx
                    .insert(otp)
                    .values(otpInput)
                    .returning({ id: otp.id });
                yield tx
                    .insert(emailOutbox)
                    .values({ encryptedPayload: encryptedEmailPayload });
                return { user, persistedOTP };
            }));
        });
    },
    findUserById(id) {
        return __awaiter(this, void 0, void 0, function* () {
            const [user] = yield db
                .select({
                id: users.id,
                email: users.email,
                isVerified: users.isVerified,
            })
                .from(users)
                .where(eq(users.id, id));
            return user;
        });
    },
    findUserByEmail(email) {
        return __awaiter(this, void 0, void 0, function* () {
            const [user] = yield db.select().from(users).where(eq(users.email, email));
            return user;
        });
    },
    updateUserInfo(input) {
        return __awaiter(this, void 0, void 0, function* () {
            const [user] = yield db
                .update(users)
                .set(input)
                .returning({ id: users.id, email: users.email });
            return user;
        });
    },
    createPasswordResetTokenWithEmail(input) {
        return __awaiter(this, void 0, void 0, function* () {
            return db.transaction((tx) => __awaiter(this, void 0, void 0, function* () {
                const [token] = yield tx
                    .insert(passwordResetTokens)
                    .values({
                    id: input.tokenId,
                    userId: input.userId,
                    tokenHash: input.tokenHash,
                    expiresAt: input.expiresAt,
                })
                    .returning({ id: passwordResetTokens.id });
                if (!token)
                    return null;
                yield tx
                    .insert(emailOutbox)
                    .values({ encryptedPayload: input.encryptedEmailPayload });
                return token;
            }));
        });
    },
    isPasswordResetTokenActive(tokenId, tokenHash) {
        return __awaiter(this, void 0, void 0, function* () {
            const [token] = yield db
                .select({ id: passwordResetTokens.id })
                .from(passwordResetTokens)
                .where(and(eq(passwordResetTokens.id, tokenId), eq(passwordResetTokens.tokenHash, tokenHash), isNull(passwordResetTokens.usedAt), gt(passwordResetTokens.expiresAt, new Date())))
                .limit(1);
            return !!token;
        });
    },
    hasActivePasswordResetToken(tokenHash) {
        return __awaiter(this, void 0, void 0, function* () {
            const [token] = yield db
                .select({ id: passwordResetTokens.id })
                .from(passwordResetTokens)
                .where(and(eq(passwordResetTokens.tokenHash, tokenHash), isNull(passwordResetTokens.usedAt), gt(passwordResetTokens.expiresAt, new Date())))
                .limit(1);
            return !!token;
        });
    },
    completePasswordReset(tokenHash, hashedPassword) {
        return __awaiter(this, void 0, void 0, function* () {
            return db.transaction((tx) => __awaiter(this, void 0, void 0, function* () {
                const now = new Date();
                const [token] = yield tx
                    .update(passwordResetTokens)
                    .set({ usedAt: now })
                    .where(and(eq(passwordResetTokens.tokenHash, tokenHash), isNull(passwordResetTokens.usedAt), gt(passwordResetTokens.expiresAt, now)))
                    .returning({ userId: passwordResetTokens.userId });
                if (!token)
                    return false;
                const [user] = yield tx
                    .update(users)
                    .set({ password: hashedPassword })
                    .where(eq(users.id, token.userId))
                    .returning({ id: users.id });
                if (!user) {
                    throw new AppError(500, "Password reset token references a missing user.", "ServerError");
                }
                yield tx
                    .update(refreshTokens)
                    .set({ isRevoked: true, revokedAt: now })
                    .where(and(eq(refreshTokens.userId, token.userId), or(eq(refreshTokens.isRevoked, false), isNull(refreshTokens.isRevoked))));
                return true;
            }));
        });
    },
    deleteUserAccount(id) {
        return __awaiter(this, void 0, void 0, function* () {
            const [deletedUser] = yield db
                .delete(users)
                .where(eq(users.id, id))
                .returning();
            return deletedUser;
        });
    },
};
