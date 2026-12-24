import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

import { config } from "@/config/index.js";

export type EmailPayload =
  | {
      to: string;
      otp: string;
      purpose: "registration" | "password-reset";
    }
  | {
      to: string;
      resetToken: string;
      resetTokenId: string;
      purpose: "password-reset";
    };

const version = "v1";
const algorithm = "aes-256-gcm";

const getEncryptionKey = (): Buffer => {
  const encodedKey = config.emailPayloadEncryptionKey;
  const key = Buffer.from(encodedKey, "base64");

  if (!encodedKey || key.length !== 32 || key.toString("base64") !== encodedKey) {
    throw new Error(
      "EMAIL_PAYLOAD_ENCRYPTION_KEY must be a base64-encoded 32-byte key.",
    );
  }

  return key;
};

export const validateEmailPayloadEncryptionKey = (): void => {
  getEncryptionKey();
};

const decodeBase64Url = (value: string): Buffer => {
  const decoded = Buffer.from(value, "base64url");
  if (!value || decoded.toString("base64url") !== value) {
    throw new Error("Invalid encrypted email payload encoding.");
  }

  return decoded;
};

const isEmailPayload = (value: unknown): value is EmailPayload => {
  if (!value || typeof value !== "object") return false;

  const payload = value as Record<string, unknown>;
  if (typeof payload.to !== "string" || payload.to.length === 0) return false;

  if (
    typeof payload.otp === "string" &&
    /^\d{6}$/.test(payload.otp) &&
    (payload.purpose === "registration" ||
      payload.purpose === "password-reset")
  ) {
    return true;
  }

  return (
    payload.purpose === "password-reset" &&
    typeof payload.resetToken === "string" &&
    /^[A-Za-z0-9_-]{43}$/.test(payload.resetToken) &&
    typeof payload.resetTokenId === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      payload.resetTokenId,
    )
  );
};

export const encryptEmailPayload = (payload: EmailPayload): string => {
  const key = getEncryptionKey();
  const iv = randomBytes(12);
  const cipher = createCipheriv(algorithm, key, iv);
  cipher.setAAD(Buffer.from(version));

  const ciphertext = Buffer.concat([
    cipher.update(JSON.stringify(payload), "utf8"),
    cipher.final(),
  ]);

  return [
    version,
    iv.toString("base64url"),
    cipher.getAuthTag().toString("base64url"),
    ciphertext.toString("base64url"),
  ].join(".");
};

export const encryptPasswordResetEmailPayload = (payload: {
  to: string;
  resetToken: string;
  resetTokenId: string;
}): string =>
  encryptEmailPayload({
    ...payload,
    purpose: "password-reset",
  });

export const decryptEmailPayload = (encryptedPayload: string): EmailPayload => {
  const [payloadVersion, encodedIv, encodedTag, encodedCiphertext, extra] =
    encryptedPayload.split(".");

  if (
    payloadVersion !== version ||
    !encodedIv ||
    !encodedTag ||
    !encodedCiphertext ||
    extra !== undefined
  ) {
    throw new Error("Invalid encrypted email payload.");
  }

  const iv = decodeBase64Url(encodedIv);
  const authTag = decodeBase64Url(encodedTag);
  const ciphertext = decodeBase64Url(encodedCiphertext);
  if (iv.length !== 12 || authTag.length !== 16) {
    throw new Error("Invalid encrypted email payload.");
  }

  const decipher = createDecipheriv(algorithm, getEncryptionKey(), iv);
  decipher.setAAD(Buffer.from(version));
  decipher.setAuthTag(authTag);

  const plaintext = Buffer.concat([
    decipher.update(ciphertext),
    decipher.final(),
  ]).toString("utf8");
  const payload: unknown = JSON.parse(plaintext);

  if (!isEmailPayload(payload)) {
    throw new Error("Invalid email payload content.");
  }

  return payload;
};
