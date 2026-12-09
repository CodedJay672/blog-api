import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool, type PoolConfig } from "pg";

import { relations } from "./schema/relations.js";
import { disconnectRedis } from "@/config/redis.js";

let db: NodePgDatabase<typeof relations> | null = null;
let pool: Pool | null = null;

const resolveSSL = (databaseUrl: string): PoolConfig["ssl"] => {
  const hostname = new URL(databaseUrl).hostname;

  if (
    hostname === "localhost" ||
    hostname === "127.0.0.1" ||
    hostname === "::1" ||
    hostname === "[::1]"
  )
    return false;

  return { rejectUnauthorized: false };
};

export const getDb = (dbURL: string) => {
  if (!db) {
    pool = new Pool({
      connectionString: dbURL,
      ssl: resolveSSL(dbURL),
    });
    db = drizzle({ client: pool, relations });
  }

  return db;
};

export const closeDb = async () => {
  if (!pool) {
    db = null;
    return;
  }

  try {
    await disconnectRedis();
    await pool.end();
  } finally {
    pool = null;
    db = null;
  }
};
