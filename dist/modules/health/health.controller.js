var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
import { getDb } from "../../db/client.js";
import { config } from "../../config/index.js";
export const healthCheckController = (_req, res) => {
    res.status(200).json({
        message: "Welcome to the Blog API",
    });
};
export const dbCheckController = (_req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const db = getDb(config.databaseUrl);
    try {
        // ping the database to check if it's reachable
        yield db.execute("SELECT 1");
        res.status(200).json({
            message: "Database is reachable",
        });
    }
    catch (error) {
        next(error);
    }
});
