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
import { client } from "../../config/redis.js";
import db from "../../db/data/index.js";
import { follows } from "../../db/schema/follows.js";
import { notificationOutbox } from "../../db/schema/outbox.js";
const getFollowCacheKey = (followId) => `follows:${followId}`;
const invalidateFollowCache = (key) => __awaiter(void 0, void 0, void 0, function* () {
    yield client.del(getFollowCacheKey(key));
});
export const followsRepository = {
    addFollow(input) {
        return __awaiter(this, void 0, void 0, function* () {
            const followerId = input.followerId;
            const followingId = input.followingId;
            if (!followerId || !followingId) {
                throw new Error("Follower and followed profile IDs are required.");
            }
            const result = yield db.transaction((tx) => __awaiter(this, void 0, void 0, function* () {
                const [follow] = yield tx
                    .insert(follows)
                    .values({ followerId, followingId })
                    .onConflictDoNothing()
                    .returning({ followingId: follows.followingId });
                if (follow && followerId !== followingId) {
                    yield tx.insert(notificationOutbox).values({
                        payload: {
                            type: "follow",
                            actorId: followerId,
                            recipientId: followingId,
                        },
                    });
                }
                return follow;
            }));
            if (result) {
                yield invalidateFollowCache(`${followerId}:following`);
            }
            return result;
        });
    },
    removeFollow(profileId, followingId) {
        return __awaiter(this, void 0, void 0, function* () {
            const [result] = yield db
                .delete(follows)
                .where(and(eq(follows.followerId, profileId), eq(follows.followingId, followingId)))
                .returning();
            // invalidate  follows cache
            yield invalidateFollowCache(`${profileId}:following`);
            return result;
        });
    },
    getFollow(profileId, followingId) {
        return __awaiter(this, void 0, void 0, function* () {
            const [result] = yield db
                .select()
                .from(follows)
                .where(and(eq(follows.followingId, followingId), eq(follows.followerId, profileId)));
            return result;
        });
    },
    getAllFollowingFromDB(profileId) {
        return __awaiter(this, void 0, void 0, function* () {
            const result = yield db.query.follows.findMany({
                where: {
                    followerId: profileId,
                },
                with: {
                    followingProfile: {
                        columns: {
                            id: true,
                            firstName: true,
                            lastName: true,
                            imgUrl: true,
                            username: true,
                        },
                    },
                },
            });
            return result;
        });
    },
    getAllFollowing(profileId) {
        return __awaiter(this, void 0, void 0, function* () {
            const cacheKey = getFollowCacheKey(`${profileId}:following`);
            const cacheResponse = yield client.get(cacheKey);
            // cache hit
            if (cacheResponse) {
                console.log("CACHE_HIT: Response returned from cache.");
                return JSON.parse(cacheResponse);
            }
            // cache miss
            const dbResult = yield this.getAllFollowingFromDB(profileId);
            if (dbResult.length > 0) {
                yield client.setEx(cacheKey, 3600, JSON.stringify(dbResult));
            }
            return dbResult;
        });
    },
    getAllFollowersFromDB(profileId) {
        return __awaiter(this, void 0, void 0, function* () {
            const result = yield db.query.follows.findMany({
                where: {
                    followingId: profileId,
                },
                with: {
                    followerProfile: {
                        columns: {
                            id: true,
                            firstName: true,
                            lastName: true,
                            imgUrl: true,
                            username: true,
                        },
                    },
                },
            });
            return result;
        });
    },
    getAllFollowers(profileId) {
        return __awaiter(this, void 0, void 0, function* () {
            const cacheKey = getFollowCacheKey(`${profileId}:followers`);
            const cacheResult = yield client.get(cacheKey);
            //cache hit
            if (cacheResult) {
                console.log("CACHE_HIT: Returning followers from cache");
                return JSON.parse(cacheResult);
            }
            // cache miss
            const dbResult = yield this.getAllFollowersFromDB(profileId);
            if (dbResult.length > 0) {
                yield client.setEx(cacheKey, 3600, JSON.stringify(dbResult));
            }
            return dbResult;
        });
    },
};
