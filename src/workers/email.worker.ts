import { Worker, type Job } from "bullmq";
import { and, eq, isNull } from "drizzle-orm";

import { createBullMqRedisConnection } from "@/config/bullmq.js";
import { transporter } from "@/config/email.js";
import db from "@/db/data/index.js";
import { emailOutbox } from "@/db/schema/email-outbox.js";
import { otpRepository } from "@/modules/auth/otp/otp.repositories.js";
import type { EmailJobData } from "@/queues/email.queue.js";
import { checkPassword } from "@/utils/password-actions.js";
import { decryptEmailPayload } from "@/utils/email-payload.js";

const processEmailJob = async (job: Job<EmailJobData, void>) => {
  const [event] = await db
    .select({
      encryptedPayload: emailOutbox.encryptedPayload,
      processedAt: emailOutbox.processedAt,
    })
    .from(emailOutbox)
    .where(eq(emailOutbox.id, job.data.outboxId))
    .limit(1);

  if (!event) {
    throw new Error(`Email outbox event not found: ${job.data.outboxId}`);
  }
  if (event.processedAt) return;

  const { to, otp, purpose } = decryptEmailPayload(event.encryptedPayload);
  const currentOTP = await otpRepository.getOTPByEmail(to, purpose);
  const isCurrentOTP =
    currentOTP &&
    !currentOTP.isConsumed &&
    currentOTP.expiredAt.getTime() > Date.now() &&
    (await checkPassword({
      plainText: otp,
      hash: currentOTP.codeHash,
    }));

  if (!isCurrentOTP) {
    await db
      .update(emailOutbox)
      .set({ encryptedPayload: "", processedAt: new Date() })
      .where(
        and(
          eq(emailOutbox.id, job.data.outboxId),
          isNull(emailOutbox.processedAt),
        ),
      );
    return;
  }

  await transporter.sendMail({
    from: "Blog Api <info@onlygadgets.ng>",
    to,
    subject: "Email verification code",
    html: `<p>Your verification code is <b>${otp}</b>. It expires in 10 minutes.</p>`,
  });

  const sentAt = new Date();
  await db
    .update(emailOutbox)
    .set({ encryptedPayload: "", sentAt, processedAt: sentAt })
    .where(
      and(
        eq(emailOutbox.id, job.data.outboxId),
        isNull(emailOutbox.processedAt),
      ),
    );
};

export const startEmailWorker = () => {
  const worker = new Worker<EmailJobData, void, "deliver-email">(
    "email",
    processEmailJob,
    {
      connection: createBullMqRedisConnection(),
      concurrency: 5,
    },
  );

  worker.on("completed", (job) => {
    console.info(`Email job ${job.id} completed.`);
  });
  worker.on("failed", (job, error) => {
    console.error(`Email job ${job?.id ?? "unknown"} failed:`, error);
  });
  worker.on("error", (error) => {
    console.error("Email worker error:", error);
  });

  return worker;
};
