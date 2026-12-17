import { Queue } from "bullmq";

import { createBullMqRedisConnection } from "@/config/bullmq.js";

export type NotificationJobData = {
  outboxId: string;
};

export type NotificationJobResult = {
  notificationId: string | null;
};

export const notificationsQueue = new Queue<
  NotificationJobData,
  NotificationJobResult,
  "persist-notification"
>("notifications", {
  connection: createBullMqRedisConnection(),
  defaultJobOptions: {
    attempts: 5,
    backoff: {
      type: "exponential",
      delay: 1_000,
    },
    removeOnComplete: 1_000,
    removeOnFail: 5_000,
  },
});

notificationsQueue.on("error", (error) => {
  console.error("Notification queue error:", error);
});

export const enqueueNotificationOutboxEvent = async (outboxId: string) => {
  return notificationsQueue.add(
    "persist-notification",
    { outboxId },
    { jobId: outboxId },
  );
};
