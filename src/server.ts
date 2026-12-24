import { once } from "node:events";
import { createServer, type Server as HttpServer } from "node:http";

import app from "./app.js";
import { closeDb } from "./db/client.js";
import { config } from "./config/index.js";
import { connectRedis, disconnectRedis } from "./config/redis.js";
import { validateEmailPayloadEncryptionKey } from "./utils/email-payload.js";

const port = config.port;

let server: HttpServer | null = null;
let isShuttingDown = false;

const startServer = async (): Promise<void> => {
  try {
    validateEmailPayloadEncryptionKey();

    // connect to redis
    await connectRedis();

    if (isShuttingDown) {
      await disconnectRedis();
      return;
    }

    const listeningServer = createServer(app);
    server = listeningServer;
    const listening = once(listeningServer, "listening");
    listeningServer.listen(Number(port));
    await listening;

    listeningServer.on("error", (error: Error) => {
      console.error("Server error:", error);
      process.exitCode = 1;
    });

    console.log(`Server is running on port ${port}`);
  } catch (error) {
    console.error("Error starting server:", error);
    server = null;
    await disconnectRedis().catch((error: unknown) => {
      console.log("Failed to close redis after failed server startup", error);
    });
    process.exitCode = 1;
  }
};

const closeServer = async (): Promise<void> => {
  const currentServer = server;
  if (!currentServer) return;

  await new Promise<void>((resolve, reject) => {
    currentServer.close((error?: Error) => {
      if (error) {
        reject(error);
        return;
      }

      resolve();
    });
  });
};

const gracefulShutdown = (signal: NodeJS.Signals): void => {
  if (isShuttingDown) return;

  isShuttingDown = true;
  console.log(`${signal} signal received. Closing server...`);

  const forceShutdownTimer = setTimeout(() => {
    console.error("Graceful shutdown timed out; forcing exit.");
    process.exit(1);
  }, 10_000);

  void (async () => {
    try {
      await closeServer();
      await closeDb();

      clearTimeout(forceShutdownTimer);
      console.log("Shutdown successfully.");
    } catch (error) {
      console.error("Server shutdown failed:", error);
      process.exitCode = 1;
    }
  })();
};

process.on("SIGINT", () => gracefulShutdown("SIGINT"));
process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));

void startServer();
