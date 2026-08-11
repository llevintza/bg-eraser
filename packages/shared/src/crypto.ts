import { createCipheriv, createDecipheriv, randomBytes, scryptSync } from "node:crypto";

const ALGO = "aes-256-gcm";
const IV_LENGTH = 12;

// Historic salt from the pre-Unlistd product name. It is part of the key
// derivation, so changing it would make every stored PII record undecryptable.
// Do not rename it without a re-encryption migration.
const KEY_SALT = "bg-eraser-pii";

function deriveKey(secret: string): Buffer {
  return scryptSync(secret, KEY_SALT, 32);
}

/**
 * Encrypt a UTF-8 string. Returns base64(iv + authTag + ciphertext).
 */
export function encryptPii(plaintext: string, secret: string): string {
  if (!secret) {
    throw new Error("PII_ENCRYPTION_KEY is required");
  }
  const key = deriveKey(secret);
  const iv = randomBytes(IV_LENGTH);
  const cipher = createCipheriv(ALGO, key, iv);
  const encrypted = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return Buffer.concat([iv, tag, encrypted]).toString("base64");
}

export function decryptPii(payload: string, secret: string): string {
  if (!secret) {
    throw new Error("PII_ENCRYPTION_KEY is required");
  }
  const key = deriveKey(secret);
  const buf = Buffer.from(payload, "base64");
  const iv = buf.subarray(0, IV_LENGTH);
  const tag = buf.subarray(IV_LENGTH, IV_LENGTH + 16);
  const data = buf.subarray(IV_LENGTH + 16);
  const decipher = createDecipheriv(ALGO, key, iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(data), decipher.final()]).toString("utf8");
}

export function encryptJson<T>(value: T, secret: string): string {
  return encryptPii(JSON.stringify(value), secret);
}

export function decryptJson<T>(payload: string, secret: string): T {
  return JSON.parse(decryptPii(payload, secret)) as T;
}
