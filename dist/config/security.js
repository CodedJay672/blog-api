import cors from "cors";
import { config } from "./index.js";
import rateLimit from "express-rate-limit";
const loadSecureDeps = () => {
    return config.security.domains.map((origin) => origin.trim());
};
const domains = new Set(loadSecureDeps());
export const corsRules = cors((req, cb) => {
    const origin = req.headers.origin;
    const originIsAllowed = origin === undefined || domains.has(origin);
    cb(null, {
        origin: originIsAllowed,
        credentials: originIsAllowed,
        methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"],
        allowedHeaders: ["Content-Type", "Authorization", "Accept"],
        optionsSuccessStatus: 204,
    });
});
export const rateLimiterRules = () => {
    const { rateLimitMax, rateLimitMs } = config.security;
    return rateLimit({
        windowMs: rateLimitMs,
        limit: rateLimitMax,
        standardHeaders: "draft-8",
        legacyHeaders: false,
        handler: (_req, res) => {
            res.status(429).json({
                message: "Too many requests, please try again later.",
            });
        },
    });
};
export const passwordResetLimiterRules = (max) => {
    const { rateLimitMs } = config.security;
    return rateLimit({
        windowMs: rateLimitMs,
        limit: max,
        standardHeaders: "draft-8",
        legacyHeaders: false,
        handler: (_req, res) => {
            res.status(429).json({
                message: "Too many requests, please try again later.",
            });
        },
    });
};
