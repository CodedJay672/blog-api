var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
import { and, asc, eq, isNull } from "drizzle-orm";
import db from "../db/data/index.js";
import { notificationOutbox } from "../db/schema/outbox.js";
import { enqueueNotificationOutboxEvent } from "../queues/notifications.queue.js";
const publishPendingOutboxEvents = () => __awaiter(void 0, void 0, void 0, function* () {
    const events = yield db
        .select({ id: notificationOutbox.id })
        .from(notificationOutbox)
        .where(isNull(notificationOutbox.publishedAt))
        .orderBy(asc(notificationOutbox.createdAt))
        .limit(50);
    for (const event of events) {
        try {
            yield enqueueNotificationOutboxEvent(event.id);
            yield db
                .update(notificationOutbox)
                .set({ publishedAt: new Date() })
                .where(and(eq(notificationOutbox.id, event.id), isNull(notificationOutbox.publishedAt)));
        }
        catch (error) {
            console.error(`Failed to publish notification outbox event ${event.id}:`, error);
        }
    }
});
export const startNotificationOutboxPublisher = () => {
    let inFlight;
    const publish = () => {
        if (inFlight)
            return;
        inFlight = publishPendingOutboxEvents()
            .catch((error) => {
            console.error("Notification outbox polling failed:", error);
        })
            .finally(() => {
            inFlight = undefined;
        });
    };
    const interval = setInterval(publish, 1000);
    publish();
    return () => __awaiter(void 0, void 0, void 0, function* () {
        clearInterval(interval);
        yield inFlight;
    });
};
