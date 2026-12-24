var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
import db from "../../db/data/index.js";
import { and, eq } from "drizzle-orm";
import { commentLikes, } from "../../db/schema/comments-likes.js";
export const commentLikeRepository = {
    addCommentLike(input) {
        return __awaiter(this, void 0, void 0, function* () {
            const [result] = yield db.insert(commentLikes).values(input).returning();
            return result;
        });
    },
    removeCommentLike(commentId, profileId) {
        return __awaiter(this, void 0, void 0, function* () {
            const [result] = yield db
                .delete(commentLikes)
                .where(and(eq(commentLikes.postId, commentId), eq(commentLikes.creator, profileId)))
                .returning();
            return result;
        });
    },
    getCommentLike(commentId, profileId) {
        return __awaiter(this, void 0, void 0, function* () {
            const [result] = yield db
                .select()
                .from(commentLikes)
                .where(and(eq(commentLikes.postId, commentId), eq(commentLikes.creator, profileId)));
            return result;
        });
    },
};
