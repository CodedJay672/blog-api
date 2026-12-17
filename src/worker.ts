import { closeDb } from "./db/client.js";
import { notificationsQueue } from "./queues/notifications.queue.js";
import {
  startNotificationOutboxPublisher,
} from "./workers/notification-outbox.publisher.js";
import { startNotificationsWorker } from "./workers/notifications.worker.js";

let worker: ReturnType<typeof startNotificationsWorker> | null = null;
let stopOutboxPublisher: (() => Promise<void>) | null = null;
let isShuttingDown = false;

const startWorkerProcess = () => {
  worker = startNotificationsWorker();
  stopOutboxPublisher = startNotificationOutboxPublisher();
  console.info("Notification worker process started.");
};

const gracefulShutdown = (signal: NodeJS.Signals) => {
  if (isShuttingDown) return;

  isShuttingDown = true;
  console.info(`${signal} received; closing notification worker...`);

  const forceShutdownTimer = setTimeout(() => {
    console.error("Notification worker shutdown timed out; forcing exit.");
    process.exit(1);
  }, 10_000);

  void (async () => {
    try {
      await stopOutboxPublisher?.();
      await worker?.close();
      await notificationsQueue.close();
      await closeDb();
      console.info("Notification worker shut down successfully.");
    } catch (error) {
      console.error("Notification worker shutdown failed:", error);
      process.exitCode = 1;
    } finally {
      clearTimeout(forceShutdownTimer);
    }
  })();
};

process.on("SIGINT", () => gracefulShutdown("SIGINT"));
process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));

startWorkerProcess();
