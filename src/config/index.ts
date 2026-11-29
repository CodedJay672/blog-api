import dotenv from "dotenv";
import ms from "ms";

dotenv.config();

type TCofig = {
  port: string;
  security: {
    domains: string[];
    rateLimitMs: number;
    rateLimitMax: number;
    jsonLimit: string;
    urlencodeLimit: string;
    saltRounds: number;
    refreshTokenSecret: string;
    accessTokenSecret: string;
    refreshTokenTtl: number;
    accessTokenTtl: number;
    accessTokenName: string;
    refreshTokenName: string;
  };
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
    refreshTokenTtl: ms(process.env.REFRESH_TOKEN_TTL as ms.StringValue),
    accessTokenTtl: ms(process.env.ACCESS_TOKEN_TTL as ms.StringValue),
    accessTokenName: process.env.ACCESS_TOKEN_NAME!,
    refreshTokenName: process.env.REFRESH_TOKEN_NAME!,
  },
  isProduction: process.env.NODE_ENV === "production",
  databaseUrl: process.env.DATABASE_URL || "",
};
