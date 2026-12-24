var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
import { eq } from "drizzle-orm";
import db from "../../db/data/index.js";
import { profiles, } from "../../db/schema/profiles.js";
import { users } from "../../db/schema/users.js";
import { client } from "../../config/redis.js";
import { posts } from "../../db/schema/posts.js";
import { follows } from "../../db/schema/follows.js";
const getCacheKey = (input) => `profile:${input}`;
export const invalidateProfileCache = (input) => __awaiter(void 0, void 0, void 0, function* () {
    yield client.del(getCacheKey(input));
});
export const profilesRepository = {
    createProfile(input) {
        return __awaiter(this, void 0, void 0, function* () {
            const [profile] = yield db.insert(profiles).values(input).returning({
                id: profiles.id,
                firstName: profiles.firstName,
                lastName: profiles.lastName,
                userName: profiles.username,
            });
            return profile;
        });
    },
    selectProfileWithUserInfoFromDB(input) {
        return __awaiter(this, void 0, void 0, function* () {
            const profileWithUser = yield db.query.profiles.findFirst({
                columns: {
                    id: true,
                    firstName: true,
                    lastName: true,
                    username: true,
                    imgUrl: true,
                    imageId: true,
                },
                where: {
                    userId: input,
                },
                extras: {
                    posts: (tab, { sql }) => sql `(select count(*) from ${posts} where ${tab.id} = ${posts.authorId})`.mapWith(Number),
                    following: (tab, { sql }) => sql `(select count(*) from ${follows} where ${tab.id} = ${follows.followerId})`.mapWith(Number),
                    followers: (tab, { sql }) => sql `(select count(*) from ${follows} where ${tab.id} = ${follows.followingId})`.mapWith(Number),
                },
                with: {
                    user: {
                        columns: {
                            id: true,
                            email: true,
                            isVerified: true,
                        },
                    },
                },
            });
            return profileWithUser;
        });
    },
    selectProfileWithUserInfo(input) {
        return __awaiter(this, void 0, void 0, function* () {
            const cacheKey = getCacheKey(input);
            const cachedProfile = yield client.get(cacheKey);
            // if profile is found in cache, return it
            if (cachedProfile) {
                console.log("CACHE_HIT: Returning profile from cache.");
                return JSON.parse(cachedProfile);
            }
            // else, fetch the profile from the database
            const profileWithUser = yield this.selectProfileWithUserInfoFromDB(input);
            // if profile is not found return null
            if (!profileWithUser) {
                return null;
            }
            // store the profile in cache for future requests
            yield client.setEx(cacheKey, 3600, JSON.stringify(profileWithUser));
            console.log("CACHE_MISS: Fetching profile from database.");
            return profileWithUser;
        });
    },
    getUserProfileByUsernameFromDB(username) {
        return __awaiter(this, void 0, void 0, function* () {
            const profileWithUser = yield db.query.profiles.findFirst({
                columns: {
                    id: true,
                    firstName: true,
                    lastName: true,
                    username: true,
                    imageId: true,
                    imgUrl: true,
                },
                where: {
                    username,
                },
                extras: {
                    posts: (tab, { sql }) => sql `(select count(*) from ${posts} where ${tab.id} = ${posts.authorId})`.mapWith(Number),
                    following: (tab, { sql }) => sql `(select count(*) from ${follows} where ${tab.id} = ${follows.followerId})`.mapWith(Number),
                    followers: (tab, { sql }) => sql `(select count(*) from ${follows} where ${tab.id} = ${follows.followingId})`.mapWith(Number),
                },
                with: {
                    user: {
                        columns: {
                            id: true,
                            email: true,
                            isVerified: true,
                        },
                    },
                },
            });
            return profileWithUser;
        });
    },
    getUserProfileByUsername(username) {
        return __awaiter(this, void 0, void 0, function* () {
            const cacheKey = getCacheKey(`username:${username}`);
            const cachedProfile = yield client.get(cacheKey);
            // if profile is found in cache, return it.
            if (cachedProfile) {
                console.log("CACHE_HIT: Returning profile from cache.");
                return JSON.parse(cachedProfile);
            }
            // else, fetch the profile from the database
            const profileWithUser = yield this.getUserProfileByUsernameFromDB(username);
            // if profile is not found, return null
            if (!profileWithUser) {
                return null;
            }
            // store the profile in cache for future requests
            yield client.setEx(cacheKey, 3600, JSON.stringify(profileWithUser));
            console.log("CACHE_MISS: Fetching profile from database.");
            return profileWithUser;
        });
    },
    updateProfile(profileId, input) {
        return __awaiter(this, void 0, void 0, function* () {
            const [profile] = yield db
                .update(profiles)
                .set(input)
                .where(eq(profiles.id, profileId))
                .returning({
                id: profiles.id,
                firstName: profiles.firstName,
                lastName: profiles.lastName,
                username: profiles.username,
                userId: profiles.userId,
            });
            // on successful update, delete the cache for this profile
            if (profile && profile.username && profile.userId) {
                yield invalidateProfileCache(profile.userId);
                yield invalidateProfileCache(`username:${profile.username}`);
            }
            return profile;
        });
    },
    deleteProfile(profileId) {
        return __awaiter(this, void 0, void 0, function* () {
            const profile = yield db.transaction((tx) => __awaiter(this, void 0, void 0, function* () {
                const [deletedProfile] = yield tx
                    .delete(profiles)
                    .where(eq(profiles.id, profileId))
                    .returning({
                    id: profiles.id,
                    userId: profiles.userId,
                    username: profiles.username,
                });
                if (!deletedProfile || !deletedProfile.userId)
                    return null;
                const [deletedUser] = yield tx
                    .delete(users)
                    .where(eq(users.id, deletedProfile.userId))
                    .returning({ id: users.id, email: users.email });
                return {
                    userId: deletedUser.id,
                    profileId: deletedProfile.id,
                    username: deletedProfile.username,
                };
            }));
            // on successful deletion, delete the cache for this profile
            if (profile) {
                yield invalidateProfileCache(profile.userId);
            }
            return profile;
        });
    },
};
