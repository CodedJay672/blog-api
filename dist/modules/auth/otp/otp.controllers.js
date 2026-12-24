var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
import { matchedData, validationResult } from "express-validator";
import { AppError } from "../../../utils/app.error.js";
import { authRepository } from "../auth.repositories.js";
export const verifyOTPController = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { verifyOTPService } = yield import("./otp-service.js");
    const { authRepository } = yield import("../auth.repositories.js");
    // check for validation errors
    const val = validationResult(req);
    if (!val.isEmpty()) {
        return res.status(401).send({ error: val.array() });
    }
    // get validated data
    const data = matchedData(req, { locations: ["body", "query"] });
    // get user from DB
    const user = yield authRepository.findUserById(data.userId);
    if (!user)
        throw new AppError(404, "User not found.", "NotFound");
    const result = yield verifyOTPService(data.otp, user, data.purpose);
    res.status(200).json(result);
});
export const requestOTPController = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { requestOTPService } = yield import("./otp-service.js");
    // validate request queries
    const validateQueries = validationResult(req);
    if (!validateQueries.isEmpty()) {
        return res.status(400).send({ error: validateQueries.array() });
    }
    // get the matched request data
    const data = matchedData(req, { locations: ["query"] });
    // verify user email
    const user = yield authRepository.findUserById(data.userId);
    if (!user)
        throw new AppError(404, "User not found", "NotFound");
    // request a new otp
    const result = yield requestOTPService(user.email, data.purpose);
    res.status(200).json(result);
});
