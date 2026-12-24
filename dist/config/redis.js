var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
import { createClient } from "redis";
import { config } from "./index.js";
if (!config.security.redisUrl) {
    throw new Error("missing redis url");
}
const client = createClient({ url: config.security.redisUrl });
client.on("error", (err) => console.log("Redis Client Error", err));
client.on("ready", () => __awaiter(void 0, void 0, void 0, function* () {
    const pong = yield client.ping();
    console.log("Redis Client Ready", pong);
}));
const connectRedis = () => __awaiter(void 0, void 0, void 0, function* () {
    if (!client.isOpen) {
        yield client.connect();
    }
});
const disconnectRedis = () => __awaiter(void 0, void 0, void 0, function* () {
    if (client.isOpen) {
        yield client.quit();
    }
});
export { client, connectRedis, disconnectRedis };
