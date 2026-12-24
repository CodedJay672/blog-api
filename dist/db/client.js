var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { relations } from "./schema/relations.js";
import { disconnectRedis } from "../config/redis.js";
let db = null;
let pool = null;
const resolveSSL = (databaseUrl) => {
    const hostname = new URL(databaseUrl).hostname;
    if (hostname === "localhost" ||
        hostname === "127.0.0.1" ||
        hostname === "::1" ||
        hostname === "[::1]")
        return false;
    return { rejectUnauthorized: false };
};
export const getDb = (dbURL) => {
    if (!db) {
        pool = new Pool({
            connectionString: dbURL,
            ssl: resolveSSL(dbURL),
        });
        db = drizzle({ client: pool, relations });
    }
    return db;
};
export const closeDb = () => __awaiter(void 0, void 0, void 0, function* () {
    if (!pool) {
        db = null;
        return;
    }
    try {
        yield disconnectRedis();
        yield pool.end();
    }
    finally {
        pool = null;
        db = null;
    }
});
