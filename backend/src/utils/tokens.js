import { createHash, randomBytes, randomUUID } from "node:crypto";
import jwt from "jsonwebtoken";
export function hashOpaqueToken(token) { return createHash("sha256").update(token, "utf8").digest("hex"); }
export function createOpaqueToken() { return randomBytes(48).toString("base64url"); }
export function createCsrfToken() { return randomBytes(32).toString("base64url"); }
export function createAccessToken(user, config) {
  return jwt.sign({ email: user.email, profiles: user.profiles }, config.jwtAccessSecret, {
    algorithm: "HS256", subject: user.id, issuer: config.jwtIssuer, audience: config.jwtAudience,
    jwtid: randomUUID(), expiresIn: config.accessTokenMinutes * 60,
  });
}
export function verifyAccessToken(token, config) {
  return jwt.verify(token, config.jwtAccessSecret, {
    algorithms: ["HS256"], issuer: config.jwtIssuer, audience: config.jwtAudience, clockTolerance: 5,
  });
}