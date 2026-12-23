import { and, asc, eq, isNull } from "drizzle-orm";

import db from "@/db/data/index.js";
import { emailOutbox } from "@/db/schema/email-outbox.js";
import { enqueueEmailOutboxEvent } from "@/queues/email.queue.js";

const publishPendingEmailEvents = async () => {
  const events = await db
    .select({ id: emailOutbox.id })
    .from(emailOutbox)
    .where(isNull(emailOutbox.publishedAt))
    .orderBy(asc(emailOutbox.createdAt))
    .limit(50);

  for (const event of events) {
    try {
      await enqueueEmailOutboxEvent(event.id);
      await db
        .update(emailOutbox)
        .set({ publishedAt: new Date() })
        .where(
          and(
            eq(emailOutbox.id, event.id),
            isNull(emailOutbox.publishedAt),
          ),
        );
    } catch (error) {
      console.error(`Failed to publish email outbox event ${event.id}:`, error);
    }
  }
};

export const startEmailOutboxPublisher = () => {
  let inFlight: Promise<void> | undefined;

  const publish = () => {
    if (inFlight) return;

    inFlight = publishPendingEmailEvents()
      .catch((error) => {
        console.error("Email outbox polling failed:", error);
      })
      .finally(() => {
        inFlight = undefined;
      });
  };

  const interval = setInterval(publish, 1_000);
  publish();

  return async () => {
    clearInterval(interval);
    await inFlight;
  };
};
