var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
import { and, eq } from "drizzle-orm";
import db from "../../db/data/index.js";
import { likes } from "../../db/schema/likes.js";
import { notificationOutbox } from "../../db/schema/outbox.js";
export const likesRepository = {
    addLike(postId, creatorId, recipientId) {
        return __awaiter(this, void 0, void 0, function* () {
            return db.transaction((tx) => __awaiter(this, void 0, void 0, function* () {
                const [result] = yield tx
                    .insert(likes)
                    .values({ postId, userId: creatorId })
                    .onConflictDoNothing()
                    .returning();
                if (result && creatorId !== recipientId) {
                    yield tx.insert(notificationOutbox).values({
                        payload: {
                            type: "like",
                            actorId: creatorId,
                            recipientId,
                            postId,
                        },
                    });
                }
                return result;
            }));
        });
    },
    removeLike(postId, creatorId) {
        return __awaiter(this, void 0, void 0, function* () {
            const [result] = yield db
                .delete(likes)
                .where(and(eq(likes.postId, postId), eq(likes.userId, creatorId)))
                .returning();
            return result;
        });
    },
    getLikeByProfileId(postId, profileId) {
        return __awaiter(this, void 0, void 0, function* () {
            const [like] = yield db
                .select()
                .from(likes)
                .where(and(eq(likes.postId, postId), eq(likes.userId, profileId)));
            return like;
        });
    },
};
