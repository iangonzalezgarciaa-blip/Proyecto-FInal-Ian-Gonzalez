import { z } from "zod";

const schema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  DATABASE_URL: z.string().url().refine(
    (value) => value.startsWith("postgres://") || value.startsWith("postgresql://"),
    "Debe ser una URL PostgreSQL válida.",
  ),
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
  if (!result.success) {
    throw new Error("Configuración inválida: " + result.error.issues.map((issue) => issue.path.join(".") + ": " + issue.message).join("; "));
  }
  const value = result.data;
  const allowedOrigins = value.CORS_ORIGINS.split(",").map((origin) => origin.trim()).filter(Boolean);
  if (!allowedOrigins.length || allowedOrigins.includes("*")) {
    throw new Error("CORS_ORIGINS exige orígenes concretos; no se permite '*'.");
  }
  for (const origin of allowedOrigins) {
    let parsed;
    try {
      parsed = new URL(origin);
    } catch {
      throw new Error("Cada CORS_ORIGINS debe ser un origen URL válido.");
    }
    if (!["http:", "https:"].includes(parsed.protocol) || parsed.origin !== origin) {
      throw new Error("CORS_ORIGINS solo admite orígenes exactos sin rutas ni comodines.");
    }
    if (value.NODE_ENV === "production" && parsed.protocol !== "https:") {
      throw new Error("En producción, CORS_ORIGINS debe usar HTTPS.");
    }
  }
  if (value.NODE_ENV === "production" && value.DATABASE_SSL !== "true") {
    throw new Error("La conexión PostgreSQL debe usar TLS en producción.");
  }
  if (value.COOKIE_SAME_SITE === "none" && value.NODE_ENV !== "production") {
    throw new Error("COOKIE_SAME_SITE=none requiere HTTPS en producción.");
  }
  return Object.freeze({
    nodeEnv: value.NODE_ENV,
    port: value.PORT,
    databaseUrl: value.DATABASE_URL,
    databaseSsl: value.DATABASE_SSL === "true",
    jwtAccessSecret: value.JWT_ACCESS_SECRET,
    jwtIssuer: value.JWT_ISSUER,
    jwtAudience: value.JWT_AUDIENCE,
    accessTokenMinutes: value.ACCESS_TOKEN_MINUTES,
    refreshTokenDays: value.REFRESH_TOKEN_DAYS,
    allowedOrigins: Object.freeze(allowedOrigins),
    cookieSameSite: value.COOKIE_SAME_SITE,
    trustProxy: value.TRUST_PROXY === "true",
    googleClientId: value.GOOGLE_CLIENT_ID,
    logLevel: value.LOG_LEVEL,
  });
}