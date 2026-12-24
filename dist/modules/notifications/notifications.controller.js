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
import { getNotificationsService, markNotificationReadService, } from "./notifications.service.js";
export const getNotificationsController = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const validation = validationResult(req);
    if (!validation.isEmpty()) {
        return res.status(400).send({ error: validation.array() });
    }
    if (!req.profile) {
        return res.status(401).send({ error: "Unauthorized profile request." });
    }
    const { limit = 20, offset = 0 } = matchedData(req, { locations: ["query"] });
    const result = yield getNotificationsService(req.profile.id, limit, offset);
    return res.status(200).json(result);
});
export const markNotificationReadController = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const validation = validationResult(req);
    if (!validation.isEmpty()) {
        return res.status(400).send({ error: validation.array() });
    }
    if (!req.profile) {
        return res.status(401).send({ error: "Unauthorized profile request." });
    }
    const { notificationId } = matchedData(req, {
        locations: ["params"],
    });
    const result = yield markNotificationReadService(notificationId, req.profile.id);
    return res.status(200).json(result);
});
