import express from "express";
import helmet from "helmet";
import compression from "compression";
import cookieParser from "cookie-parser";
import { Server as HttpServer } from "node:http";
import multer from "multer";

// local inports
import { config } from "./config/index.js";
import { corsRules, rateLimiterRules } from "./config/security.js";

import healthRouter from "./modules/health/health.router.js";
import authRouter from "./modules/auth/auth.routes.js";
import otpRouter from "./modules/auth/otp/otp.routes.js";
import postsRouter from "./modules/posts/posts.routes.js";
import refreshTokenRouter from "./modules/auth/refresh-token/refresh.routers.js";
import profileRouter from "./modules/profiles/profile.routes.js";
import likesRouter from "./modules/likes/likes.route.js";
import commentsRouter from "./modules/comments/comments.route.js";
import bookmarkRouter from "./modules/bookmarks/bookmark.router.js";
import followRouter from "./modules/follows/follows.route.js";
import commentLikesRouter from "./modules/comment-likes/comment-likes.route.js";

import { errorHander } from "./modules/middleware/error.middleware.js";
import { closeDb } from "./db/client.js";

let server: HttpServer | null = null;
type CloseDatabase = () => Promise<void>;

const app = express();
const uploads = multer();

const port = config.port;

// middlewares
app.use(helmet());
app.use(corsRules);
app.use(rateLimiterRules());
app.use(compression());
app.use(cookieParser());
app.use(
  express.json({
    limit: config.security.jsonLimit,
  }),
);
app.use(
  express.urlencoded({
    extended: true,
    limit: config.security.urlencodeLimit,
  }),
);

// routes
app.use("/auth", authRouter);
app.use("/otp", otpRouter);
app.use("/posts", uploads.array("post_images", 3), postsRouter);
app.use("/refresh-token", refreshTokenRouter);
app.use("/profile", uploads.single("profile_img"), profileRouter);
app.use("/likes", likesRouter);
app.use("/comments", commentsRouter);
app.use("/bookmarks", bookmarkRouter);
app.use("/follow", followRouter);
app.use("/comment-likes", commentLikesRouter);

app.use("/health", healthRouter);

// global error handler
app.use(errorHander);

server = app.listen(port, () => {
  console.log("Server is running on port " + port);
});

// graceful shutdown
process.on("SIGINT", () => {
  console.log("SIGINT signal received. Closing server...");
  gracefulShutdown("SIGINT");
});

process.on("SIGTERM", () => {
  console.log("SIGINT signal received. Closing server...");
  gracefulShutdown("SIGTERM");
});

let isShhuttingDown = false;

const gracefulShutdown = (signal: string) => {
  if (isShhuttingDown) return;

  isShhuttingDown = true;
  closeDatabaseConnection({ signal, server, closeDb })
    .then(() => {
      console.log("Shutdown successfully.");
      process.exit(0);
    })
    .catch((error: unknown) => {
      console.log("Server shutdown failed", error);
      throw error;
    });

  // force shutdown after 10 secs
  setTimeout(() => {
    console.log("Forcefully shutting down server.");
    process.exit(0);
  }, 10000);
};

type CloseDatabaseInputType = {
  signal: string;
  server: typeof server;
  closeDb: CloseDatabase;
};

const closeDatabaseConnection = async (
  input: CloseDatabaseInputType,
): Promise<void> => {
  /**
   * shutdown the server first to avoid applications from sending
   * new requests to the server while the database is being closed
   */

  if (input.server) {
    await new Promise<void>((resolve, reject) => {
      input.server?.close((error?: Error) => {
        if (error) {
          reject(error);
          return;
        }

        resolve();
      });
    });
  }

  /**
   * close the database connection after successful server shutdown
   */

  await input.closeDb();
};
