import { Router } from "express";
import { authenticate, requireProfiles } from "../middleware/authenticate.js";
import { requireCsrf } from "../middleware/csrf.js";
import { marketplaceController } from "../controllers/marketplace.controller.js";

export function createMarketplaceRouter(pool, config) {
  const router = Router();
  const controller = marketplaceController(pool, config);
  const auth = authenticate(pool, config);
  const csrf = requireCsrf;

  router.get("/status", controller.status);
  router.get("/products", controller.listProducts);
  router.get("/products/:slug", controller.productDetail);
  router.get("/oauth/mercadopago/callback", controller.mercadoPagoCallback);
  router.post("/webhooks/mercadopago", controller.mercadoPagoWebhook);

  router.get("/seller/me", auth, controller.getSeller);
  router.post("/seller", auth, csrf, controller.submitSeller);
  router.get("/seller/products", auth, controller.listOwnProducts);
  router.post("/seller/products", auth, csrf, controller.createProduct);
  router.post("/seller/connect/mercadopago", auth, csrf, controller.connectMercadoPago);
  router.post("/products/:id/checkout", auth, csrf, controller.createCheckout);
  router.get("/orders", auth, controller.listOrders);
  router.get("/orders/:id", auth, controller.orderDetail);

  const admin = [auth, requireProfiles("administrador")];
  const adminWrite = [auth, requireProfiles("administrador"), csrf];
  router.get("/admin/orders/attention", ...admin, controller.adminAttentionOrders);
  router.get("/admin/sellers/pending", ...admin, controller.adminPendingSellers);
  router.patch("/admin/sellers/:id/review", ...adminWrite, controller.adminReviewSeller);
  router.get("/admin/products/pending", ...admin, controller.adminPendingProducts);
  router.patch("/admin/products/:id/review", ...adminWrite, controller.adminReviewProduct);

  return router;
}
