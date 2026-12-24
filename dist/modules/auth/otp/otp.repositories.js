var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
import { and, eq, isNull, lte, or } from "drizzle-orm";
import db from "../../../db/data/index.js";
import { otp } from "../../../db/schema/otp.js";
import { users } from "../../../db/schema/users.js";
import { emailOutbox } from "../../../db/schema/email-outbox.js";
export const otpRepository = {
    getOTPByEmail(email, purpose) {
        return __awaiter(this, void 0, void 0, function* () {
            const [existingOTP] = yield db
                .select({
                id: otp.id,
                codeHash: otp.codeHash,
                isConsumed: otp.isConsumed,
                expiredAt: otp.expiresAt,
                purpose: otp.purpose,
                email: otp.email,
            })
                .from(otp)
                .where(and(eq(otp.email, email), eq(otp.purpose, purpose || "registration")));
            return existingOTP;
        });
    },
    updateOTP(tokenId) {
        return __awaiter(this, void 0, void 0, function* () {
            const isVerified = yield db.transaction((tx) => __awaiter(this, void 0, void 0, function* () {
                // update the otp.isConsumed to true
                const [updatedOTP] = yield tx
                    .update(otp)
                    .set({ isConsumed: true })
                    .where(eq(otp.id, tokenId))
                    .returning({
                    id: otp.id,
                    isConsumed: otp.isConsumed,
                    email: otp.email,
                });
                if (!updatedOTP)
                    return null;
                const [user] = yield tx
                    .update(users)
                    .set({ isVerified: true })
                    .where(eq(users.email, updatedOTP.email))
                    .returning({ id: users.id, isVerified: users.isVerified });
                return user;
            }));
            return isVerified;
        });
    },
    updateOTPHashWithEmail(input) {
        return __awaiter(this, void 0, void 0, function* () {
            return db.transaction((tx) => __awaiter(this, void 0, void 0, function* () {
                const [updatedOTP] = yield tx
                    .update(otp)
                    .set({
                    codeHash: input.newHash,
                    expiresAt: new Date(Date.now() + 10 * 60 * 1000),
                })
                    .where(and(eq(otp.id, input.tokenId), eq(otp.codeHash, input.expectedHash), or(eq(otp.isConsumed, false), isNull(otp.isConsumed)), lte(otp.expiresAt, new Date(Date.now() + 60 * 1000))))
                    .returning({ id: otp.id });
                if (!updatedOTP)
                    return null;
                yield tx
                    .insert(emailOutbox)
                    .values({ encryptedPayload: input.encryptedEmailPayload });
                return updatedOTP;
            }));
        });
    },
    deleteOTP(tokenId) {
        return __awaiter(this, void 0, void 0, function* () {
            const [deletedOTP] = yield db
                .delete(otp)
                .where(eq(otp.id, tokenId))
                .returning({ id: otp.id });
            return deletedOTP;
        });
    },
};
