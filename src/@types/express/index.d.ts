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
        userId: string | null;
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
  userId: string | null;
  posts: {
    id: string;
    content: string;
    imgUrl: string | null;
    createdAt: Date | null;
    updatedAt: Date | null;
    authorId: string;
  }[];
  user: {
    id: string;
    email: string;
    isVerified: boolean | null;
  } | null;
  following: {
    createdAt: Date;
    updatedAt: Date;
    followerId: string | null;
    followingId: string | null;
  }[];
  followers: {
    createdAt: Date;
    updatedAt: Date;
    followerId: string | null;
    followingId: string | null;
  }[];
  saved: {
    createdAt: Date | null;
    updatedAt: Date | null;
    userId: string;
    postId: string;
  }[];
};
