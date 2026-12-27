import pg from "pg";
const { Pool } = pg;

export function normalizeDatabaseUrlForTls(connectionString) {
  const url = new URL(connectionString);
  const sslMode = url.searchParams.get("sslmode");
  if (["disable", "allow", "prefer", "require", "verify-ca"].includes(sslMode)) {
    url.searchParams.set("sslmode", "verify-full");
  }
  return url.toString();
}

export function createPool(config) {
  const connectionString = config.databaseSsl
    ? normalizeDatabaseUrlForTls(config.databaseUrl)
    : config.databaseUrl;
  return new Pool({
    connectionString,
    max: 10,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 5_000,
    statement_timeout: 10_000,
    query_timeout: 12_000,
    application_name: "thaigax-api",
    ssl: config.databaseSsl ? { rejectUnauthorized: true } : false,
  });
}
