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
  MP_CLIENT_ID: z.string().default(""),
  MP_CLIENT_SECRET: z.string().default(""),
  MP_REDIRECT_URI: z.string().default(""),
  MP_MARKETPLACE_ID: z.string().default(""),
  MP_WEBHOOK_SECRET: z.string().default(""),
  MP_TOKEN_ENCRYPTION_KEY: z.string().default(""),
  MARKETPLACE_PUBLIC_API_URL: z.string().default(""),
  MARKETPLACE_PUBLIC_APP_URL: z.string().default(""),
  MARKETPLACE_CHECKOUT_ENABLED: z.enum(["true", "false"]).default("false"),
  MARKETPLACE_LEGAL_REVIEWED: z.enum(["true", "false"]).default("false"),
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
  const marketplaceValues = [value.MP_CLIENT_ID, value.MP_CLIENT_SECRET, value.MP_REDIRECT_URI,
    value.MP_MARKETPLACE_ID, value.MP_WEBHOOK_SECRET, value.MP_TOKEN_ENCRYPTION_KEY,
    value.MARKETPLACE_PUBLIC_API_URL, value.MARKETPLACE_PUBLIC_APP_URL];
  const marketplaceOAuthEnabled = Boolean(value.MP_CLIENT_ID && value.MP_CLIENT_SECRET && value.MP_REDIRECT_URI && value.MP_TOKEN_ENCRYPTION_KEY && value.MARKETPLACE_PUBLIC_APP_URL);
  const marketplacePaymentsEnabled = value.MARKETPLACE_CHECKOUT_ENABLED === "true"
    && value.MARKETPLACE_LEGAL_REVIEWED === "true" && marketplaceValues.every(Boolean);
  if (value.MARKETPLACE_CHECKOUT_ENABLED === "true" && !marketplacePaymentsEnabled) {
    throw new Error("El checkout del marketplace requiere credenciales, URLs públicas y revisión legal marcada.");
  }
  if (value.MP_TOKEN_ENCRYPTION_KEY) {
    let tokenKey;
    try { tokenKey = Buffer.from(value.MP_TOKEN_ENCRYPTION_KEY, "base64"); } catch { tokenKey = Buffer.alloc(0); }
    if (tokenKey.length !== 32) throw new Error("MP_TOKEN_ENCRYPTION_KEY debe ser una clave Base64 de 32 bytes.");
  }
  for (const [name, raw] of [["MP_REDIRECT_URI", value.MP_REDIRECT_URI], ["MARKETPLACE_PUBLIC_API_URL", value.MARKETPLACE_PUBLIC_API_URL], ["MARKETPLACE_PUBLIC_APP_URL", value.MARKETPLACE_PUBLIC_APP_URL]]) {
    if (!raw) continue;
    let parsed;
    try { parsed = new URL(raw); } catch { throw new Error(name + " debe ser una URL válida."); }
    if (value.NODE_ENV === "production" && parsed.protocol !== "https:") throw new Error(name + " debe usar HTTPS en producción.");
    if (parsed.origin !== raw.replace(/\/$/, "") && name !== "MP_REDIRECT_URI") throw new Error(name + " debe ser un origen sin rutas.");
  }
  return Object.freeze({
    marketplaceOAuthEnabled,
    marketplacePaymentsEnabled,
    mpClientId: value.MP_CLIENT_ID,
    mpClientSecret: value.MP_CLIENT_SECRET,
    mpRedirectUri: value.MP_REDIRECT_URI,
    mpMarketplaceId: value.MP_MARKETPLACE_ID,
    mpWebhookSecret: value.MP_WEBHOOK_SECRET,
    mpTokenEncryptionKey: value.MP_TOKEN_ENCRYPTION_KEY,
    marketplacePublicApiUrl: value.MARKETPLACE_PUBLIC_API_URL.replace(/\/$/, ""),
    marketplacePublicAppUrl: value.MARKETPLACE_PUBLIC_APP_URL.replace(/\/$/, ""),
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