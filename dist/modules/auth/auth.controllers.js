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
import { setAuthCookie } from "../../utils/cookie.js";
import { AppError } from "../../utils/app.error.js";
export const registerController = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { registerService } = yield import("./auth.services.js");
    // handle vaidation erors
    const hasErrors = validationResult(req);
    if (!hasErrors.isEmpty()) {
        return res.status(401).send({ error: hasErrors.array() });
    }
    // get the matched validated data
    const data = matchedData(req, {
        locations: ["body"],
    });
    // proceed to register the user
    const result = yield registerService(data);
    res.status(200).json(result);
});
export const loginController = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { loginService } = yield import("./auth.services.js");
    // handle validation error
    const isValid = validationResult(req);
    if (!isValid.isEmpty()) {
        return res.status(401).send({ error: isValid.array() });
    }
    // get parsed req body data
    const data = matchedData(req, {
        locations: ["body"],
    });
    const result = yield loginService(data);
    // create all the auth cookies
    setAuthCookie(res, {
        accessToken: result.accessToken,
        refreshToken: result.refreshToken,
    });
    // return success
    res.status(200).json({
        id: result.id,
        email: result.email,
        isVerified: result.isVerified,
        accessToken: result.accessToken,
    });
});
export const requestPasswordResetController = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { requestPasswordResetService } = yield import("./auth.services.js");
    const hasErrors = validationResult(req);
    if (!hasErrors.isEmpty()) {
        return res.status(400).send({ error: hasErrors.array() });
    }
    const { email } = matchedData(req, {
        locations: ["body"],
    });
    yield requestPasswordResetService(email);
    res.status(200).json({
        message: "If an account exists for this email, a password reset link has been sent.",
    });
});
export const resetPasswordController = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { resetPasswordService } = yield import("./auth.services.js");
    const hasErrors = validationResult(req);
    if (!hasErrors.isEmpty()) {
        return res.status(400).send({ error: hasErrors.array() });
    }
    const data = matchedData(req, {
        locations: ["body"],
    });
    const result = yield resetPasswordService(data);
    res.status(200).json(result);
});
export const logOutController = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { logOutService } = yield import("./auth.services.js");
    const { clearCookie } = yield import("../../utils/cookie.js");
    // verify auth cookies
    const isValidate = validationResult(req);
    if (!isValidate.isEmpty()) {
        return res.status(403).send({ error: isValidate.array() });
    }
    // get auth cookies data
    const data = matchedData(req, {
        locations: ["cookies", "headers"],
    });
    // call the logOut service
    const result = yield logOutService(data.refreshToken);
    if (!(result === null || result === void 0 ? void 0 : result.isLoggedOut))
        throw new AppError(500, "Failed to log user out.", "ServerError");
    // clear the auth cookies
    clearCookie(res);
    res.status(200).send({ message: "Logged out successfully." });
});
