import { Queue } from "bullmq";

import { createBullMqRedisConnection } from "@/config/bullmq.js";

type EmailJobData = {
  userId: string;
};

type EmailJobResult = {
  otpId: string;
};

export const emailQueue = new Queue<
  EmailJobData,
  EmailJobResult,
  "deliver-email"
>("email", {
  connection: createBullMqRedisConnection(),
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: "exponential",
      delay: 1_000,
    },
    removeOnComplete: 1_000,
    removeOnFail: 5_000,
  },
});

emailQueue.on("error", (error) => console.log("Email queue failed.", error));

export const enqueueEmailEvent = async (userId: string) => {
  return emailQueue.add("deliver-email", { userId }, { jobId: userId });
};
