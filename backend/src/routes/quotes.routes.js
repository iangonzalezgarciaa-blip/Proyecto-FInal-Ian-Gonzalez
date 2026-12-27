import { Router } from "express";
import { authenticate } from "../middleware/authenticate.js";
import { requireCsrf } from "../middleware/csrf.js";
import { quotesController } from "../controllers/quotes.controller.js";

export function createQuotesRouter(pool, config) {
  const router = Router();
  const controller = quotesController(pool);
  router.use(authenticate(pool, config));
  router.get("/", controller.list);
  router.get("/:id", controller.detail);
  router.post("/", requireCsrf, controller.create);
  return router;
}
