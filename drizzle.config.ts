import { defineConfig } from "drizzle-kit";
import dotenv from "dotenv";

dotenv.config();

export default defineConfig({
  out: "./drizzle",
  schema: [
    "./src/db/schema/bookmarks.ts",
    "./src/db/schema/comments-likes.ts",
    "./src/db/schema/comments.ts",
    "./src/db/schema/follows.ts",
    "./src/db/schema/likes.ts",
    "./src/db/schema/notifications.ts",
    "./src/db/schema/email-outbox.ts",
    "./src/db/schema/outbox.ts",
    "./src/db/schema/otp.ts",
    "./src/db/schema/password-reset-tokens.ts",
    "./src/db/schema/posts.ts",
    "./src/db/schema/profiles.ts",
    "./src/db/schema/refresh-token.ts",
    "./src/db/schema/users.ts",
    "./src/db/schema/sessions.ts",
  ],
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL as string,
  },
});
