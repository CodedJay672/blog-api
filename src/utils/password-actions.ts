import bcrypt from "bcrypt";

import { config } from "../config/index.js";

export async function hashPassword(plainTextPassword: string) {
  const passwordHash = await bcrypt.hash(
    plainTextPassword,
    config.security.saltRounds,
  );
  return passwordHash;
}

export async function checkPassword(params: {
  plainText: string;
  hash: string;
}) {
  const isPasswordCorrect = await bcrypt.compare(params.plainText, params.hash);
  return isPasswordCorrect;
}
