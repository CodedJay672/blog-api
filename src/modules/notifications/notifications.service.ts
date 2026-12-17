import { AppError } from "@/utils/app.error.js";
import { notificationsRepository } from "./notifications.repository.js";

export const getNotificationsService = async (
  recipientId: string,
  limit: number,
  offset: number,
) => notificationsRepository.getForRecipient(recipientId, limit, offset);

export const markNotificationReadService = async (
  notificationId: string,
  recipientId: string,
) => {
  const result = await notificationsRepository.markAsRead(
    notificationId,
    recipientId,
  );
  if (!result) {
    throw new AppError(404, "Notification not found.", "NotFound");
  }

  return result;
};
