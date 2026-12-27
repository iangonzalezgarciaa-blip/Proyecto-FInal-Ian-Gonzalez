import test, { before, after, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { createHmac, randomUUID } from "node:crypto";
import supertest from "supertest";
import { createPool } from "../src/db/pool.js";
import { createApp } from "../src/app.js";
import { encryptMarketplaceToken } from "../src/utils/marketplace-crypto.js";
import { BUYER_TERMS_TEXT, LISTING_TERMS_TEXT, SELLER_TERMS_TEXT } from "../src/utils/marketplace-legal.js";

const config = {
  nodeEnv: "test",
  port: 4000,
  databaseUrl: process.env.DATABASE_URL,
  databaseSsl: false,
  jwtAccessSecret: "test-only-secret-with-more-than-sixty-four-characters-never-use-in-production",
  jwtIssuer: "thaigax-api-test",
  jwtAudience: "thaigax-web-test",
  accessTokenMinutes: 10,
  refreshTokenDays: 7,
  allowedOrigins: ["http://localhost:5173"],
  cookieSameSite: "lax",
  trustProxy: false,
  googleClientId: "",
  marketplaceOAuthEnabled: false,
  marketplacePaymentsEnabled: false,
  mpClientId: "", mpClientSecret: "", mpRedirectUri: "", mpMarketplaceId: "", mpWebhookSecret: "", mpTokenEncryptionKey: "",
  marketplacePublicApiUrl: "", marketplacePublicAppUrl: "",
  logLevel: "silent",
};

const pool = createPool(config);
const app = createApp({ pool, config, logger: { info() {}, warn() {}, error() {} } });
const api = supertest(app);

before(async () => {
  await pool.query("SELECT 1");
});

beforeEach(async () => {
  await pool.query("DELETE FROM marketplace_payment_events");
  await pool.query("DELETE FROM marketplace_orders");
  await pool.query("DELETE FROM marketplace_products");
  await pool.query("DELETE FROM marketplace_payment_connections");
  await pool.query("DELETE FROM marketplace_seller_acceptances");
  await pool.query("DELETE FROM marketplace_oauth_states");
  await pool.query("DELETE FROM marketplace_sellers");
  await pool.query("DELETE FROM users");
});

after(async () => {
  await pool.end();
});

async function seedCsrf() {
  const response = await api.get("/api/v1/auth/csrf").set("Origin", "http://localhost:5173");
  assert.equal(response.status, 200);
  assert.equal(typeof response.body.data.csrfToken, "string");
  assert.equal(response.headers["access-control-allow-origin"], "http://localhost:5173");
  assert.equal(response.headers["access-control-allow-credentials"], "true");
  const cookie = response.headers["set-cookie"].find((value) => value.startsWith("thaigax_csrf="));
  assert.ok(cookie, "El endpoint CSRF debe establecer la cookie.");
  return { token: response.body.data.csrfToken, cookie: cookie.split(";")[0] };
}

async function register() {
  const csrf = await seedCsrf();
  return api
    .post("/api/v1/auth/register")
    .set("Origin", "http://localhost:5173")
    .set("Cookie", csrf.cookie)
    .set("X-CSRF-Token", csrf.token)
    .send({
      nombre: "Cuenta de Prueba",
      correo: "prueba-" + randomUUID() + "@example.test",
      contrasena: "ClaveSegura!2026",
    });
}

function readCookie(headers, name) {
  const cookie = (headers["set-cookie"] || []).find((value) => value.startsWith(name + "="));
  assert.ok(cookie, "No se recibió la cookie " + name);
  return cookie.split(";")[0].slice(name.length + 1);
}

test("el estado público del marketplace mantiene checkout y OAuth desactivados sin credenciales", async () => {
  const response = await api.get("/api/v1/marketplace/status");
  assert.equal(response.status, 200);
  assert.equal(response.body.data.oauthMarketplaceReady, false);
  assert.equal(response.body.data.checkoutEnabled, false);
  assert.equal(response.body.data.paypalEnabled, false);
  assert.equal(response.body.data.commissionRate, 0.005);
});

test("los borradores legales conservan saltos de línea reales en sus snapshots", () => {
  for (const terms of [SELLER_TERMS_TEXT, LISTING_TERMS_TEXT, BUYER_TERMS_TEXT]) {
    assert.ok(terms.includes(String.fromCharCode(10)), "El documento debe separar sus cláusulas con saltos de línea.");
    assert.equal(terms.includes(String.fromCharCode(92) + "n"), false, "No debe guardar los caracteres literales \\n.");
  }
});

test("el checkout conserva el ID del producto al unir la conexión de pagos del vendedor", async () => {
  const buyer = await register();
  const sellerAccount = await register();
  const adminAccount = await register();
  const originalFetch = globalThis.fetch;
  const originalConfig = {
    marketplacePaymentsEnabled: config.marketplacePaymentsEnabled,
    mpTokenEncryptionKey: config.mpTokenEncryptionKey,
    mpMarketplaceId: config.mpMarketplaceId,
    marketplacePublicApiUrl: config.marketplacePublicApiUrl,
    marketplacePublicAppUrl: config.marketplacePublicAppUrl,
  };
  let preferenceBody;

  try {
    config.marketplacePaymentsEnabled = true;
    config.mpTokenEncryptionKey = Buffer.alloc(32, 7).toString("base64");
    config.mpMarketplaceId = "marketplace-test";
    config.marketplacePublicApiUrl = "https://api.thaigax.test";
    config.marketplacePublicAppUrl = "https://thaigax.test";

    const sellerId = randomUUID();
    await pool.query(
      "INSERT INTO marketplace_sellers (id, user_id, seller_type, legal_name, public_name, rut, legal_address, city, contact_email, contact_phone, start_activity_confirmed, start_activity_reference, tax_compliance_confirmed, tax_compliance_reference, status, reviewed_by, reviewed_at, tax_documents_verified, tax_documents_verified_by, tax_documents_verified_at) " +
      "VALUES ($1,$2,'persona_natural','Vendedor de prueba','Tienda de prueba','11111111-1','Avenida Central 123','Santiago','seller@example.test','+56912345678',TRUE,'Folio de prueba',TRUE,'Certificado de prueba','approved',$3,now(),TRUE,$3,now())",
      [sellerId, sellerAccount.body.data.usuario.id, adminAccount.body.data.usuario.id],
    );

    const productId = randomUUID();
    await pool.query(
      "INSERT INTO marketplace_products (id, seller_id, slug, title, summary, description, category, brand, model, condition, country_of_origin, image_url, price_clp, stock, shipping_method, shipping_cost_clp, delivery_min_days, delivery_max_days, guarantee_text, returns_policy, retracto_applies, retracto_exclusion_basis, listing_terms_version, listing_terms_hash, listing_terms_snapshot, listing_terms_accepted_at, status, price_includes_tax) " +
      "VALUES ($1,$2,'producto-prueba-checkout','Producto de prueba','Producto de prueba para verificar el checkout.','Descripción de prueba suficientemente extensa para cumplir la validación del catálogo.','Tecnología','Marca prueba','Modelo prueba','nuevo','Chile',NULL,10000,1,'Despacho a domicilio',1500,2,5,'Garantía legal aplicable','Se respetan los derechos legales de devolución y retracto.',TRUE,NULL,'test-v1',$3,'Borrador de reglas de publicación',now(),'published',TRUE)",
      [productId, sellerId, "a".repeat(64)],
    );

    await pool.query(
      "INSERT INTO marketplace_payment_connections (seller_id, provider, provider_user_id, access_token_encrypted, refresh_token_encrypted, token_expires_at, scopes) " +
      "VALUES ($1,'mercadopago','123456',$2,$3,now() + interval '1 hour','read write')",
      [sellerId, encryptMarketplaceToken("seller-access-token", config), encryptMarketplaceToken("seller-refresh-token", config)],
    );

    globalThis.fetch = async (url, options) => {
      assert.equal(String(url), "https://api.mercadopago.com/checkout/preferences");
      preferenceBody = JSON.parse(options.body);
      return {
        ok: true,
        status: 201,
        json: async () => ({
          id: "preference-test-123",
          init_point: "https://www.mercadopago.cl/checkout/v1/redirect?pref_id=preference-test-123",
        }),
      };
    };

    const csrf = readCookie(buyer.headers, "thaigax_csrf");
    const response = await api.post("/api/v1/marketplace/products/" + productId + "/checkout")
      .set("Origin", "http://localhost:5173")
      .set("Cookie", "thaigax_csrf=" + csrf)
      .set("X-CSRF-Token", csrf)
      .set("Authorization", "Bearer " + buyer.body.data.accessToken)
      .send({
        aceptarCondiciones: true,
        destinatarioNombre: "Comprador de prueba",
        destinatarioCorreo: "buyer@example.test",
        destinatarioTelefono: "+56987654321",
        direccionEntrega: "Avenida de prueba 456",
        comunaEntrega: "Santiago",
        regionEntrega: "Región Metropolitana",
        instruccionesEntrega: "",
      });

    assert.equal(response.status, 201);
    assert.equal(preferenceBody.items[0].id, productId);
    assert.equal(preferenceBody.marketplace_fee, 60);
    const savedOrder = await pool.query(
      "SELECT product_id, product_price_clp, shipping_cost_clp, commission_base_clp, commission_vat_clp, marketplace_fee_clp FROM marketplace_orders WHERE id = $1",
      [response.body.data.orderId],
    );
    assert.equal(savedOrder.rowCount, 1);
    assert.equal(savedOrder.rows[0].product_id, productId);
    assert.equal(Number(savedOrder.rows[0].product_price_clp), 10000);
    assert.equal(Number(savedOrder.rows[0].shipping_cost_clp), 1500);
    assert.equal(Number(savedOrder.rows[0].commission_base_clp), 50);
    assert.equal(Number(savedOrder.rows[0].commission_vat_clp), 10);
    assert.equal(Number(savedOrder.rows[0].marketplace_fee_clp), 60);
  } finally {
    globalThis.fetch = originalFetch;
    Object.assign(config, originalConfig);
  }
});

test("un webhook de reembolso revierte una orden pagada y un evento tardío no la reactiva", async () => {
  const buyer = await register();
  const sellerAccount = await register();
  const adminAccount = await register();
  const originalFetch = globalThis.fetch;
  const originalConfig = {
    mpTokenEncryptionKey: config.mpTokenEncryptionKey,
    mpWebhookSecret: config.mpWebhookSecret,
  };
  const dataId = "payment-refund-regression";
  const requestId = "request-refund-regression";
  const timestamp = String(Math.floor(Date.now() / 1000));
  const webhookSecret = "secret-for-regression-test";
  let paymentStatus = "refunded";

  try {
    config.mpTokenEncryptionKey = Buffer.alloc(32, 9).toString("base64");
    config.mpWebhookSecret = webhookSecret;
    const sellerId = randomUUID();
    await pool.query(
      "INSERT INTO marketplace_sellers (id, user_id, seller_type, legal_name, public_name, rut, legal_address, city, contact_email, contact_phone, start_activity_confirmed, start_activity_reference, tax_compliance_confirmed, tax_compliance_reference, status, reviewed_by, reviewed_at, tax_documents_verified, tax_documents_verified_by, tax_documents_verified_at) " +
      "VALUES ($1,$2,'persona_natural','Vendedor de prueba','Tienda de prueba','11111111-1','Avenida Central 123','Santiago','seller@example.test','+56912345678',TRUE,'Folio de prueba',TRUE,'Certificado de prueba','approved',$3,now(),TRUE,$3,now())",
      [sellerId, sellerAccount.body.data.usuario.id, adminAccount.body.data.usuario.id],
    );

    const productId = randomUUID();
    await pool.query(
      "INSERT INTO marketplace_products (id, seller_id, slug, title, summary, description, category, condition, country_of_origin, price_clp, stock, shipping_method, shipping_cost_clp, delivery_min_days, delivery_max_days, returns_policy, retracto_applies, listing_terms_version, listing_terms_hash, listing_terms_snapshot, listing_terms_accepted_at, status, price_includes_tax) " +
      "VALUES ($1,$2,'producto-prueba-reembolso','Producto prueba','Resumen de producto para prueba.','Descripción suficientemente extensa para una ficha de producto de prueba.','Tecnología','nuevo','Chile',10000,1,'Despacho a domicilio',1500,2,5,'Se respetan los derechos legales aplicables.',TRUE,'test-v1',$3,'Borrador de reglas',now(),'published',TRUE)",
      [productId, sellerId, "b".repeat(64)],
    );

    await pool.query(
      "INSERT INTO marketplace_payment_connections (seller_id, provider, provider_user_id, access_token_encrypted, refresh_token_encrypted, token_expires_at, scopes) " +
      "VALUES ($1,'mercadopago','123456',$2,$3,now() + interval '1 hour','read write')",
      [sellerId, encryptMarketplaceToken("seller-access-token", config), encryptMarketplaceToken("seller-refresh-token", config)],
    );

    await pool.query(
      "INSERT INTO user_profiles (user_id, profile_id) SELECT $1, id FROM access_profiles WHERE code = 'administrador' ON CONFLICT DO NOTHING",
      [adminAccount.body.data.usuario.id],
    );

    const attentionOrderId = randomUUID();
    await pool.query(
      "INSERT INTO marketplace_orders (id, product_id, seller_id, buyer_user_id, product_snapshot, product_price_clp, shipping_cost_clp, total_clp, commission_base_clp, commission_vat_clp, marketplace_fee_clp, status, buyer_terms_version, buyer_terms_hash, buyer_terms_snapshot, buyer_accepted_at) " +
      "VALUES ($1,$2,$3,$4,'{}'::jsonb,10000,1500,11500,50,10,60,'refund_required','test-v1',$5,'Borrador de condiciones',now())",
      [attentionOrderId, productId, sellerId, buyer.body.data.usuario.id, "d".repeat(64)],
    );

    const buyerQueue = await api.get("/api/v1/marketplace/admin/orders/attention")
      .set("Authorization", "Bearer " + buyer.body.data.accessToken);
    assert.equal(buyerQueue.status, 403);
    const adminQueue = await api.get("/api/v1/marketplace/admin/orders/attention")
      .set("Authorization", "Bearer " + adminAccount.body.data.accessToken);
    assert.equal(adminQueue.status, 200);
    assert.equal(adminQueue.body.data.some((item) => item.id === attentionOrderId), true);

    const orderId = randomUUID();
    await pool.query(
      "INSERT INTO marketplace_orders (id, product_id, seller_id, buyer_user_id, product_snapshot, product_price_clp, shipping_cost_clp, total_clp, commission_base_clp, commission_vat_clp, marketplace_fee_clp, status, provider_payment_id, buyer_terms_version, buyer_terms_hash, buyer_terms_snapshot, buyer_accepted_at) " +
      "VALUES ($1,$2,$3,$4,'{}'::jsonb,10000,1500,11500,50,10,60,'paid',$5,'test-v1',$6,'Borrador de condiciones',now())",
      [orderId, productId, sellerId, buyer.body.data.usuario.id, dataId, "c".repeat(64)],
    );

    globalThis.fetch = async (url) => {
      assert.equal(String(url), "https://api.mercadopago.com/v1/payments/" + dataId);
      return {
        ok: true,
        status: 200,
        json: async () => ({
          id: dataId,
          external_reference: orderId,
          collector_id: "123456",
          currency_id: "CLP",
          transaction_amount: 11500,
          status: paymentStatus,
        }),
      };
    };

    const manifest = "id:" + dataId.toLowerCase() + ";request-id:" + requestId + ";ts:" + timestamp + ";";
    const signature = "ts=" + timestamp + ",v1=" + createHmac("sha256", webhookSecret).update(manifest).digest("hex");
    const webhookUrl = "/api/v1/marketplace/webhooks/mercadopago?data.id=" + dataId + "&order=" + orderId;
    const refund = await api.post(webhookUrl).set("x-signature", signature).set("x-request-id", requestId);
    assert.equal(refund.status, 200);

    let stored = await pool.query("SELECT status FROM marketplace_orders WHERE id = $1", [orderId]);
    assert.equal(stored.rows[0].status, "refunded");

    paymentStatus = "approved";
    const lateApprovalTime = String(Math.floor(Date.now() / 1000));
    const lateManifest = "id:" + dataId.toLowerCase() + ";request-id:" + requestId + "-late;ts:" + lateApprovalTime + ";";
    const lateSignature = "ts=" + lateApprovalTime + ",v1=" + createHmac("sha256", webhookSecret).update(lateManifest).digest("hex");
    const lateApproval = await api.post(webhookUrl).set("x-signature", lateSignature).set("x-request-id", requestId + "-late");
    assert.equal(lateApproval.status, 200);
    stored = await pool.query("SELECT status FROM marketplace_orders WHERE id = $1", [orderId]);
    assert.equal(stored.rows[0].status, "refunded");
  } finally {
    globalThis.fetch = originalFetch;
    Object.assign(config, originalConfig);
  }
});

test("el portal marketplace está disponible públicamente y comienza sin productos", async () => {
  const response = await api.get("/api/v1/marketplace/products");
  assert.equal(response.status, 200);
  assert.deepEqual(response.body.data, []);
});

test("el portal marketplace protege la solicitud de vendedor", async () => {
  const response = await api.post("/api/v1/marketplace/seller").send({});
  assert.equal(response.status, 401);
});

test("la solicitud de vendedor exige CSRF incluso para cuentas autenticadas", async () => {
  const account = await register();
  const response = await api.post("/api/v1/marketplace/seller")
    .set("Authorization", "Bearer " + account.body.data.accessToken)
    .send({});
  assert.equal(response.status, 403);
});

test("la conexión Mercado Pago permanece desactivada mientras falten credenciales", async () => {
  const account = await register();
  const csrf = readCookie(account.headers, "thaigax_csrf");
  const response = await api
    .post("/api/v1/marketplace/seller/connect/mercadopago")
    .set("Origin", "http://localhost:5173")
    .set("Cookie", "thaigax_csrf=" + csrf)
    .set("X-CSRF-Token", csrf)
    .set("Authorization", "Bearer " + account.body.data.accessToken)
    .send({});
  assert.equal(response.status, 503);
  assert.equal(response.body.error.code, "OAUTH_MERCADOPAGO_NO_CONFIGURADO");
});

test("el registro del vendedor guarda aceptación de contrato y mantiene cuenta pendiente hasta revisión", async () => {
  const adminAccount = await register();
  const sellerAccount = await register();
  await pool.query(
    "INSERT INTO user_profiles (user_id, profile_id) SELECT $1, id FROM access_profiles WHERE code = 'administrador' ON CONFLICT DO NOTHING",
    [adminAccount.body.data.usuario.id],
  );

  const sellerCsrf = readCookie(sellerAccount.headers, "thaigax_csrf");
  const submitted = await api.post("/api/v1/marketplace/seller")
    .set("Origin", "http://localhost:5173")
    .set("Cookie", "thaigax_csrf=" + sellerCsrf)
    .set("X-CSRF-Token", sellerCsrf)
    .set("Authorization", "Bearer " + sellerAccount.body.data.accessToken)
    .send({
      tipoPersona: "persona_natural",
      razonSocial: "Emprendedor de Prueba",
      nombrePublico: "Tienda Prueba",
      rut: "11.111.111-1",
      domicilioLegal: "Avenida Central 123, Santiago",
      comuna: "Santiago",
      correoContacto: "vendedor@example.test",
      telefonoContacto: "+56912345678",
      inicioActividades: true,
      referenciaInicioActividades: "Folio SII 123456",
      cumplimientoTributario: true,
      referenciaCumplimientoTributario: "Certificado SII 654321",
      aceptarContrato: true,
    });
  assert.equal(submitted.status, 201);
  assert.equal(submitted.body.data.estado, "pending");
  const acceptance = await pool.query(
    "SELECT accepted, terms_version, terms_hash FROM marketplace_seller_acceptances WHERE seller_id = $1",
    [submitted.body.data.id],
  );
  assert.equal(acceptance.rows[0].accepted, true);
  assert.equal(acceptance.rows[0].terms_version, "2026-12-19-v1");
  assert.match(acceptance.rows[0].terms_hash, /^[a-f0-9]{64}$/);

  const blockedProduct = await api.post("/api/v1/marketplace/seller/products")
    .set("Origin", "http://localhost:5173")
    .set("Cookie", "thaigax_csrf=" + sellerCsrf)
    .set("X-CSRF-Token", sellerCsrf)
    .set("Authorization", "Bearer " + sellerAccount.body.data.accessToken)
    .send({
      titulo: "Cuaderno artesanal A5",
      resumen: "Cuaderno hecho a mano para uso diario.",
      descripcion: "Cuaderno artesanal con tapas resistentes, hojas interiores y encuadernación manual.",
      categoria: "Artesanía",
      condicion: "nuevo",
      origen: "Chile",
      imagenUrl: "",
      precioClp: 5500,
      precioIncluyeImpuestos: true,
      stock: 2,
      metodoEnvio: "Courier a domicilio",
      costoEnvioClp: 1500,
      entregaMinDias: 2,
      entregaMaxDias: 5,
      politicaDevoluciones: "Se respetan todas las condiciones de retracto y garantía legal aplicables.",
      retractoAplica: true,
      aceptarReglasPublicacion: true,
    });
  assert.equal(blockedProduct.status, 403);
  assert.equal(blockedProduct.body.error.code, "VENDEDOR_NO_APROBADO");

  const adminCsrf = readCookie(adminAccount.headers, "thaigax_csrf");
  const unverifiedApproval = await api.patch("/api/v1/marketplace/admin/sellers/" + submitted.body.data.id + "/review")
    .set("Origin", "http://localhost:5173")
    .set("Cookie", "thaigax_csrf=" + adminCsrf)
    .set("X-CSRF-Token", adminCsrf)
    .set("Authorization", "Bearer " + adminAccount.body.data.accessToken)
    .send({ estado: "approved" });
  assert.equal(unverifiedApproval.status, 400);

  const approvedSeller = await api.patch("/api/v1/marketplace/admin/sellers/" + submitted.body.data.id + "/review")
    .set("Origin", "http://localhost:5173")
    .set("Cookie", "thaigax_csrf=" + adminCsrf)
    .set("X-CSRF-Token", adminCsrf)
    .set("Authorization", "Bearer " + adminAccount.body.data.accessToken)
    .send({ estado: "approved", antecedentesTributariosVerificados: true });
  assert.equal(approvedSeller.status, 200);
  assert.equal(approvedSeller.body.data.antecedentesTributariosVerificados, true);
  assert.equal(approvedSeller.body.data.estado, "approved");

  const product = await api.post("/api/v1/marketplace/seller/products")
    .set("Origin", "http://localhost:5173")
    .set("Cookie", "thaigax_csrf=" + sellerCsrf)
    .set("X-CSRF-Token", sellerCsrf)
    .set("Authorization", "Bearer " + sellerAccount.body.data.accessToken)
    .send({
      titulo: "Cuaderno artesanal A5",
      resumen: "Cuaderno hecho a mano para uso diario.",
      descripcion: "Cuaderno artesanal con tapas resistentes, hojas interiores y encuadernación manual.",
      categoria: "Artesanía",
      marca: "Tienda Prueba",
      modelo: "A5",
      condicion: "nuevo",
      origen: "Chile",
      imagenUrl: "",
      precioClp: 5500,
      precioIncluyeImpuestos: true,
      stock: 2,
      metodoEnvio: "Courier a domicilio",
      costoEnvioClp: 1500,
      entregaMinDias: 2,
      entregaMaxDias: 5,
      garantia: "Garantía legal según corresponda.",
      politicaDevoluciones: "Se respetan todas las condiciones de retracto y garantía legal aplicables.",
      retractoAplica: true,
      aceptarReglasPublicacion: true,
    });
  assert.equal(product.status, 201);
  assert.equal(product.body.data.estado, "pending_review");
  const publicBefore = await api.get("/api/v1/marketplace/products");
  assert.equal(publicBefore.body.data.length, 0);

  const approvedProduct = await api.patch("/api/v1/marketplace/admin/products/" + product.body.data.id + "/review")
    .set("Origin", "http://localhost:5173")
    .set("Cookie", "thaigax_csrf=" + adminCsrf)
    .set("X-CSRF-Token", adminCsrf)
    .set("Authorization", "Bearer " + adminAccount.body.data.accessToken)
    .send({ estado: "approved" });
  assert.equal(approvedProduct.status, 200);
  assert.equal(approvedProduct.body.data.estado, "published");

  const publicAfter = await api.get("/api/v1/marketplace/products");
  assert.equal(publicAfter.status, 200);
  assert.equal(publicAfter.body.data.length, 1);
  assert.equal(publicAfter.body.data[0].precioIncluyeImpuestos, true);
  assert.equal(publicAfter.body.data[0].vendedorRut, "11111111-1");
  assert.equal(publicAfter.body.data[0].costoEnvioClp, 1500);
});

test("health responde después de comprobar PostgreSQL", async () => {
  const response = await api.get("/api/v1/health");
  assert.equal(response.status, 200);
  assert.equal(response.body.data.estado, "disponible");
  assert.ok(response.headers["x-request-id"]);
  assert.ok(response.headers["content-security-policy"]);
});

test("el endpoint CSRF inicial devuelve token y cookie para clientes web cross-origin", async () => {
  const csrf = await seedCsrf();
  assert.equal(typeof csrf.token, "string");
  assert.ok(csrf.cookie.startsWith("thaigax_csrf="));

  const secondSeed = await api
    .get("/api/v1/auth/csrf")
    .set("Origin", "http://localhost:5173")
    .set("Cookie", csrf.cookie);
  assert.equal(secondSeed.status, 200);
  assert.equal(secondSeed.body.data.csrfToken, csrf.token);
});

test("registro público rechaza peticiones sin CSRF", async () => {
  const response = await api
    .post("/api/v1/auth/register")
    .set("Origin", "http://localhost:5173")
    .send({
      nombre: "Cuenta sin CSRF",
      correo: "sin-csrf-" + randomUUID() + "@example.test",
      contrasena: "ClaveSegura!2026",
    });
  assert.equal(response.status, 403);
  assert.equal(response.body.error.code, "CSRF_INVALIDO");
});

test("registro crea cuenta cliente y cookie HttpOnly de renovación", async () => {
  const response = await register();
  assert.equal(response.status, 201);
  assert.equal(response.body.data.usuario.perfiles.includes("cliente"), true);
  assert.match(response.body.data.accessToken, /^eyJ/);
  const refreshCookie = response.headers["set-cookie"].find((value) => value.startsWith("thaigax_refresh="));
  const csrfCookie = response.headers["set-cookie"].find((value) => value.startsWith("thaigax_csrf="));
  assert.match(refreshCookie, /HttpOnly/i);
  assert.match(csrfCookie, /SameSite=Lax/i);
  assert.equal(response.body.data.usuario.contrasena, undefined);
  assert.equal(typeof response.body.data.csrfToken, "string");
});

test("registro rechaza campos inesperados y autoasignación de privilegios", async () => {
  const csrf = await seedCsrf();
  const response = await api
    .post("/api/v1/auth/register")
    .set("Origin", "http://localhost:5173")
    .set("Cookie", csrf.cookie)
    .set("X-CSRF-Token", csrf.token)
    .send({
      nombre: "Cuenta de Prueba",
      correo: "extra-" + randomUUID() + "@example.test",
      contrasena: "ClaveSegura!2026",
      perfiles: ["administrador"],
    });
  assert.equal(response.status, 400);
});

test("registro exige contraseña de al menos 12 caracteres", async () => {
  const csrf = await seedCsrf();
  const response = await api
    .post("/api/v1/auth/register")
    .set("Origin", "http://localhost:5173")
    .set("Cookie", csrf.cookie)
    .set("X-CSRF-Token", csrf.token)
    .send({
      nombre: "Cuenta de Prueba",
      correo: "corta-" + randomUUID() + "@example.test",
      contrasena: "Corta123!",
    });
  assert.equal(response.status, 400);
});

test("inicio de sesión rechaza contraseña incorrecta", async () => {
  const created = await register();
  assert.equal(created.status, 201);
  const csrf = readCookie(created.headers, "thaigax_csrf");
  const response = await api
    .post("/api/v1/auth/login")
    .set("Origin", "http://localhost:5173")
    .set("Cookie", "thaigax_csrf=" + csrf)
    .set("X-CSRF-Token", csrf)
    .send({
      correo: created.body.data.usuario.correo,
      contrasena: "NoEsLaClave!2026",
    });
  assert.equal(response.status, 401);
  assert.equal(response.body.error.code, "CREDENCIALES_INVALIDAS");
});

test("JWT permite consultar el perfil real", async () => {
  const created = await register();
  const response = await api
    .get("/api/v1/auth/me")
    .set("Authorization", "Bearer " + created.body.data.accessToken);
  assert.equal(response.status, 200);
  assert.equal(response.body.data.id, created.body.data.usuario.id);
});

test("un JWT alterado no autentica", async () => {
  const created = await register();
  const token = created.body.data.accessToken;
  const [header, payload, signature] = token.split(".");
  const tampered = [header, payload, (signature[0] === "a" ? "b" : "a") + signature.slice(1)].join(".");
  const response = await api.get("/api/v1/auth/me").set("Authorization", "Bearer " + tampered);
  assert.equal(response.status, 401);
});

test("una cuenta cliente no puede crear publicaciones profesionales", async () => {
  const created = await register();
  const response = await api
    .post("/api/v1/services")
    .set("Authorization", "Bearer " + created.body.data.accessToken)
    .send({
      categoria: "desarrollo",
      slug: "servicio-no-autorizado",
      titulo: "Servicio de prueba",
      resumen: "Servicio de prueba con descripción suficiente.",
      descripcion: "Descripción de prueba suficientemente extensa para validar permisos.",
    });
  assert.equal(response.status, 403);
});

test("un origen no incluido en CORS es rechazado", async () => {
  const response = await api.get("/api/v1/services").set("Origin", "https://origen-malicioso.example");
  assert.equal(response.status, 403);
  assert.equal(response.body.error.code, "ORIGEN_NO_PERMITIDO");
});

test("las solicitudes de cotización requieren autenticación y protección CSRF", async () => {
  const unauthenticated = await api.post("/api/v1/quotes").send({
    items: [{ serviceId: "servicio-local", title: "Diseño gráfico" }],
  });
  assert.equal(unauthenticated.status, 401);

  const account = await register();
  const missingCsrf = await api.post("/api/v1/quotes")
    .set("Origin", "http://localhost:5173")
    .set("Authorization", "Bearer " + account.body.data.accessToken)
    .send({ items: [{ serviceId: "servicio-local", title: "Diseño gráfico" }] });
  assert.equal(missingCsrf.status, 403);
  assert.equal(missingCsrf.body.error.code, "CSRF_INVALIDO");
});

test("la cotización guarda en PostgreSQL los ítems, el mensaje y respeta la propiedad de la cuenta", async () => {
  const account = await register();
  const csrf = readCookie(account.headers, "thaigax_csrf");
  const submitted = await api.post("/api/v1/quotes")
    .set("Origin", "http://localhost:5173")
    .set("Cookie", "thaigax_csrf=" + csrf)
    .set("X-CSRF-Token", csrf)
    .set("Authorization", "Bearer " + account.body.data.accessToken)
    .send({
      items: [{ serviceId: "servicio-local-legacy", title: "Desarrollo y mejoras web" }],
      message: "Necesito renovar el sitio web y revisar su versión móvil.",
    });

  assert.equal(submitted.status, 201);
  assert.equal(submitted.body.data.status, "submitted");
  assert.equal(submitted.body.data.items.length, 1);
  assert.equal(submitted.body.data.items[0].titulo, "Desarrollo y mejoras web");

  const stored = await pool.query(
    "SELECT q.status, q.message, qi.service_id, qi.service_title_snapshot " +
    "FROM quote_requests q JOIN quote_request_items qi ON qi.quote_request_id = q.id WHERE q.id = $1",
    [submitted.body.data.id],
  );
  assert.equal(stored.rowCount, 1);
  assert.equal(stored.rows[0].status, "submitted");
  assert.equal(stored.rows[0].message, "Necesito renovar el sitio web y revisar su versión móvil.");
  assert.equal(stored.rows[0].service_id, null);
  assert.equal(stored.rows[0].service_title_snapshot, "Desarrollo y mejoras web");

  const listed = await api.get("/api/v1/quotes")
    .set("Authorization", "Bearer " + account.body.data.accessToken);
  assert.equal(listed.status, 200);
  assert.equal(listed.body.data.length, 1);
  assert.equal(listed.body.data[0].id, submitted.body.data.id);

  const otherAccount = await register();
  const isolated = await api.get("/api/v1/quotes")
    .set("Authorization", "Bearer " + otherAccount.body.data.accessToken);
  assert.equal(isolated.status, 200);
  assert.equal(isolated.body.data.length, 0);

  const forbiddenDetail = await api.get("/api/v1/quotes/" + submitted.body.data.id)
    .set("Authorization", "Bearer " + otherAccount.body.data.accessToken);
  assert.equal(forbiddenDetail.status, 404);
});

test("una solicitud de cotización libre requiere al menos 10 caracteres", async () => {
  const account = await register();
  const csrf = readCookie(account.headers, "thaigax_csrf");
  const invalid = await api.post("/api/v1/quotes")
    .set("Origin", "http://localhost:5173")
    .set("Cookie", "thaigax_csrf=" + csrf)
    .set("X-CSRF-Token", csrf)
    .set("Authorization", "Bearer " + account.body.data.accessToken)
    .send({ items: [], message: "Hola" });
  assert.equal(invalid.status, 400);

  const valid = await api.post("/api/v1/quotes")
    .set("Origin", "http://localhost:5173")
    .set("Cookie", "thaigax_csrf=" + csrf)
    .set("X-CSRF-Token", csrf)
    .set("Authorization", "Bearer " + account.body.data.accessToken)
    .send({ items: [], message: "Quiero una web" });
  assert.equal(valid.status, 201);
  assert.equal(valid.body.data.items.length, 0);
  assert.equal(valid.body.data.message, "Quiero una web");
});

test("favoritos requiere autenticación", async () => {
  const response = await api.get("/api/v1/favorites");
  assert.equal(response.status, 401);
});

test("el catálogo público expone servicios publicados", async () => {
  const response = await api.get("/api/v1/services");
  assert.equal(response.status, 200);
  assert.ok(Array.isArray(response.body.data));
  assert.ok(response.body.data.every((service) => service.slug && service.titulo));
});

test("Google permanece desactivado hasta configurar OAuth en el servidor", async () => {
  const csrf = await seedCsrf();
  const response = await api
    .post("/api/v1/auth/google")
    .set("Origin", "http://localhost:5173")
    .set("Cookie", csrf.cookie)
    .set("X-CSRF-Token", csrf.token)
    .send({ idToken: "x".repeat(120) });
  assert.equal(response.status, 503);
  assert.equal(response.body.error.code, "GOOGLE_NO_CONFIGURADO");
});

test("renovación rota el refresh token y reutilizar uno antiguo revoca toda la familia", async () => {
  const created = await register();
  const oldRefresh = readCookie(created.headers, "thaigax_refresh");
  const oldCsrf = readCookie(created.headers, "thaigax_csrf");
  const oldCookies = "thaigax_refresh=" + oldRefresh + "; thaigax_csrf=" + oldCsrf;

  const firstRefresh = await api
    .post("/api/v1/auth/refresh")
    .set("Origin", "http://localhost:5173")
    .set("Cookie", oldCookies)
    .set("X-CSRF-Token", oldCsrf);
  assert.equal(firstRefresh.status, 200);

  const newRefresh = readCookie(firstRefresh.headers, "thaigax_refresh");
  const newCsrf = readCookie(firstRefresh.headers, "thaigax_csrf");
  assert.notEqual(newRefresh, oldRefresh);
  assert.equal(newCsrf, oldCsrf);

  const replay = await api
    .post("/api/v1/auth/refresh")
    .set("Origin", "http://localhost:5173")
    .set("Cookie", oldCookies)
    .set("X-CSRF-Token", oldCsrf);
  assert.equal(replay.status, 401);

  const afterReplay = await api
    .post("/api/v1/auth/refresh")
    .set("Origin", "http://localhost:5173")
    .set("Cookie", "thaigax_refresh=" + newRefresh + "; thaigax_csrf=" + newCsrf)
    .set("X-CSRF-Token", newCsrf);
  assert.equal(afterReplay.status, 401);
});

test("CSRF bloquea renovación sin un token válido", async () => {
  const created = await register();
  const refresh = readCookie(created.headers, "thaigax_refresh");
  const csrf = readCookie(created.headers, "thaigax_csrf");
  const response = await api
    .post("/api/v1/auth/refresh")
    .set("Origin", "http://localhost:5173")
    .set("Cookie", "thaigax_refresh=" + refresh + "; thaigax_csrf=" + csrf)
    .set("X-CSRF-Token", "invalid-token");
  assert.equal(response.status, 403);
  assert.equal(response.body.error.code, "CSRF_INVALIDO");
});

test("cierre de sesión revoca la sesión y elimina el refresh cookie con CSRF válido", async () => {
  const created = await register();
  const accessToken = created.body.data.accessToken;
  const refresh = readCookie(created.headers, "thaigax_refresh");
  const csrf = readCookie(created.headers, "thaigax_csrf");
  const response = await api
    .post("/api/v1/auth/logout")
    .set("Origin", "http://localhost:5173")
    .set("Cookie", "thaigax_refresh=" + refresh + "; thaigax_csrf=" + csrf)
    .set("X-CSRF-Token", csrf);
  assert.equal(response.status, 204);

  const oldAccessToken = await api
    .get("/api/v1/auth/me")
    .set("Authorization", "Bearer " + accessToken);
  assert.equal(oldAccessToken.status, 401);

  const invalidated = await api
    .post("/api/v1/auth/refresh")
    .set("Origin", "http://localhost:5173")
    .set("Cookie", "thaigax_refresh=" + refresh + "; thaigax_csrf=" + csrf)
    .set("X-CSRF-Token", csrf);
  assert.equal(invalidated.status, 401);
});

test("solo administradores pueden revisar y aprobar perfiles profesionales", async () => {
  const adminAccount = await register();
  const providerAccount = await register();

  await pool.query(
    "INSERT INTO user_profiles (user_id, profile_id) SELECT $1, id FROM access_profiles WHERE code = 'administrador' ON CONFLICT DO NOTHING",
    [adminAccount.body.data.usuario.id],
  );

  const providerRequest = await api
    .post("/api/v1/auth/provider-profile")
    .set("Authorization", "Bearer " + providerAccount.body.data.accessToken)
    .send({
      alias: "profesional-" + randomUUID().slice(0, 8),
      nombrePublico: "Profesional de Prueba",
      descripcion: "Perfil de prueba para verificar el circuito administrativo.",
    });
  assert.equal(providerRequest.status, 201);
  assert.equal(providerRequest.body.data.estado, "pending");

  const providerStatus = await api
    .get("/api/v1/auth/provider-profile")
    .set("Authorization", "Bearer " + providerAccount.body.data.accessToken);
  assert.equal(providerStatus.status, 200);
  assert.equal(providerStatus.body.data.estado, "pending");

  const denied = await api
    .get("/api/v1/admin/providers/pending")
    .set("Authorization", "Bearer " + providerAccount.body.data.accessToken);
  assert.equal(denied.status, 403);

  const pending = await api
    .get("/api/v1/admin/providers/pending")
    .set("Authorization", "Bearer " + adminAccount.body.data.accessToken);
  assert.equal(pending.status, 200);
  assert.ok(pending.body.data.some((item) => item.id === providerRequest.body.data.id));

  const approved = await api
    .patch("/api/v1/admin/providers/" + providerRequest.body.data.id + "/review")
    .set("Authorization", "Bearer " + adminAccount.body.data.accessToken)
    .send({ estado: "approved", comentario: "Antecedentes revisados para esta prueba." });
  assert.equal(approved.status, 200);
  assert.equal(approved.body.data.estado, "approved");

  const publication = await api
    .post("/api/v1/services")
    .set("Authorization", "Bearer " + providerAccount.body.data.accessToken)
    .send({
      categoria: "desarrollo",
      slug: "servicio-validado-" + randomUUID().slice(0, 8),
      titulo: "Servicio profesional validado",
      resumen: "Solución profesional de prueba con alcance claro.",
      descripcion: "Descripción suficientemente extensa para registrar una publicación de prueba en el catálogo.",
      estado: "publicado",
    });
  assert.equal(publication.status, 201);

  const saved = await api
    .post("/api/v1/favorites")
    .set("Authorization", "Bearer " + adminAccount.body.data.accessToken)
    .send({ serviceId: publication.body.data.id });
  assert.equal(saved.status, 201);

  const adminFavorites = await api
    .get("/api/v1/favorites")
    .set("Authorization", "Bearer " + adminAccount.body.data.accessToken);
  assert.ok(adminFavorites.body.data.some((item) => item.id === publication.body.data.id));

  const providerFavorites = await api
    .get("/api/v1/favorites")
    .set("Authorization", "Bearer " + providerAccount.body.data.accessToken);
  assert.equal(providerFavorites.body.data.length, 0);

  const crossAccountDelete = await api
    .delete("/api/v1/favorites/" + publication.body.data.id)
    .set("Authorization", "Bearer " + providerAccount.body.data.accessToken);
  assert.equal(crossAccountDelete.status, 204);

  const stillSaved = await api
    .get("/api/v1/favorites")
    .set("Authorization", "Bearer " + adminAccount.body.data.accessToken);
  assert.ok(stillSaved.body.data.some((item) => item.id === publication.body.data.id));

  const removed = await api
    .delete("/api/v1/favorites/" + publication.body.data.id)
    .set("Authorization", "Bearer " + adminAccount.body.data.accessToken);
  assert.equal(removed.status, 204);

  const emptyAfterRemoval = await api
    .get("/api/v1/favorites")
    .set("Authorization", "Bearer " + adminAccount.body.data.accessToken);
  assert.equal(emptyAfterRemoval.body.data.length, 0);
});

test("un administrador no puede revisar su propio perfil profesional", async () => {
  const account = await register();
  await pool.query(
    "INSERT INTO user_profiles (user_id, profile_id) SELECT $1, id FROM access_profiles WHERE code = 'administrador' ON CONFLICT DO NOTHING",
    [account.body.data.usuario.id],
  );
  const provider = await api
    .post("/api/v1/auth/provider-profile")
    .set("Authorization", "Bearer " + account.body.data.accessToken)
    .send({
      alias: "self-" + randomUUID().slice(0, 8),
      nombrePublico: "Perfil propio",
      descripcion: "Intento de auto revisión de perfil profesional.",
    });
  assert.equal(provider.status, 201);
  const response = await api
    .patch("/api/v1/admin/providers/" + provider.body.data.id + "/review")
    .set("Authorization", "Bearer " + account.body.data.accessToken)
    .send({ estado: "approved" });
  assert.equal(response.status, 403);
  assert.equal(response.body.error.code, "REVISION_INDEPENDIENTE_REQUERIDA");
});
