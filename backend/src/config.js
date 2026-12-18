import { z } from "zod";
const schema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  DATABASE_URL: z.string().min(1),
  DATABASE_SSL: z.enum(["true", "false"]).default("false"),
  JWT_ACCESS_SECRET: z.string().min(64, "JWT_ACCESS_SECRET debe tener al menos 64 caracteres."),
  JWT_ISSUER: z.string().min(1).default("thaigax-api"),
  JWT_AUDIENCE: z.string().min(1).default("thaigax-web"),
  ACCESS_TOKEN_MINUTES: z.coerce.number().int().min(5).max(15).default(10),
  REFRESH_TOKEN_DAYS: z.coerce.number().int().min(1).max(30).default(7),
  CORS_ORIGINS: z.string().min(1),
  COOKIE_SAME_SITE: z.enum(["lax", "strict", "none"]).default("lax"),
  TRUST_PROXY: z.enum(["true", "false"]).default("false"),
  GOOGLE_CLIENT_ID: z.string().default(""),
  LOG_LEVEL: z.enum(["fatal", "error", "warn", "info", "debug", "trace", "silent"]).default("info"),
});
export function loadConfig(source = process.env) {
  const result = schema.safeParse(source);
  if (!result.success) throw new Error("Configuración inválida: " + result.error.issues.map((i) => i.path.join(".") + ": " + i.message).join("; "));
  const v = result.data;
  const allowedOrigins = v.CORS_ORIGINS.split(",").map((x) => x.trim()).filter(Boolean);
  if (!allowedOrigins.length || allowedOrigins.includes("*")) throw new Error("CORS_ORIGINS exige orígenes concretos; no se permite '*'.");
  if (v.COOKIE_SAME_SITE === "none" && v.NODE_ENV !== "production") throw new Error("COOKIE_SAME_SITE=none requiere HTTPS en producción.");
  return Object.freeze({
    nodeEnv: v.NODE_ENV, port: v.PORT, databaseUrl: v.DATABASE_URL, databaseSsl: v.DATABASE_SSL === "true",
    jwtAccessSecret: v.JWT_ACCESS_SECRET, jwtIssuer: v.JWT_ISSUER, jwtAudience: v.JWT_AUDIENCE,
    accessTokenMinutes: v.ACCESS_TOKEN_MINUTES, refreshTokenDays: v.REFRESH_TOKEN_DAYS,
    allowedOrigins: Object.freeze(allowedOrigins), cookieSameSite: v.COOKIE_SAME_SITE,
    trustProxy: v.TRUST_PROXY === "true", googleClientId: v.GOOGLE_CLIENT_ID, logLevel: v.LOG_LEVEL,
  });
}