import { closeDb } from "./db/client.js";
import { emailQueue } from "./queues/email.queue.js";
import { notificationsQueue } from "./queues/notifications.queue.js";
import { startEmailOutboxPublisher } from "./workers/email-outbox.publisher.js";
import { startEmailWorker } from "./workers/email.worker.js";
import {
  startNotificationOutboxPublisher,
} from "./workers/notification-outbox.publisher.js";
import { startNotificationsWorker } from "./workers/notifications.worker.js";
import { validateEmailPayloadEncryptionKey } from "./utils/email-payload.js";

let notificationWorker: ReturnType<typeof startNotificationsWorker> | null =
  null;
let emailWorker: ReturnType<typeof startEmailWorker> | null = null;
let stopNotificationOutboxPublisher: (() => Promise<void>) | null = null;
let stopEmailOutboxPublisher: (() => Promise<void>) | null = null;
let isShuttingDown = false;

const startWorkerProcess = () => {
  validateEmailPayloadEncryptionKey();
  notificationWorker = startNotificationsWorker();
  emailWorker = startEmailWorker();
  stopNotificationOutboxPublisher = startNotificationOutboxPublisher();
  stopEmailOutboxPublisher = startEmailOutboxPublisher();
  console.info("Background worker process started.");
};

const gracefulShutdown = (signal: NodeJS.Signals) => {
  if (isShuttingDown) return;

  isShuttingDown = true;
  console.info(`${signal} received; closing background workers...`);

  const forceShutdownTimer = setTimeout(() => {
    console.error("Background worker shutdown timed out; forcing exit.");
    process.exit(1);
  }, 10_000);

  void (async () => {
    try {
      await stopNotificationOutboxPublisher?.();
      await stopEmailOutboxPublisher?.();
      await notificationWorker?.close();
      await emailWorker?.close();
      await notificationsQueue.close();
      await emailQueue.close();
      await closeDb();
      console.info("Background worker process shut down successfully.");
    } catch (error) {
      console.error("Background worker shutdown failed:", error);
      process.exitCode = 1;
    } finally {
      clearTimeout(forceShutdownTimer);
    }
  })();
};

process.on("SIGINT", () => gracefulShutdown("SIGINT"));
process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));

startWorkerProcess();
