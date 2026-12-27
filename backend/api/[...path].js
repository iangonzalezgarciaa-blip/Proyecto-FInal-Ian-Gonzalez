import { createApp } from "../src/app.js";
import { loadConfig } from "../src/config.js";
import { createPool } from "../src/db/pool.js";

let app;

function getApp() {
  if (!app) {
    const config = loadConfig();
    const pool = createPool(config);
    app = createApp({ pool, config });
  }
  return app;
}

export default function handler(request, response) {
  return getApp()(request, response);
}
