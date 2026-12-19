import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { authenticate } from "../middleware/authenticate.js";
import { authController } from "../controllers/auth.controller.js";
export function createAuthRouter(pool, config) {
  const router = Router();
  const controller = authController(pool, config);
  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, limit: config.nodeEnv === "test" ? 100 : 8, standardHeaders: "draft-8", legacyHeaders: false,
    message: { error: { code: "LIMITE_DE_INTENTOS", message: "Demasiados intentos. Intenta más tarde." } },
  });
  const registerLimiter = rateLimit({ windowMs: 60 * 60 * 1000, limit: config.nodeEnv === "test" ? 100 : 5, standardHeaders: "draft-8", legacyHeaders: false });
  router.get("/csrf", controller.seedCsrf);
  router.post("/register", registerLimiter, controller.csrf, controller.register);
  router.post("/login", authLimiter, controller.csrf, controller.login);
  router.post("/google", authLimiter, controller.csrf, controller.google);
  router.post("/refresh", controller.csrf, controller.refresh);
  router.post("/logout", controller.csrf, controller.logout);
  router.get("/me", authenticate(pool, config), controller.me);
  router.get("/provider-profile", authenticate(pool, config), controller.getProviderProfile);
  router.post("/provider-profile", authenticate(pool, config), controller.requestProviderProfile);
  return router;
}