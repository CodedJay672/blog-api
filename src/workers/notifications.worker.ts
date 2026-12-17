import { Worker, type Job } from "bullmq";
import { eq } from "drizzle-orm";

import { createBullMqRedisConnection } from "@/config/bullmq.js";
import db from "@/db/data/index.js";
import { notifications } from "@/db/schema/notifications.js";
import { notificationOutbox } from "@/db/schema/outbox.js";
import type {
  NotificationJobData,
  NotificationJobResult,
} from "@/queues/notifications.queue.js";

const processNotificationJob = async (
  job: Job<NotificationJobData, NotificationJobResult>,
): Promise<NotificationJobResult> => {
  const [event] = await db
    .select()
    .from(notificationOutbox)
    .where(eq(notificationOutbox.id, job.data.outboxId))
    .limit(1);

  if (!event) {
    throw new Error(`Notification outbox event not found: ${job.data.outboxId}`);
  }

  const { payload } = event;
  const [notification] = await db
    .insert(notifications)
    .values({
      type: payload.type,
      actorId: payload.actorId,
      recipientId: payload.recipientId,
      postId: payload.type === "follow" ? null : payload.postId,
      commentId: payload.type === "comment" ? payload.commentId : null,
      sourceEventId: event.id,
    })
    .onConflictDoNothing({ target: notifications.sourceEventId })
    .returning({ id: notifications.id });

  return { notificationId: notification?.id ?? null };
};

export const startNotificationsWorker = () => {
  const worker = new Worker<
    NotificationJobData,
    NotificationJobResult,
    "persist-notification"
  >("notifications", processNotificationJob, {
    connection: createBullMqRedisConnection(),
    concurrency: 5,
  });

  worker.on("completed", (job, result) => {
    console.info(
      `Notification job ${job.id} completed; notification ${result.notificationId ?? "already exists"}.`,
    );
  });
  worker.on("failed", (job, error) => {
    console.error(`Notification job ${job?.id ?? "unknown"} failed:`, error);
  });
  worker.on("error", (error) => {
    console.error("Notification worker error:", error);
  });

  return worker;
};
