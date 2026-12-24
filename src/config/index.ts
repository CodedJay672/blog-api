import dotenv from "dotenv";
import type { StringValue } from "ms";

dotenv.config();

type TCofig = {
  port: string;
  security: {
    domains: string[];
    rateLimitMs: number;
    rateLimitMax: number;
    passwordResetLimiter: number;
    jsonLimit: string;
    urlencodeLimit: string;
    saltRounds: number;
    refreshTokenSecret: string;
    accessTokenSecret: string;
    refreshTokenTtl: StringValue;
    accessTokenTtl: StringValue;
    accessTokenName: string;
    refreshTokenName: string;
    redisUrl: string;
  };
  cloudinary: {
    cloudName: string;
    apiKey: string;
    apiSecret: string;
    folderName: string;
  };
  smtpUser: string;
  smtpPassword: string;
  passwordResetUrl: string;
  emailPayloadEncryptionKey: string;
  isProduction: boolean;
  databaseUrl: string;
};

export const config: TCofig = {
  port: process.env.PORT || "3000",
  security: {
    domains: process.env.DOMAINS?.split(",")!,
    rateLimitMs: parseInt(process.env.RATE_LIMIT_MS!),
    rateLimitMax: parseInt(process.env.RATE_LIMIT_MAX!),
    jsonLimit: process.env.JSON_LIMIT!,
    urlencodeLimit: process.env.URLENCODE_LIMIT!,
    saltRounds: parseInt(process.env.SALT_ROUNDS!),
    refreshTokenSecret: process.env.REFRESH_TOKEN_SECRET!,
    accessTokenSecret: process.env.ACCESS_TOKEN_SECRET!,
    refreshTokenTtl: process.env.REFRESH_TOKEN_TTL as StringValue,
    accessTokenTtl: process.env.ACCESS_TOKEN_TTL as StringValue,
    accessTokenName: process.env.ACCESS_TOKEN_NAME!,
    refreshTokenName: process.env.REFRESH_TOKEN_NAME!,
    redisUrl: process.env.REDIS_URL!,
    passwordResetLimiter: parseInt(process.env.PASSWORD_RATE_LIMIT!) || 50,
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
