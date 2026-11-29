import { config } from "../../config/index.js";
import { AppError } from "../../utils/app.error.js";
import { getDb } from "../client.js";

if (!config.databaseUrl)
  throw new AppError(500, "Missing Database url.", "ServerError");

const db = getDb(config.databaseUrl);
export default db;
