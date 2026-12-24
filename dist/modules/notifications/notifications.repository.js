var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
import { and, desc, eq } from "drizzle-orm";
import db from "../../db/data/index.js";
import { comments } from "../../db/schema/comments.js";
import { notifications } from "../../db/schema/notifications.js";
import { posts } from "../../db/schema/posts.js";
import { profiles } from "../../db/schema/profiles.js";
export const notificationsRepository = {
    getForRecipient(recipientId, limit, offset) {
        return __awaiter(this, void 0, void 0, function* () {
            const results = yield db
                .select({
                id: notifications.id,
                type: notifications.type,
                state: notifications.state,
                createdAt: notifications.createdAt,
                actor: {
                    id: profiles.id,
                    firstName: profiles.firstName,
                    lastName: profiles.lastName,
                    username: profiles.username,
                    imgUrl: profiles.imgUrl,
                },
                post: {
                    id: posts.id,
                    content: posts.content,
                    imgUrl: posts.imgUrl,
                    createdAt: posts.createdAt,
                },
                comment: {
                    id: comments.id,
                    content: comments.content,
                    parentId: comments.parentId,
                    createdAt: comments.createdAt,
                },
            })
                .from(notifications)
                .leftJoin(profiles, eq(notifications.actorId, profiles.id))
                .leftJoin(posts, eq(notifications.postId, posts.id))
                .leftJoin(comments, eq(notifications.commentId, comments.id))
                .where(eq(notifications.recipientId, recipientId))
                .orderBy(desc(notifications.createdAt), desc(notifications.id))
                .limit(limit + 1)
                .offset(offset);
            return {
                notifications: results.slice(0, limit),
                pagination: {
                    limit,
                    offset,
                    hasMore: results.length > limit,
                },
            };
        });
    },
    markAsRead(notificationId, recipientId) {
        return __awaiter(this, void 0, void 0, function* () {
            const [result] = yield db
                .update(notifications)
                .set({ state: "read" })
                .where(and(eq(notifications.id, notificationId), eq(notifications.recipientId, recipientId)))
                .returning({
                id: notifications.id,
                state: notifications.state,
                updatedAt: notifications.updatedAt,
            });
            return result;
        });
    },
};
