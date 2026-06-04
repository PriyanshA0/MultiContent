import crypto from "crypto";

const ENCRYPTION_KEY = process.env.SOCIAL_CONFIG_ENCRYPTION_KEY;

function getKeyBuffer() {
  if (!ENCRYPTION_KEY) {
    throw new Error("Missing SOCIAL_CONFIG_ENCRYPTION_KEY.");
  }

  return crypto.createHash("sha256").update(ENCRYPTION_KEY).digest();
}

export function encryptSecret(secret: string) {
  if (!secret) {
    throw new Error("Cannot encrypt an empty secret.");
  }

  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", getKeyBuffer(), iv);
  const ciphertext = Buffer.concat([cipher.update(secret, "utf8"), cipher.final()]);
  const authTag = cipher.getAuthTag();

  return [iv, authTag, ciphertext].map((chunk) => chunk.toString("base64")).join(":");
}

export function decryptSecret(payload: string) {
  if (!payload) {
    return "";
  }

  const [ivBase64, tagBase64, ciphertextBase64] = payload.split(":");
  if (!ivBase64 || !tagBase64 || !ciphertextBase64) {
    throw new Error("Invalid encrypted secret payload.");
  }

  const iv = Buffer.from(ivBase64, "base64");
  const authTag = Buffer.from(tagBase64, "base64");
  const ciphertext = Buffer.from(ciphertextBase64, "base64");
  const decipher = crypto.createDecipheriv("aes-256-gcm", getKeyBuffer(), iv);
  decipher.setAuthTag(authTag);

  return Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString("utf8");
}
