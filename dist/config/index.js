var _a;
import dotenv from "dotenv";
dotenv.config();
export const config = {
    port: process.env.PORT || "3000",
    security: {
        domains: (_a = process.env.DOMAINS) === null || _a === void 0 ? void 0 : _a.split(","),
        rateLimitMs: parseInt(process.env.RATE_LIMIT_MS),
        rateLimitMax: parseInt(process.env.RATE_LIMIT_MAX),
        jsonLimit: process.env.JSON_LIMIT,
        urlencodeLimit: process.env.URLENCODE_LIMIT,
        saltRounds: parseInt(process.env.SALT_ROUNDS),
        refreshTokenSecret: process.env.REFRESH_TOKEN_SECRET,
        accessTokenSecret: process.env.ACCESS_TOKEN_SECRET,
        refreshTokenTtl: process.env.REFRESH_TOKEN_TTL,
        accessTokenTtl: process.env.ACCESS_TOKEN_TTL,
        accessTokenName: process.env.ACCESS_TOKEN_NAME,
        refreshTokenName: process.env.REFRESH_TOKEN_NAME,
        redisUrl: process.env.REDIS_URL,
        passwordResetLimiter: parseInt(process.env.PASSWORD_RATE_LIMIT) || 50,
    },
    cloudinary: {
        cloudName: process.env.CLOUDINARY_CLOUD_NAME || "",
        apiSecret: process.env.CLOUDINARY_API_SECRET || "",
        apiKey: process.env.CLOUDINARY_API_KEY || "",
        folderName: process.env.CLOUDINARY_ASSET_FOLDER || "",
    },
    smtpUser: process.env.SMTP_USER || "fake-smtp-user",
    smtpPassword: process.env.SMTP_PASS || "fake-smtp-pwd",
    passwordResetUrl: process.env.PASSWORD_RESET_URL || "",
    emailPayloadEncryptionKey: process.env.EMAIL_PAYLOAD_ENCRYPTION_KEY || "",
    isProduction: process.env.NODE_ENV === "production",
    databaseUrl: process.env.DATABASE_URL || "",
};
