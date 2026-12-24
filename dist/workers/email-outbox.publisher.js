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
import { emailOutbox } from "../db/schema/email-outbox.js";
import { enqueueEmailOutboxEvent } from "../queues/email.queue.js";
const publishPendingEmailEvents = () => __awaiter(void 0, void 0, void 0, function* () {
    const events = yield db
        .select({ id: emailOutbox.id })
        .from(emailOutbox)
        .where(isNull(emailOutbox.publishedAt))
        .orderBy(asc(emailOutbox.createdAt))
        .limit(50);
    for (const event of events) {
        try {
            yield enqueueEmailOutboxEvent(event.id);
            yield db
                .update(emailOutbox)
                .set({ publishedAt: new Date() })
                .where(and(eq(emailOutbox.id, event.id), isNull(emailOutbox.publishedAt)));
        }
        catch (error) {
            console.error(`Failed to publish email outbox event ${event.id}:`, error);
        }
    }
});
export const startEmailOutboxPublisher = () => {
    let inFlight;
    const publish = () => {
        if (inFlight)
            return;
        inFlight = publishPendingEmailEvents()
            .catch((error) => {
            console.error("Email outbox polling failed:", error);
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
