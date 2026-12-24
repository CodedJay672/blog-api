import { defineRelations } from "drizzle-orm";
import * as schema from "./index.js";
export const relations = defineRelations(schema, (r) => ({
    profiles: {
        user: r.one.users({
            from: r.profiles.userId,
            to: r.users.id,
        }),
        following: r.many.profiles({
            alias: "following",
            from: r.profiles.id.through(r.follows.followerId),
            to: r.profiles.id.through(r.follows.followingId),
        }),
        followers: r.many.profiles({
            alias: "followers",
            from: r.profiles.id.through(r.follows.followingId),
            to: r.profiles.id.through(r.follows.followerId),
        }),
        saved: r.many.bookmarks(),
        posts: r.many.posts(),
        notificationsReceived: r.many.notifications({
            alias: "notification_recipient",
            from: r.profiles.id,
            to: r.notifications.recipientId,
        }),
        notificationsSent: r.many.notifications({
            alias: "notification_actor",
            from: r.profiles.id,
            to: r.notifications.actorId,
        }),
    },
    refreshTokens: {
        replacedBy: r.one.refreshTokens({
            from: r.refreshTokens.id,
            to: r.refreshTokens.replacedByTokenId,
        }),
        users: r.one.users({
            from: r.refreshTokens.userId,
            to: r.users.id,
        }),
        parentSession: r.one.sessions(),
    },
    sessions: {
        tokens: r.many.refreshTokens({
            from: r.sessions.id,
            to: r.refreshTokens.sessionId,
        }),
    },
    posts: {
        author: r.one.profiles({
            from: r.posts.authorId,
            to: r.profiles.id,
        }),
        comments: r.many.comments(),
        likes: r.many.likes(),
        bookmarks: r.many.bookmarks(),
    },
    bookmarks: {
        posts: r.one.posts({
            from: r.bookmarks.postId,
            to: r.posts.id,
        }),
        users: r.one.profiles({
            from: r.bookmarks.userId,
            to: r.profiles.id,
        }),
    },
    comments: {
        creator: r.one.profiles({
            from: r.comments.author,
            to: r.profiles.id,
        }),
        post: r.one.posts({
            from: r.comments.parentId,
            to: r.posts.id,
        }),
        likes: r.many.commentLikes(),
    },
    likes: {
        post: r.one.posts({
            from: r.likes.postId,
            to: r.posts.id,
        }),
        creator: r.one.profiles({
            from: r.likes.userId,
            to: r.profiles.id,
        }),
    },
    commentLikes: {
        comment: r.one.comments({
            from: r.commentLikes.postId,
            to: r.comments.id,
        }),
        user: r.one.profiles({
            from: r.commentLikes.creator,
            to: r.profiles.id,
        }),
    },
    notifications: {
        recipient: r.one.profiles({
            alias: "notification_recipient",
            from: r.notifications.recipientId,
            to: r.profiles.id,
        }),
        actor: r.one.profiles({
            alias: "notification_actor",
            from: r.notifications.actorId,
            to: r.profiles.id,
        }),
        post: r.one.posts({
            from: r.notifications.postId,
            to: r.posts.id,
        }),
        comment: r.one.comments({
            from: r.notifications.commentId,
            to: r.comments.id,
        }),
    },
    follows: {
        followerProfile: r.one.profiles({
            alias: "followers",
            from: r.follows.followerId,
            to: r.profiles.id,
        }),
        followingProfile: r.many.profiles({
            alias: "following",
            from: r.follows.followingId,
            to: r.profiles.id,
        }),
    },
}));
