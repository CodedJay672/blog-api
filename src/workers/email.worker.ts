import { Worker, type Job } from "bullmq";
import { and, eq, isNull } from "drizzle-orm";

import { createBullMqRedisConnection } from "@/config/bullmq.js";
import { transporter } from "@/config/email.js";
import { config } from "@/config/index.js";
import db from "@/db/data/index.js";
import { emailOutbox } from "@/db/schema/email-outbox.js";
import { authRepository } from "@/modules/auth/auth.repositories.js";
import { otpRepository } from "@/modules/auth/otp/otp.repositories.js";
import type { EmailJobData } from "@/queues/email.queue.js";
import { checkPassword } from "@/utils/password-actions.js";
import { decryptEmailPayload } from "@/utils/email-payload.js";
import {
  buildPasswordResetLink,
  hashPasswordResetToken,
} from "@/utils/password-reset-token.js";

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

  const payload = decryptEmailPayload(event.encryptedPayload);
  let subject: string;
  let html: string;

  if ("resetToken" in payload) {
    const isCurrentToken = await authRepository.isPasswordResetTokenActive(
      payload.resetTokenId,
      hashPasswordResetToken(payload.resetToken),
    );

    if (!isCurrentToken) {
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

    const resetLink = buildPasswordResetLink(
      config.passwordResetUrl,
      payload.resetToken,
    );
    const escapedResetLink = resetLink
      .replace(/&/g, "&amp;")
      .replace(/"/g, "&quot;");
    subject = "Reset your password";
    html = `<p>Use the link below to reset your password. It expires in one hour.</p><p><a href="${escapedResetLink}">Reset password</a></p>`;
  } else {
    const currentOTP = await otpRepository.getOTPByEmail(
      payload.to,
      payload.purpose,
    );
    const isCurrentOTP =
      currentOTP &&
      !currentOTP.isConsumed &&
      currentOTP.expiredAt.getTime() > Date.now() &&
      (await checkPassword({
        plainText: payload.otp,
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

    subject = "Email verification code";
    html = `<p>Your verification code is <b>${payload.otp}</b>. It expires in 10 minutes.</p>`;
  }

  await transporter.sendMail({
    from: "Blog Api <info@onlygadgets.ng>",
    to: payload.to,
    subject,
    html,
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
