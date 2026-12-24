var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
import { Worker } from "bullmq";
import { eq } from "drizzle-orm";
import { createBullMqRedisConnection } from "../config/bullmq.js";
import db from "../db/data/index.js";
import { notifications } from "../db/schema/notifications.js";
import { notificationOutbox } from "../db/schema/outbox.js";
const processNotificationJob = (job) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const [event] = yield db
        .select()
        .from(notificationOutbox)
        .where(eq(notificationOutbox.id, job.data.outboxId))
        .limit(1);
    if (!event) {
        throw new Error(`Notification outbox event not found: ${job.data.outboxId}`);
    }
    const { payload } = event;
    const [notification] = yield db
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
    return { notificationId: (_a = notification === null || notification === void 0 ? void 0 : notification.id) !== null && _a !== void 0 ? _a : null };
});
export const startNotificationsWorker = () => {
    const worker = new Worker("notifications", processNotificationJob, {
        connection: createBullMqRedisConnection(),
        concurrency: 5,
    });
    worker.on("completed", (job, result) => {
        var _a;
        console.info(`Notification job ${job.id} completed; notification ${(_a = result.notificationId) !== null && _a !== void 0 ? _a : "already exists"}.`);
    });
    worker.on("failed", (job, error) => {
        var _a;
        console.error(`Notification job ${(_a = job === null || job === void 0 ? void 0 : job.id) !== null && _a !== void 0 ? _a : "unknown"} failed:`, error);
    });
    worker.on("error", (error) => {
        console.error("Notification worker error:", error);
    });
    return worker;
};
