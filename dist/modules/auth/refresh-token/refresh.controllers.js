var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
import { setAuthCookie } from "../../../utils/cookie.js";
import { matchedData, validationResult } from "express-validator";
export const refreshController = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { refreshAccessTokenService } = yield import("./refresh.services.js");
    const validationData = validationResult(req);
    if (!validationData.isEmpty()) {
        return res.status(400).send({ error: validationData.array() });
    }
    const data = matchedData(req, {
        locations: ["cookies"],
    });
    const result = yield refreshAccessTokenService(data.refreshToken, res);
    setAuthCookie(res, {
        accessToken: result.newAccessToken,
        refreshToken: result.newToken,
    });
    res.status(200).json(result.user);
});
