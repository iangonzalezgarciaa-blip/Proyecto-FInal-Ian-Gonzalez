import { createCipheriv, createDecipheriv, createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";

export function hashMarketplaceValue(value) {
  return createHash("sha256").update(value, "utf8").digest("hex");
}

function getEncryptionKey(config) {
  const key = Buffer.from(config.mpTokenEncryptionKey || "", "base64");
  if (key.length !== 32) throw new Error("La clave de cifrado del marketplace no está configurada.");
  return key;
}

export function encryptMarketplaceToken(value, config) {
  const key = getEncryptionKey(config);
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([cipher.update(value, "utf8"), cipher.final()]);
  return ["v1", iv.toString("base64url"), cipher.getAuthTag().toString("base64url"), encrypted.toString("base64url")].join(".");
}

export function decryptMarketplaceToken(value, config) {
  const [version, ivText, tagText, dataText] = String(value || "").split(".");
  if (version !== "v1" || !ivText || !tagText || !dataText) throw new Error("El token de pago almacenado no tiene un formato válido.");
  const decipher = createDecipheriv("aes-256-gcm", getEncryptionKey(config), Buffer.from(ivText, "base64url"));
  decipher.setAuthTag(Buffer.from(tagText, "base64url"));
  return Buffer.concat([decipher.update(Buffer.from(dataText, "base64url")), decipher.final()]).toString("utf8");
}

export function verifyMercadoPagoWebhook({ signature, requestId, dataId, secret }) {
  if (!signature || !requestId || !dataId || !secret) return false;
  const parts = Object.fromEntries(signature.split(",").map((part) => {
    const index = part.indexOf("=");
    return index === -1 ? ["", ""] : [part.slice(0, index).trim(), part.slice(index + 1).trim()];
  }).filter(([key, value]) => key && value));
  const timestamp = Number(parts.ts);
  const suppliedHash = parts.v1 || "";
  if (!Number.isFinite(timestamp) || !/^[a-f0-9]{64}$/i.test(suppliedHash)) return false;
  const timestampMs = timestamp > 1_000_000_000_000 ? timestamp : timestamp * 1000;
  if (Math.abs(Date.now() - timestampMs) > 5 * 60 * 1000) return false;
  const manifest = "id:" + String(dataId).toLowerCase() + ";request-id:" + requestId + ";ts:" + parts.ts + ";";
  const expected = createHmac("sha256", secret).update(manifest).digest();
  const supplied = Buffer.from(suppliedHash, "hex");
  return supplied.length === expected.length && timingSafeEqual(supplied, expected);
}
