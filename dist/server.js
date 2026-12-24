var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
import { once } from "node:events";
import { createServer } from "node:http";
import app from "./app.js";
import { closeDb } from "./db/client.js";
import { config } from "./config/index.js";
import { connectRedis, disconnectRedis } from "./config/redis.js";
import { validateEmailPayloadEncryptionKey } from "./utils/email-payload.js";
const port = config.port;
let server = null;
let isShuttingDown = false;
const startServer = () => __awaiter(void 0, void 0, void 0, function* () {
    try {
        validateEmailPayloadEncryptionKey();
        // connect to redis
        yield connectRedis();
        if (isShuttingDown) {
            yield disconnectRedis();
            return;
        }
        const listeningServer = createServer(app);
        server = listeningServer;
        const listening = once(listeningServer, "listening");
        listeningServer.listen(Number(port));
        yield listening;
        listeningServer.on("error", (error) => {
            console.error("Server error:", error);
            process.exitCode = 1;
        });
        console.log(`Server is running on port ${port}`);
    }
    catch (error) {
        console.error("Error starting server:", error);
        server = null;
        yield disconnectRedis().catch((error) => {
            console.log("Failed to close redis after failed server startup", error);
        });
        process.exitCode = 1;
    }
});
const closeServer = () => __awaiter(void 0, void 0, void 0, function* () {
    const currentServer = server;
    if (!currentServer)
        return;
    yield new Promise((resolve, reject) => {
        currentServer.close((error) => {
            if (error) {
                reject(error);
                return;
            }
            resolve();
        });
    });
});
const gracefulShutdown = (signal) => {
    if (isShuttingDown)
        return;
    isShuttingDown = true;
    console.log(`${signal} signal received. Closing server...`);
    const forceShutdownTimer = setTimeout(() => {
        console.error("Graceful shutdown timed out; forcing exit.");
        process.exit(1);
    }, 10000);
    void (() => __awaiter(void 0, void 0, void 0, function* () {
        try {
            yield closeServer();
            yield closeDb();
            clearTimeout(forceShutdownTimer);
            console.log("Shutdown successfully.");
        }
        catch (error) {
            console.error("Server shutdown failed:", error);
            process.exitCode = 1;
        }
    }))();
};
process.on("SIGINT", () => gracefulShutdown("SIGINT"));
process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
void startServer();
