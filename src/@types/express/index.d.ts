import type { OTPSelect } from "@/db/schema/otp.ts";
import type { UserSelect } from "@/db/schema/users.ts";

declare global {
  namespace Express {
    interface Request {
      user: SessionPayload;
      purpose?: OTPSelect["purpose"];
      profile?: {
        id: string;
        username: string | null;
        imgUrl: string | null;
        imageId: string | null;
      };
    }
  }
}

export type SessionPayload = Pick<UserSelect, "id" | "email" | "isVerified">;

export type TPost = {
  id: string;
  content: string;
  imgUrl: string | null;
  createdAt: Date | null;
  updatedAt: Date | null;
  authorId: string;
  imageId: string | null;
  comments: number;
  likesCount: number;
  bookmarksCount: number;
  isLiked: boolean;
  isBookmarked: boolean;
  author: {
    id: string;
    imgUrl: string | null;
    firstName: string;
    lastName: string;
    username: string | null;
    userId: string | null;
  } | null;
};

export type TProfileWithUser = {
  id: string;
  firstName: string;
  lastName: string;
  username: string | null;
  imgUrl: string | null;
  imageId: string | null;
  following: number;
  followers: number;
  posts: number;
  user: {
    id: string;
    email: string;
    isVerified: boolean | null;
  } | null;
};

export type TComment = {
  id: string;
  content: string;
  imgUrl: string | null;
  createdAt: Date | null;
  likes: number;
  isLiked: boolean;
  parentId: string | null;
  creator: {
    id: string;
    firstName: string;
    lastName: string;
    imgUrl: string | null;
    username: string | null;
  } | null;
};

export type TBookmark = {
  createdAt: Date | null;
  postId: string;
  posts: {
    id: string;
    content: string;
    imgUrl: string | null;
    createdAt: Date | null;
  } | null;
  users: {
    id: string;
    imgUrl: string | null;
    firstName: string;
    lastName: string;
    username: string | null;
  } | null;
};

export type NotificationOutboxPayload =
  | {
      type: "comment";
      actorId: string;
      recipientId: string;
      postId: string;
      commentId: string;
    }
  | {
      type: "like";
      actorId: string;
      recipientId: string;
      postId: string;
    }
  | {
      type: "follow";
      actorId: string;
      recipientId: string;
    };

export type TUPloadFileResponse = {
  public_id: string;
  secure_url: string;
  url: string;
};
