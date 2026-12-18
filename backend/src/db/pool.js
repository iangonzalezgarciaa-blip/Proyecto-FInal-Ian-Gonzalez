import pg from "pg";
const { Pool } = pg;
export function createPool(config) {
  return new Pool({
    connectionString: config.databaseUrl, max: 10, idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 5_000, statement_timeout: 10_000, query_timeout: 12_000,
    application_name: "thaigax-api",
    ssl: config.databaseSsl ? { rejectUnauthorized: true } : false,
  });
}