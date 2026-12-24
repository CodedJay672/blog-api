var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
import { AppError } from "../../utils/app.error.js";
import { notificationsRepository } from "./notifications.repository.js";
export const getNotificationsService = (recipientId, limit, offset) => __awaiter(void 0, void 0, void 0, function* () { return notificationsRepository.getForRecipient(recipientId, limit, offset); });
export const markNotificationReadService = (notificationId, recipientId) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield notificationsRepository.markAsRead(notificationId, recipientId);
    if (!result) {
        throw new AppError(404, "Notification not found.", "NotFound");
    }
    return result;
});
