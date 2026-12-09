import { createClient } from "redis";
import { config } from "./index.js";

if (!config.security.redisUrl) {
  throw new Error("missing redis url");
}

const client = createClient({ url: config.security.redisUrl });

client.on("error", (err) => console.log("Redis Client Error", err));

client.on("ready", async () => {
  const pong = await client.ping();
  console.log("Redis Client Ready", pong);
});

const connectRedis = async () => {
  if (!client.isOpen) {
    await client.connect();
  }
};

const disconnectRedis = async () => {
  if (client.isOpen) {
    await client.quit();
  }
};

export { client, connectRedis, disconnectRedis };
