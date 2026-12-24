import { createHash, randomBytes } from "node:crypto";
export const createPasswordResetToken = () => {
    const token = randomBytes(32).toString("base64url");
    return {
        token,
        tokenHash: hashPasswordResetToken(token),
    };
};
export const hashPasswordResetToken = (token) => createHash("sha256").update(token, "utf8").digest("hex");
export const buildPasswordResetLink = (baseUrl, token) => {
    if (!URL.canParse(baseUrl)) {
        throw new Error("PASSWORD_RESET_URL must be an absolute URL.");
    }
    const url = new URL(baseUrl);
    const isLocalHttp = url.protocol === "http:" &&
        ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
    if ((url.protocol !== "https:" && !isLocalHttp) ||
        url.username ||
        url.password) {
        throw new Error("PASSWORD_RESET_URL must use HTTPS (or local HTTP).");
    }
    url.searchParams.set("token", token);
    return url.toString();
};
