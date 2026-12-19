import { Router } from "express";
import { authenticate, requireProfiles } from "../middleware/authenticate.js";
import { servicesController } from "../controllers/services.controller.js";
export function createServicesRouter(pool, config) {
  const router = Router();
  const controller = servicesController(pool);
  router.get("/", controller.list);
  router.get("/:slug", controller.detail);
  router.post("/", authenticate(pool, config), requireProfiles("proveedor", "administrador"), controller.create);
  router.patch("/:id", authenticate(pool, config), requireProfiles("proveedor", "administrador"), controller.update);
  router.delete("/:id", authenticate(pool, config), requireProfiles("proveedor", "administrador"), controller.archive);
  return router;
}