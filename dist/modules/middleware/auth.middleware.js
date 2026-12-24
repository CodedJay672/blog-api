var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
import { validationResult } from "express-validator";
import { AppError } from "../../utils/app.error.js";
import { verifyAccessToken } from "../../utils/jwt.js";
import { config } from "../../config/index.js";
import { authRepository } from "../auth/auth.repositories.js";
export const authMiddleware = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
    // get validation result
    const validation = validationResult(req);
    if (!validation.isEmpty()) {
        return res.status(400).send({ error: validation.array() });
    }
    const authorization = req.get("Authorization");
    const bearerToken = (_a = authorization === null || authorization === void 0 ? void 0 : authorization.match(/^Bearer\s+(\S+)$/i)) === null || _a === void 0 ? void 0 : _a[1];
    const token = bearerToken || ((_b = req.cookies) === null || _b === void 0 ? void 0 : _b[config.security.accessTokenName]);
    if (!token) {
        throw new AppError(401, "Access token is required.", "AuthorizationError");
    }
    // verify the accessToken to get request payload {userid: string, email: string}
    const userPayload = verifyAccessToken(token);
    if (!userPayload) {
        throw new AppError(401, "Token verification failed.", "AuthorizationError");
    }
    // get persisted user information
    const userExists = yield authRepository.findUserById(userPayload.id);
    if (!userExists) {
        throw new AppError(404, "User is not registered", "NotFound");
    }
    // append the payload to the request
    req.user = userExists;
    next();
});
