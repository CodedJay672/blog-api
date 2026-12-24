import { Queue } from "bullmq";

import { createBullMqRedisConnection } from "@/config/bullmq.js";

export type EmailJobData = {
  outboxId: string;
};

export const emailQueue = new Queue<
  EmailJobData,
  void,
  "deliver-email"
>("email", {
  connection: createBullMqRedisConnection(),
  defaultJobOptions: {
    attempts: 5,
    backoff: {
      type: "exponential",
      delay: 1_000,
    },
    removeOnComplete: {
      age: 30 * 24 * 60 * 60,
      count: 10_000,
    },
    removeOnFail: {
      age: 30 * 24 * 60 * 60,
      count: 10_000,
    },
  },
});

emailQueue.on("error", (error) =>
  console.error("Email queue error:", error),
);

export const enqueueEmailOutboxEvent = async (outboxId: string) => {
  const existingJob = await emailQueue.getJob(outboxId);
  if (existingJob) {
    if ((await existingJob.getState()) === "failed") {
      await existingJob.retry("failed");
    }

    return existingJob;
  }

  return emailQueue.add(
    "deliver-email",
    { outboxId },
    { jobId: outboxId },
  );
};
