import compression from "compression";
import cookieParser from "cookie-parser";
import express from "express";
import helmet from "helmet";
import multer from "multer";
import swaggerUi from "swagger-ui-express";

// local inports
import { config } from "./config/index.js";
import { corsRules, rateLimiterRules } from "./config/security.js";
import { swaggerSpec } from "../swaggerConfig.js";

import authRouter from "./modules/auth/auth.routes.js";
import otpRouter from "./modules/auth/otp/otp.routes.js";
import refreshTokenRouter from "./modules/auth/refresh-token/refresh.routers.js";
import bookmarkRouter from "./modules/bookmarks/bookmark.router.js";
import commentLikesRouter from "./modules/comment-likes/comment-likes.route.js";
import commentsRouter from "./modules/comments/comments.route.js";
import followRouter from "./modules/follows/follows.route.js";
import healthRouter from "./modules/health/health.router.js";
import likesRouter from "./modules/likes/likes.route.js";
import notificationsRouter from "./modules/notifications/notifications.route.js";
import postsRouter from "./modules/posts/posts.routes.js";
import profileRouter from "./modules/profiles/profile.routes.js";

import { errorHander } from "./modules/middleware/error.middleware.js";

const app = express();
const uploads = multer();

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

app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.get("/api-docs.json", (_req, res) => {
  res.json(swaggerSpec);
});

// routes
app.use("/auth", authRouter);
app.use("/otp", otpRouter);
app.use("/posts", uploads.single("banner"), postsRouter);
app.use("/refresh-token", refreshTokenRouter);
app.use("/profile", uploads.single("profile_img"), profileRouter);
app.use("/likes", likesRouter);
app.use("/comments", commentsRouter);
app.use("/bookmarks", bookmarkRouter);
app.use("/follow", followRouter);
app.use("/comment-likes", commentLikesRouter);
app.use("/notifications", notificationsRouter);

app.use("/health", healthRouter);

// global error handler
app.use(errorHander);

export default app;
