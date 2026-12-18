import "dotenv/config";
import { readdir, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { loadConfig } from "../config.js";
import { createPool } from "./pool.js";

const directory = dirname(fileURLToPath(import.meta.url));
const migrationDirectory = join(directory, "migrations");
const config = loadConfig();
const pool = createPool(config);
const lockClient = await pool.connect();

try {
  await lockClient.query("SELECT pg_advisory_lock(74209133)");
  await lockClient.query("CREATE TABLE IF NOT EXISTS schema_migrations (name TEXT PRIMARY KEY, applied_at TIMESTAMPTZ NOT NULL DEFAULT now())");
  const files = (await readdir(migrationDirectory)).filter((name) => name.endsWith(".sql")).sort();

  for (const name of files) {
    const existing = await lockClient.query("SELECT 1 FROM schema_migrations WHERE name = $1", [name]);
    if (existing.rowCount) continue;

    const sql = await readFile(join(migrationDirectory, name), "utf8");
    try {
      await lockClient.query("BEGIN");
      await lockClient.query(sql);
      await lockClient.query("INSERT INTO schema_migrations (name) VALUES ($1)", [name]);
      await lockClient.query("COMMIT");
      process.stdout.write("Migración aplicada: " + name + "\n");
    } catch (error) {
      await lockClient.query("ROLLBACK");
      throw error;
    }
  }
} catch (error) {
  process.stderr.write("Falló la migración: " + error.message + "\n");
  process.exitCode = 1;
} finally {
  try {
    await lockClient.query("SELECT pg_advisory_unlock(74209133)");
  } catch (error) {
    process.stderr.write("No se pudo liberar el bloqueo de migración: " + error.message + "\n");
  }
  lockClient.release();
  await pool.end();
}