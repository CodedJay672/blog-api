var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
import { closeDb } from "./db/client.js";
import { emailQueue } from "./queues/email.queue.js";
import { notificationsQueue } from "./queues/notifications.queue.js";
import { startEmailOutboxPublisher } from "./workers/email-outbox.publisher.js";
import { startEmailWorker } from "./workers/email.worker.js";
import { startNotificationOutboxPublisher, } from "./workers/notification-outbox.publisher.js";
import { startNotificationsWorker } from "./workers/notifications.worker.js";
import { validateEmailPayloadEncryptionKey } from "./utils/email-payload.js";
let notificationWorker = null;
let emailWorker = null;
let stopNotificationOutboxPublisher = null;
let stopEmailOutboxPublisher = null;
let isShuttingDown = false;
const startWorkerProcess = () => {
    validateEmailPayloadEncryptionKey();
    notificationWorker = startNotificationsWorker();
    emailWorker = startEmailWorker();
    stopNotificationOutboxPublisher = startNotificationOutboxPublisher();
    stopEmailOutboxPublisher = startEmailOutboxPublisher();
    console.info("Background worker process started.");
};
const gracefulShutdown = (signal) => {
    if (isShuttingDown)
        return;
    isShuttingDown = true;
    console.info(`${signal} received; closing background workers...`);
    const forceShutdownTimer = setTimeout(() => {
        console.error("Background worker shutdown timed out; forcing exit.");
        process.exit(1);
    }, 10000);
    void (() => __awaiter(void 0, void 0, void 0, function* () {
        try {
            yield stopNotificationOutboxPublisher === null || stopNotificationOutboxPublisher === void 0 ? void 0 : stopNotificationOutboxPublisher();
            yield stopEmailOutboxPublisher === null || stopEmailOutboxPublisher === void 0 ? void 0 : stopEmailOutboxPublisher();
            yield notificationWorker === null || notificationWorker === void 0 ? void 0 : notificationWorker.close();
            yield emailWorker === null || emailWorker === void 0 ? void 0 : emailWorker.close();
            yield notificationsQueue.close();
            yield emailQueue.close();
            yield closeDb();
            console.info("Background worker process shut down successfully.");
        }
        catch (error) {
            console.error("Background worker shutdown failed:", error);
            process.exitCode = 1;
        }
        finally {
            clearTimeout(forceShutdownTimer);
        }
    }))();
};
process.on("SIGINT", () => gracefulShutdown("SIGINT"));
process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
startWorkerProcess();
