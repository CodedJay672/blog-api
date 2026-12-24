var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
import { randomInt } from "node:crypto";
import { AppError } from "../../../utils/app.error.js";
import { checkPassword, hashPassword, } from "../../../utils/password-actions.js";
import { otpRepository } from "./otp.repositories.js";
import { encryptEmailPayload } from "../../../utils/email-payload.js";
function getOTPByEmailAndPurpose(email, purpose) {
    return __awaiter(this, void 0, void 0, function* () {
        const otp = yield otpRepository.getOTPByEmail(email, purpose);
        if (!otp)
            throw new AppError(401, "Invalid or Expired OTP", "ValidationError");
        return otp;
    });
}
export const verifyOTPService = (plainOTP, user, purpose) => __awaiter(void 0, void 0, void 0, function* () {
    // get persisted otp
    const persistedOTP = yield getOTPByEmailAndPurpose(user.email, purpose);
    if (user.email !== persistedOTP.email)
        throw new AppError(401, "Invalid user email", "AuthorizationError");
    // verify the OTP
    const verifyOTP = yield checkPassword({
        plainText: plainOTP,
        hash: persistedOTP.codeHash,
    });
    if (!verifyOTP)
        throw new AppError(401, "Invalid or Expired token", "ValidationError");
    // validate otp expiry
    if (persistedOTP.isConsumed ||
        !persistedOTP.expiredAt ||
        persistedOTP.expiredAt.getTime() <= Date.now())
        throw new AppError(401, "OTP expired", "AuthenticationError");
    const result = yield otpRepository.updateOTP(persistedOTP.id);
    if (!result)
        throw new AppError(500, "OTP verification failed", "ServerError");
    return {
        user: {
            id: user.id,
            email: user.email,
        },
        isVerified: result === null || result === void 0 ? void 0 : result.isVerified,
    };
});
export const requestOTPService = (email, purpose) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const persistedOTP = yield getOTPByEmailAndPurpose(email, purpose);
    // check expiry and isConsumed
    if (persistedOTP.isConsumed ||
        ((_a = persistedOTP.expiredAt) === null || _a === void 0 ? void 0 : _a.getTime()) > Date.now() + 60 * 1000)
        throw new AppError(409, "Cannot request a new OTP code.", "Conflict");
    if (!purpose) {
        throw new AppError(400, "OTP purpose is required.", "ValidationError");
    }
    // generate and hash new otp
    const newOTP = randomInt(100000, 1000000).toString();
    const newHashedOTP = yield hashPassword(newOTP);
    const encryptedEmailPayload = encryptEmailPayload({
        to: email,
        otp: newOTP,
        purpose,
    });
    const updatedOTP = yield otpRepository.updateOTPHashWithEmail({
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
});
