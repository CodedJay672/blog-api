var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
import { Queue } from "bullmq";
import { createBullMqRedisConnection } from "../config/bullmq.js";
export const notificationsQueue = new Queue("notifications", {
    connection: createBullMqRedisConnection(),
    defaultJobOptions: {
        attempts: 5,
        backoff: {
            type: "exponential",
            delay: 1000,
        },
        removeOnComplete: 1000,
        removeOnFail: 5000,
    },
});
notificationsQueue.on("error", (error) => {
    console.error("Notification queue error:", error);
});
export const enqueueNotificationOutboxEvent = (outboxId) => __awaiter(void 0, void 0, void 0, function* () {
    return notificationsQueue.add("persist-notification", { outboxId }, { jobId: outboxId });
});
