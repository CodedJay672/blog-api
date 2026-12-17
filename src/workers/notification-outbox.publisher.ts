import { and, asc, eq, isNull } from "drizzle-orm";

import db from "@/db/data/index.js";
import { notificationOutbox } from "@/db/schema/outbox.js";
import { enqueueNotificationOutboxEvent } from "@/queues/notifications.queue.js";

const publishPendingOutboxEvents = async () => {
  const events = await db
    .select({ id: notificationOutbox.id })
    .from(notificationOutbox)
    .where(isNull(notificationOutbox.publishedAt))
    .orderBy(asc(notificationOutbox.createdAt))
    .limit(50);

  for (const event of events) {
    try {
      await enqueueNotificationOutboxEvent(event.id);
      await db
        .update(notificationOutbox)
        .set({ publishedAt: new Date() })
        .where(
          and(
            eq(notificationOutbox.id, event.id),
            isNull(notificationOutbox.publishedAt),
          ),
        );
    } catch (error) {
      console.error(
        `Failed to publish notification outbox event ${event.id}:`,
        error,
      );
    }
  }
};

export const startNotificationOutboxPublisher = () => {
  let inFlight: Promise<void> | undefined;

  const publish = () => {
    if (inFlight) return;

    inFlight = publishPendingOutboxEvents()
      .catch((error) => {
        console.error("Notification outbox polling failed:", error);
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
