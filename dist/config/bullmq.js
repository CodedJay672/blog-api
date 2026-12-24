import { createNodeRedisClient } from "bullmq";
import { createClient } from "redis";
import { config } from "./index.js";
export const createBullMqRedisConnection = () => {
    if (!config.security.redisUrl) {
        throw new Error("Missing Redis URL for BullMQ.");
    }
    const client = createClient({ url: config.security.redisUrl });
    client.on("error", (error) => {
        console.error("BullMQ Redis Client Error:", error);
    });
    return createNodeRedisClient(client);
};
