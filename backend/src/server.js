import "dotenv/config";
import { loadConfig } from "./config.js";
import { createPool } from "./db/pool.js";
import { createApp } from "./app.js";
const config = loadConfig();
const pool = createPool(config);
const app = createApp({ pool, config });
const server = app.listen(config.port, () => process.stdout.write("THAIGAX API escuchando en el puerto " + config.port + "\n"));
let shuttingDown = false;
async function shutdown(signal) {
  if (shuttingDown) return;
  shuttingDown = true;
  process.stdout.write("Cierre solicitado: " + signal + "\n");
  server.close(async () => { await pool.end(); process.exit(0); });
  setTimeout(() => process.exit(1), 10_000).unref();
}
process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));