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
export const emailQueue = new Queue("email", {
    connection: createBullMqRedisConnection(),
    defaultJobOptions: {
        attempts: 5,
        backoff: {
            type: "exponential",
            delay: 1000,
        },
        removeOnComplete: {
            age: 30 * 24 * 60 * 60,
            count: 10000,
        },
        removeOnFail: {
            age: 30 * 24 * 60 * 60,
            count: 10000,
        },
    },
});
emailQueue.on("error", (error) => console.error("Email queue error:", error));
export const enqueueEmailOutboxEvent = (outboxId) => __awaiter(void 0, void 0, void 0, function* () {
    const existingJob = yield emailQueue.getJob(outboxId);
    if (existingJob) {
        if ((yield existingJob.getState()) === "failed") {
            yield existingJob.retry("failed");
        }
        return existingJob;
    }
    return emailQueue.add("deliver-email", { outboxId }, { jobId: outboxId });
});
