import express from "express";
import helmet from "helmet";
import cors from "cors";
import cookieParser from "cookie-parser";
import pino from "pino";
import { rateLimit } from "express-rate-limit";
import { loadConfig } from "./config.js";
import { createPool } from "./db/pool.js";
import { requestId } from "./middleware/request-id.js";
import { errorHandler, notFound } from "./middleware/error-handler.js";
import { createAuthRouter } from "./routes/auth.routes.js";
import { createServicesRouter } from "./routes/services.routes.js";
import { createFavoritesRouter } from "./routes/favorites.routes.js";
import { createAdminRouter } from "./routes/admin.routes.js";
import { createMarketplaceRouter } from "./routes/marketplace.routes.js";
import { createQuotesRouter } from "./routes/quotes.routes.js";

export function createApp({ pool, config, logger = null }) {
  const app = express();
  const log = logger || pino({ level: config.logLevel });
  app.locals.config = config;
  app.locals.logger = log;
  app.disable("x-powered-by");
  app.set("trust proxy", config.trustProxy ? 1 : false);
  app.use(requestId);

  app.use((req, res, next) => {
    const started = process.hrtime.bigint();
    res.on("finish", () => {
      log.info({
        requestId: res.locals.requestId,
        method: req.method,
        path: req.path,
        statusCode: res.statusCode,
        durationMs: Number(process.hrtime.bigint() - started) / 1e6,
      }, "HTTP request");
    });
    next();
  });

  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'none'"],
        baseUri: ["'none'"],
        frameAncestors: ["'none'"],
        formAction: ["'none'"],
        objectSrc: ["'none'"],
        ...(config.nodeEnv === "production" ? { upgradeInsecureRequests: [] } : {}),
      },
    },
    referrerPolicy: { policy: "no-referrer" },
  }));

  app.use(cors({
    origin(origin, callback) {
      if (!origin) return callback(null, false);
      if (config.allowedOrigins.includes(origin)) return callback(null, true);
      const error = new Error("Origen no permitido.");
      error.statusCode = 403;
      error.code = "ORIGEN_NO_PERMITIDO";
      return callback(error);
    },
    credentials: true,
    methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "X-CSRF-Token"],
    exposedHeaders: ["X-Request-ID", "RateLimit"],
    maxAge: 600,
    optionsSuccessStatus: 204,
  }));

  app.use(express.json({ limit: "32kb", strict: true }));
  app.use(cookieParser());

  const globalLimiter = rateLimit({
    windowMs: 60 * 1000,
    limit: 120,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
      error: {
        code: "LIMITE_DE_SOLICITUDES",
        message: "Se alcanzó el límite de solicitudes. Intenta más tarde.",
      },
    },
  });
  app.use("/api/v1", globalLimiter);

  app.get("/api/v1/health", async (_req, res, next) => {
    try {
      await pool.query("SELECT 1");
      res.status(200).json({
        data: { estado: "disponible" },
        meta: { requestId: res.locals.requestId },
      });
    } catch (error) {
      next(error);
    }
  });

  app.use("/api/v1/auth", createAuthRouter(pool, config));
  app.use("/api/v1/services", createServicesRouter(pool, config));
  app.use("/api/v1/favorites", createFavoritesRouter(pool, config));
  app.use("/api/v1/quotes", createQuotesRouter(pool, config));
  app.use("/api/v1/admin", createAdminRouter(pool, config));
  app.use("/api/v1/marketplace", createMarketplaceRouter(pool, config));
  app.use(notFound);
  app.use(errorHandler);
  return app;
}

// Vercel Express adapter: the default export is the serverless HTTP handler.
// The pool and app are cached per warm function instance.
let vercelApp;
export default function vercelHandler(request, response) {
  if (!vercelApp) {
    const config = loadConfig();
    const pool = createPool(config);
    vercelApp = createApp({ pool, config });
  }
  return vercelApp(request, response);
}
