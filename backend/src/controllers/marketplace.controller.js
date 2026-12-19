import { randomBytes } from "node:crypto";
import { z } from "zod";
import { AppError } from "../middleware/error-handler.js";
import { BUYER_TERMS_TEXT, BUYER_TERMS_VERSION, LISTING_TERMS_TEXT, LISTING_TERMS_VERSION,
  SELLER_TERMS_TEXT, SELLER_TERMS_VERSION, hashLegalText } from "../utils/marketplace-legal.js";
import { decryptMarketplaceToken, encryptMarketplaceToken, hashMarketplaceValue,
  verifyMercadoPagoWebhook } from "../utils/marketplace-crypto.js";

const rutSchema = z.string().trim().transform((value) => value.replace(/\./g, "").toUpperCase())
  .refine((value) => /^\d{7,8}-[\dK]$/.test(value), "Ingresa un RUT chileno con guion y dígito verificador.");

function rutValido(value) {
  const [number, verifier] = value.split("-");
  let sum = 0;
  let multiplier = 2;
  for (let index = number.length - 1; index >= 0; index -= 1) {
    sum += Number(number[index]) * multiplier;
    multiplier = multiplier === 7 ? 2 : multiplier + 1;
  }
  const remainder = 11 - (sum % 11);
  const expected = remainder === 11 ? "0" : remainder === 10 ? "K" : String(remainder);
  return verifier === expected;
}

const sellerSchema = z.object({
  tipoPersona: z.enum(["persona_natural", "persona_juridica"]),
  razonSocial: z.string().trim().min(2).max(180),
  nombrePublico: z.string().trim().min(2).max(120),
  rut: rutSchema,
  domicilioLegal: z.string().trim().min(8).max(240),
  comuna: z.string().trim().min(2).max(100),
  correoContacto: z.string().trim().email().max(254),
  telefonoContacto: z.string().trim().min(8).max(40),
  representanteNombre: z.string().trim().min(2).max(160).optional(),
  representanteRut: rutSchema.optional(),
  inicioActividades: z.literal(true),
  referenciaInicioActividades: z.string().trim().min(6).max(160),
  cumplimientoTributario: z.literal(true),
  referenciaCumplimientoTributario: z.string().trim().min(6).max(160),
  aceptarContrato: z.literal(true),
}).strict().superRefine((value, context) => {
  if (!rutValido(value.rut)) {
    context.addIssue({ code: "custom", path: ["rut"], message: "El RUT no supera la validación del dígito verificador." });
  }
  if (value.representanteRut && !rutValido(value.representanteRut)) {
    context.addIssue({ code: "custom", path: ["representanteRut"], message: "El RUT del representante no es válido." });
  }
  if (value.tipoPersona === "persona_juridica" && (!value.representanteNombre || !value.representanteRut)) {
    context.addIssue({ code: "custom", path: ["representanteNombre"], message: "Para una persona jurídica debes identificar a su representante legal." });
  }
});

const checkoutSchema = z.object({
  aceptarCondiciones: z.literal(true),
  destinatarioNombre: z.string().trim().min(2).max(120),
  destinatarioCorreo: z.string().trim().email().max(254),
  destinatarioTelefono: z.string().trim().min(8).max(40),
  direccionEntrega: z.string().trim().min(8).max(240),
  comunaEntrega: z.string().trim().min(2).max(100),
  regionEntrega: z.string().trim().min(2).max(100),
  instruccionesEntrega: z.string().trim().max(500).optional().default(""),
}).strict();

const productSchema = z.object({
  titulo: z.string().trim().min(5).max(140),
  resumen: z.string().trim().min(12).max(280),
  descripcion: z.string().trim().min(30).max(12000),
  categoria: z.string().trim().min(2).max(80),
  marca: z.string().trim().max(100).optional().default(""),
  modelo: z.string().trim().max(100).optional().default(""),
  condicion: z.enum(["nuevo", "usado", "reacondicionado"]),
  origen: z.string().trim().min(2).max(100),
  imagenUrl: z.string().trim().url().max(2000).optional().or(z.literal("")).default(""),
  precioClp: z.number().int().min(200).max(500_000_000),
  precioIncluyeImpuestos: z.literal(true),
  stock: z.number().int().min(1).max(100_000),
  metodoEnvio: z.string().trim().min(4).max(120),
  costoEnvioClp: z.number().int().min(0).max(100_000_000),
  entregaMinDias: z.number().int().min(0).max(365),
  entregaMaxDias: z.number().int().min(0).max(365),
  garantia: z.string().trim().max(1500).optional().default(""),
  politicaDevoluciones: z.string().trim().min(20).max(3000),
  retractoAplica: z.boolean().default(true),
  fundamentoExclusionRetracto: z.string().trim().max(1000).optional().default(""),
  aceptarReglasPublicacion: z.literal(true),
}).strict().superRefine((value, context) => {
  if (value.entregaMaxDias < value.entregaMinDias) {
    context.addIssue({ code: "custom", path: ["entregaMaxDias"], message: "El plazo máximo no puede ser menor al mínimo." });
  }
  if (value.imagenUrl && !value.imagenUrl.startsWith("https://")) {
    context.addIssue({ code: "custom", path: ["imagenUrl"], message: "La imagen debe utilizar HTTPS." });
  }
  if (!value.retractoAplica && value.fundamentoExclusionRetracto.length < 20) {
    context.addIssue({ code: "custom", path: ["fundamentoExclusionRetracto"], message: "Debes explicar la excepción legal concreta que invocas." });
  }
});

function publicSeller(row) {
  if (!row) return null;
  return {
    id: row.id,
    tipoPersona: row.seller_type,
    razonSocial: row.legal_name,
    nombrePublico: row.public_name,
    rut: row.rut,
    domicilioLegal: row.legal_address,
    comuna: row.city,
    correoContacto: row.contact_email,
    telefonoContacto: row.contact_phone,
    representanteNombre: row.representative_name,
    referenciaInicioActividades: row.start_activity_reference,
    referenciaCumplimientoTributario: row.tax_compliance_reference,
    inicioActividades: row.start_activity_confirmed,
    cumplimientoTributario: row.tax_compliance_confirmed,
    antecedentesTributariosVerificados: Boolean(row.tax_documents_verified),
    antecedentesTributariosVerificadosEn: row.tax_documents_verified_at,
    estado: row.status,
    observacionRevision: row.review_note,
    solicitadoEn: row.created_at,
    revisadoEn: row.reviewed_at,
    mercadopagoConectado: Boolean(row.mp_connected),
    cuentaMercadoPago: row.mp_provider_user_id || null,
  };
}

function publicProduct(row) {
  return {
    id: row.id,
    slug: row.slug,
    titulo: row.title,
    resumen: row.summary,
    descripcion: row.description,
    categoria: row.category,
    marca: row.brand,
    modelo: row.model,
    condicion: row.condition,
    origen: row.country_of_origin,
    imagenUrl: row.image_url,
    precioClp: Number(row.price_clp),
    stock: Number(row.stock),
    metodoEnvio: row.shipping_method,
    costoEnvioClp: Number(row.shipping_cost_clp),
    entregaMinDias: row.delivery_min_days,
    entregaMaxDias: row.delivery_max_days,
    garantia: row.guarantee_text,
    precioIncluyeImpuestos: row.price_includes_tax,
    politicaDevoluciones: row.returns_policy,
    retractoAplica: row.retracto_applies,
    fundamentoExclusionRetracto: row.retracto_exclusion_basis,
    vendedor: row.seller_public_name,
    vendedorNombreLegal: row.seller_legal_name,
    vendedorRut: row.seller_rut,
    vendedorDomicilio: row.seller_address,
    vendedorTelefono: row.seller_phone,
    vendedorContacto: row.seller_contact_email,
    creadoEn: row.created_at,
  };
}

function slugify(value) {
  return value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 110);
}

async function fetchMercadoPago(path, token, options = {}) {
  const response = await fetch("https://api.mercadopago.com" + path, {
    ...options,
    signal: AbortSignal.timeout(15_000),
    headers: {
      Authorization: "Bearer " + token,
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error("Mercado Pago rechazó la operación.");
    error.providerStatus = response.status;
    error.providerCode = body?.cause?.[0]?.code || body?.error || "MP_ERROR";
    throw error;
  }
  return body;
}

async function getSellerAccessToken(pool, connection, config) {
  if (new Date(connection.token_expires_at).getTime() > Date.now() + 120_000) {
    return decryptMarketplaceToken(connection.access_token_encrypted, config);
  }
  const currentRefresh = decryptMarketplaceToken(connection.refresh_token_encrypted, config);
  const response = await fetch("https://api.mercadopago.com/oauth/token", {
    method: "POST",
    signal: AbortSignal.timeout(15_000),
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      client_id: config.mpClientId,
      client_secret: config.mpClientSecret,
      grant_type: "refresh_token",
      refresh_token: currentRefresh,
    }),
  });
  const tokens = await response.json().catch(() => ({}));
  if (!response.ok || !tokens.access_token || !tokens.refresh_token) {
    throw new AppError(503, "MERCADOPAGO_REAUTORIZACION_REQUERIDA", "La conexión con Mercado Pago venció. El vendedor debe volver a conectar su cuenta.");
  }
  await pool.query(
    "UPDATE marketplace_payment_connections SET access_token_encrypted = $1, refresh_token_encrypted = $2, token_expires_at = $3, updated_at = now() WHERE id = $4",
    [encryptMarketplaceToken(tokens.access_token, config), encryptMarketplaceToken(tokens.refresh_token, config),
      new Date(Date.now() + Number(tokens.expires_in || 15552000) * 1000), connection.id],
  );
  return tokens.access_token;
}

export function marketplaceController(pool, config) {
  const status = async (_req, res) => {
    res.status(200).json({
      data: {
        oauthMarketplaceReady: Boolean(config.marketplaceOAuthEnabled),
        checkoutEnabled: Boolean(config.marketplacePaymentsEnabled),
        provider: "Mercado Pago",
        paypalEnabled: false,
        commissionRate: 0.005,
        commissionVatRate: 0.19,
        commissionBase: "precio del producto, sin despacho",
        sellerTermsVersion: SELLER_TERMS_VERSION,
        listingTermsVersion: LISTING_TERMS_VERSION,
        buyerTermsVersion: BUYER_TERMS_VERSION,
      },
      meta: { requestId: res.locals.requestId },
    });
  };

  const listProducts = async (req, res) => {
    const search = typeof req.query.busqueda === "string" ? req.query.busqueda.trim().slice(0, 100) : "";
    const category = typeof req.query.categoria === "string" ? req.query.categoria.trim().slice(0, 80) : "";
    const result = await pool.query(
      "SELECT p.*, s.public_name AS seller_public_name, s.contact_email AS seller_contact_email, s.legal_name AS seller_legal_name, s.rut AS seller_rut, s.legal_address AS seller_address, s.contact_phone AS seller_phone " +
      "FROM marketplace_products p JOIN marketplace_sellers s ON s.id = p.seller_id " +
      "WHERE p.status = 'published' AND p.stock > 0 AND s.status = 'approved' " +
      "AND ($1 = '' OR p.title ILIKE '%' || $1 || '%' OR p.summary ILIKE '%' || $1 || '%') " +
      "AND ($2 = '' OR p.category = $2) ORDER BY p.created_at DESC LIMIT 100",
      [search, category],
    );
    res.status(200).json({ data: result.rows.map(publicProduct), meta: { requestId: res.locals.requestId } });
  };

  const productDetail = async (req, res) => {
    const result = await pool.query(
      "SELECT p.*, s.public_name AS seller_public_name, s.contact_email AS seller_contact_email, s.legal_name AS seller_legal_name, s.rut AS seller_rut, s.legal_address AS seller_address, s.contact_phone AS seller_phone " +
      "FROM marketplace_products p JOIN marketplace_sellers s ON s.id = p.seller_id " +
      "WHERE p.slug = $1 AND p.status = 'published' AND p.stock > 0 AND s.status = 'approved'",
      [req.params.slug],
    );
    if (!result.rowCount) throw new AppError(404, "PRODUCTO_NO_ENCONTRADO", "No se encontró el producto o no está disponible.");
    res.status(200).json({ data: publicProduct(result.rows[0]), meta: { requestId: res.locals.requestId } });
  };

  const getSeller = async (req, res) => {
    const result = await pool.query(
      "SELECT s.*, (c.id IS NOT NULL) AS mp_connected, c.provider_user_id AS mp_provider_user_id " +
      "FROM marketplace_sellers s LEFT JOIN marketplace_payment_connections c ON c.seller_id = s.id WHERE s.user_id = $1",
      [req.auth.id],
    );
    res.status(200).json({ data: publicSeller(result.rows[0] || null), meta: { requestId: res.locals.requestId } });
  };

  const submitSeller = async (req, res) => {
    const input = sellerSchema.parse(req.body);
    if (!rutValido(input.rut) || (input.representanteRut && !rutValido(input.representanteRut))) {
      throw new AppError(400, "RUT_INVALIDO", "El RUT no supera la validación del dígito verificador.");
    }
    const existing = await pool.query("SELECT id FROM marketplace_sellers WHERE user_id = $1 OR rut = $2", [req.auth.id, input.rut]);
    if (existing.rowCount) throw new AppError(409, "VENDEDOR_EXISTENTE", "Ya existe una solicitud de vendedor para esta cuenta o RUT.");
    const client = await pool.connect();
    let seller;
    try {
      await client.query("BEGIN");
      const inserted = await client.query(
        "INSERT INTO marketplace_sellers (user_id, seller_type, legal_name, public_name, rut, legal_address, city, contact_email, contact_phone, representative_name, representative_rut, start_activity_confirmed, start_activity_reference, tax_compliance_confirmed, tax_compliance_reference) " +
        "VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,TRUE,$12,TRUE,$13) RETURNING *",
        [req.auth.id, input.tipoPersona, input.razonSocial, input.nombrePublico, input.rut, input.domicilioLegal, input.comuna,
          input.correoContacto, input.telefonoContacto, input.representanteNombre || null, input.representanteRut || null,
          input.referenciaInicioActividades, input.referenciaCumplimientoTributario],
      );
      seller = inserted.rows[0];
      await client.query(
        "INSERT INTO marketplace_seller_acceptances (seller_id, user_id, terms_version, terms_hash, terms_snapshot, accepted, request_id) VALUES ($1,$2,$3,$4,$5,TRUE,$6)",
        [seller.id, req.auth.id, SELLER_TERMS_VERSION, hashLegalText(SELLER_TERMS_TEXT), SELLER_TERMS_TEXT, res.locals.requestId],
      );
      await client.query(
        "INSERT INTO audit_events (actor_user_id, action, entity_type, entity_id, request_id, details) VALUES ($1, 'marketplace.seller_requested', 'marketplace_seller', $2, $3, $4::jsonb)",
        [req.auth.id, seller.id, res.locals.requestId, JSON.stringify({ termsVersion: SELLER_TERMS_VERSION })],
      );
      await client.query("COMMIT");
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
    res.status(201).json({ data: publicSeller(seller), meta: { requestId: res.locals.requestId } });
  };

  const listOwnProducts = async (req, res) => {
    const result = await pool.query(
      "SELECT p.*, s.public_name AS seller_public_name, s.contact_email AS seller_contact_email, s.legal_name AS seller_legal_name, s.rut AS seller_rut, s.legal_address AS seller_address, s.contact_phone AS seller_phone " +
      "FROM marketplace_products p JOIN marketplace_sellers s ON s.id = p.seller_id " +
      "WHERE s.user_id = $1 ORDER BY p.created_at DESC LIMIT 100",
      [req.auth.id],
    );
    res.status(200).json({ data: result.rows.map(publicProduct), meta: { requestId: res.locals.requestId } });
  };

  const createProduct = async (req, res) => {
    const input = productSchema.parse(req.body);
    const sellerResult = await pool.query("SELECT id, status FROM marketplace_sellers WHERE user_id = $1", [req.auth.id]);
    const seller = sellerResult.rows[0];
    if (!seller || seller.status !== "approved") throw new AppError(403, "VENDEDOR_NO_APROBADO", "Tu cuenta de vendedor debe estar verificada antes de publicar productos.");
    const slug = slugify(input.titulo) + "-" + randomBytes(3).toString("hex");
    const inserted = await pool.query(
      "INSERT INTO marketplace_products (seller_id, slug, title, summary, description, category, brand, model, condition, country_of_origin, image_url, price_clp, stock, shipping_method, shipping_cost_clp, delivery_min_days, delivery_max_days, guarantee_text, returns_policy, retracto_applies, retracto_exclusion_basis, listing_terms_version, listing_terms_hash, listing_terms_snapshot, listing_terms_accepted_at, status) " +
      "VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24,now(),'pending_review') " +
      "RETURNING id, slug, title, status, price_clp, created_at",
      [seller.id, slug, input.titulo, input.resumen, input.descripcion, input.categoria, input.marca || null, input.modelo || null,
        input.condicion, input.origen, input.imagenUrl || null, input.precioClp, input.stock, input.metodoEnvio,
        input.costoEnvioClp, input.entregaMinDias, input.entregaMaxDias, input.garantia || "", input.politicaDevoluciones,
        input.retractoAplica, input.fundamentoExclusionRetracto || null, LISTING_TERMS_VERSION, hashLegalText(LISTING_TERMS_TEXT),
        LISTING_TERMS_TEXT],
    );
    await pool.query(
      "INSERT INTO audit_events (actor_user_id, action, entity_type, entity_id, request_id, details) VALUES ($1, 'marketplace.product_submitted', 'marketplace_product', $2, $3, $4::jsonb)",
      [req.auth.id, inserted.rows[0].id, res.locals.requestId, JSON.stringify({ status: "pending_review", termsVersion: LISTING_TERMS_VERSION })],
    );
    res.status(201).json({ data: { id: inserted.rows[0].id, slug: inserted.rows[0].slug, titulo: inserted.rows[0].title, estado: inserted.rows[0].status, precioClp: Number(inserted.rows[0].price_clp) }, meta: { requestId: res.locals.requestId } });
  };

  const connectMercadoPago = async (req, res) => {
    if (!config.marketplaceOAuthEnabled) throw new AppError(503, "OAUTH_MERCADOPAGO_NO_CONFIGURADO", "La conexión con Mercado Pago requiere que THAIGAX configure su aplicación de marketplace.");
    const seller = await pool.query("SELECT id FROM marketplace_sellers WHERE user_id = $1 AND status = 'approved'", [req.auth.id]);
    if (!seller.rowCount) throw new AppError(403, "VENDEDOR_NO_APROBADO", "Tu cuenta de vendedor debe estar aprobada antes de conectar pagos.");
    const state = randomBytes(32).toString("base64url");
    await pool.query(
      "INSERT INTO marketplace_oauth_states (user_id, provider, state_hash, expires_at) VALUES ($1,'mercadopago',$2,now() + interval '10 minutes')",
      [req.auth.id, hashMarketplaceValue(state)],
    );
    const url = new URL("https://auth.mercadopago.com/authorization");
    url.searchParams.set("client_id", config.mpClientId);
    url.searchParams.set("response_type", "code");
    url.searchParams.set("platform_id", "mp");
    url.searchParams.set("state", state);
    url.searchParams.set("redirect_uri", config.mpRedirectUri);
    res.status(200).json({ data: { authorizationUrl: url.toString() }, meta: { requestId: res.locals.requestId } });
  };

  const mercadoPagoCallback = async (req, res) => {
    const destination = config.marketplacePublicAppUrl || "https://thaigax.cl";
    const redirect = (status) => res.redirect(303, destination + "/marketplace/publicar?mercadopago=" + encodeURIComponent(status));
    if (!config.marketplaceOAuthEnabled || typeof req.query.code !== "string" || typeof req.query.state !== "string") return redirect("error");
    const stateHash = hashMarketplaceValue(req.query.state);
    const stateResult = await pool.query(
      "DELETE FROM marketplace_oauth_states WHERE provider = 'mercadopago' AND state_hash = $1 AND expires_at > now() RETURNING user_id",
      [stateHash],
    );
    if (!stateResult.rowCount) return redirect("estado-invalido");
    try {
      const tokenResponse = await fetch("https://api.mercadopago.com/oauth/token", {
        method: "POST",
        signal: AbortSignal.timeout(15_000),
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          client_id: config.mpClientId,
          client_secret: config.mpClientSecret,
          grant_type: "authorization_code",
          code: req.query.code,
          redirect_uri: config.mpRedirectUri,
        }),
      });
      const tokens = await tokenResponse.json().catch(() => ({}));
      if (!tokenResponse.ok || !tokens.access_token || !tokens.refresh_token || !tokens.user_id) throw new Error("oauth_failed");
      const seller = await pool.query("SELECT id FROM marketplace_sellers WHERE user_id = $1 AND status = 'approved'", [stateResult.rows[0].user_id]);
      if (!seller.rowCount) return redirect("vendedor-no-aprobado");
      await pool.query(
        "INSERT INTO marketplace_payment_connections (seller_id, provider, provider_user_id, access_token_encrypted, refresh_token_encrypted, token_expires_at, scopes) " +
        "VALUES ($1,'mercadopago',$2,$3,$4,$5,$6) ON CONFLICT (seller_id) DO UPDATE SET provider = 'mercadopago', provider_user_id = EXCLUDED.provider_user_id, access_token_encrypted = EXCLUDED.access_token_encrypted, refresh_token_encrypted = EXCLUDED.refresh_token_encrypted, token_expires_at = EXCLUDED.token_expires_at, scopes = EXCLUDED.scopes, updated_at = now()",
        [seller.rows[0].id, String(tokens.user_id), encryptMarketplaceToken(tokens.access_token, config),
          encryptMarketplaceToken(tokens.refresh_token, config), new Date(Date.now() + Number(tokens.expires_in || 15552000) * 1000),
          String(tokens.scope || "")],
      );
      await pool.query(
        "INSERT INTO audit_events (actor_user_id, action, entity_type, entity_id, details) VALUES ($1, 'marketplace.payment_connected', 'marketplace_seller', $2, $3::jsonb)",
        [stateResult.rows[0].user_id, seller.rows[0].id, JSON.stringify({ provider: "mercadopago" })],
      );
      return redirect("conectado");
    } catch {
      return redirect("error");
    }
  };

  const createCheckout = async (req, res) => {
    if (!config.marketplacePaymentsEnabled) throw new AppError(503, "CHECKOUT_NO_HABILITADO", "El checkout de THAIGAX todavía no está habilitado. Falta configurar la aplicación de pagos y completar la revisión legal.");
    const delivery = checkoutSchema.parse(req.body);
    const productResult = await pool.query(
      "SELECT p.*, s.id AS seller_id, s.user_id AS seller_user_id, s.status AS seller_status, s.public_name AS seller_public_name, s.legal_name AS seller_legal_name, s.rut AS seller_rut, s.legal_address AS seller_address, s.contact_email AS seller_contact_email, s.contact_phone AS seller_phone, c.id AS connection_id, c.provider_user_id, c.access_token_encrypted, c.refresh_token_encrypted, c.token_expires_at " +
      "FROM marketplace_products p JOIN marketplace_sellers s ON s.id = p.seller_id " +
      "LEFT JOIN marketplace_payment_connections c ON c.seller_id = s.id " +
      "WHERE p.id = $1 AND p.status = 'published' AND p.stock > 0 AND s.status = 'approved'",
      [req.params.id],
    );
    const product = productResult.rows[0];
    if (!product) throw new AppError(404, "PRODUCTO_NO_DISPONIBLE", "El producto ya no está disponible.");
    if (product.seller_user_id === req.auth.id) throw new AppError(400, "COMPRA_PROPIA", "No puedes comprar tu propia publicación.");
    if (!product.connection_id) throw new AppError(409, "VENDEDOR_SIN_PAGOS", "El vendedor todavía no conectó un medio de pago habilitado.");
    const productPrice = Number(product.price_clp);
    const shippingPrice = Number(product.shipping_cost_clp);
    const commissionBase = Math.max(1, Math.round(productPrice * 0.005));
    const commissionVat = Math.round(commissionBase * 0.19);
    const marketplaceFee = commissionBase + commissionVat;
    const total = productPrice + shippingPrice;
    const snapshot = {
      titulo: product.title, resumen: product.summary, condicion: product.condition, origen: product.country_of_origin,
      marca: product.brand, modelo: product.model, precioClp: productPrice, costoEnvioClp: shippingPrice,
      metodoEnvio: product.shipping_method, plazoEntrega: [product.delivery_min_days, product.delivery_max_days],
      garantia: product.guarantee_text, politicaDevoluciones: product.returns_policy,
      retractoAplica: product.retracto_applies, fundamentoExclusionRetracto: product.retracto_exclusion_basis,
      precioIncluyeImpuestos: product.price_includes_tax,
      vendedor: product.seller_public_name, vendedorNombreLegal: product.seller_legal_name, vendedorRut: product.seller_rut,
      vendedorDomicilio: product.seller_address, vendedorCorreo: product.seller_contact_email, vendedorTelefono: product.seller_phone,
    };
    const client = await pool.connect();
    let order;
    try {
      await client.query("BEGIN");
      const inserted = await client.query(
        "INSERT INTO marketplace_orders (product_id, seller_id, buyer_user_id, product_snapshot, product_price_clp, shipping_cost_clp, total_clp, commission_base_clp, commission_vat_clp, marketplace_fee_clp, buyer_terms_version, buyer_terms_hash, buyer_terms_snapshot, buyer_accepted_at, buyer_full_name, buyer_email, buyer_phone, shipping_address, shipping_commune, shipping_region, delivery_instructions) " +
        "VALUES ($1,$2,$3,$4::jsonb,$5,$6,$7,$8,$9,$10,$11,$12,$13,now(),$14,$15,$16,$17,$18,$19,$20) RETURNING id",
        [product.id, product.seller_id, req.auth.id, JSON.stringify(snapshot), productPrice, shippingPrice, total,
          commissionBase, commissionVat, marketplaceFee, BUYER_TERMS_VERSION, hashLegalText(BUYER_TERMS_TEXT), BUYER_TERMS_TEXT,
          delivery.destinatarioNombre, delivery.destinatarioCorreo, delivery.destinatarioTelefono,
          delivery.direccionEntrega, delivery.comunaEntrega, delivery.regionEntrega, delivery.instruccionesEntrega],
      );
      order = inserted.rows[0];
      await client.query(
        "INSERT INTO audit_events (actor_user_id, action, entity_type, entity_id, request_id, details) VALUES ($1, 'marketplace.checkout_started', 'marketplace_order', $2, $3, $4::jsonb)",
        [req.auth.id, order.id, res.locals.requestId, JSON.stringify({ totalClp: total, marketplaceFeeClp: marketplaceFee })],
      );
      await client.query("COMMIT");
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }

    try {
      const accessToken = await getSellerAccessToken(pool, product, config);
      const notificationUrl = new URL(config.marketplacePublicApiUrl + "/api/v1/marketplace/webhooks/mercadopago");
      notificationUrl.searchParams.set("order", order.id);
      const preference = await fetchMercadoPago("/checkout/preferences", accessToken, {
        method: "POST",
        body: JSON.stringify({
          items: [
            { id: product.id, title: product.title, description: product.summary, quantity: 1, currency_id: "CLP", unit_price: productPrice },
            ...(shippingPrice > 0 ? [{ id: "despacho-" + product.id, title: "Despacho", quantity: 1, currency_id: "CLP", unit_price: shippingPrice }] : []),
          ],
          external_reference: order.id,
          marketplace: config.mpMarketplaceId,
          marketplace_fee: marketplaceFee,
          notification_url: notificationUrl.toString(),
          auto_return: "approved",
          back_urls: {
            success: config.marketplacePublicAppUrl + "/marketplace/resultado?estado=exito&orden=" + order.id,
            pending: config.marketplacePublicAppUrl + "/marketplace/resultado?estado=pendiente&orden=" + order.id,
            failure: config.marketplacePublicAppUrl + "/marketplace/resultado?estado=error&orden=" + order.id,
          },
          metadata: { marketplace_order_id: order.id },
        }),
      });
      if (!preference.id || !preference.init_point) throw new Error("preference_incomplete");
      await pool.query(
        "UPDATE marketplace_orders SET provider_preference_id = $1, checkout_url = $2, updated_at = now() WHERE id = $3",
        [String(preference.id), preference.init_point, order.id],
      );
      res.status(201).json({ data: { orderId: order.id, checkoutUrl: preference.init_point, totalClp: total,
        productPriceClp: productPrice, shippingClp: shippingPrice, commissionSellerClp: marketplaceFee }, meta: { requestId: res.locals.requestId } });
    } catch {
      await pool.query("UPDATE marketplace_orders SET status = 'cancelled', updated_at = now() WHERE id = $1 AND status = 'pending_payment'", [order.id]);
      throw new AppError(502, "CHECKOUT_PROVEEDOR_ERROR", "No fue posible iniciar el checkout. No se realizó el cobro; inténtalo nuevamente.");
    }
  };

  const listOrders = async (req, res) => {
    const result = await pool.query(
      "SELECT o.id, o.status AS estado, o.total_clp AS totalClp, o.currency AS moneda, o.created_at AS creadoEn, " +
      "p.title AS producto, s.public_name AS vendedor, u.display_name AS comprador " +
      "FROM marketplace_orders o JOIN marketplace_products p ON p.id = o.product_id " +
      "JOIN marketplace_sellers s ON s.id = o.seller_id JOIN users u ON u.id = o.buyer_user_id " +
      "WHERE o.buyer_user_id = $1 OR s.user_id = $1 ORDER BY o.created_at DESC LIMIT 100",
      [req.auth.id],
    );
    res.status(200).json({ data: result.rows, meta: { requestId: res.locals.requestId } });
  };

  const orderDetail = async (req, res) => {
    const result = await pool.query(
      "SELECT o.*, p.title AS product_title, s.user_id AS seller_user_id, s.legal_name AS seller_legal_name, " +
      "s.rut AS seller_rut, s.legal_address AS seller_legal_address, s.contact_email AS seller_contact_email, " +
      "s.contact_phone AS seller_contact_phone, u.display_name AS buyer_name, u.email_normalized AS account_email " +
      "FROM marketplace_orders o JOIN marketplace_products p ON p.id = o.product_id " +
      "JOIN marketplace_sellers s ON s.id = o.seller_id JOIN users u ON u.id = o.buyer_user_id WHERE o.id = $1",
      [req.params.id],
    );
    const order = result.rows[0];
    if (!order) throw new AppError(404, "ORDEN_NO_ENCONTRADA", "No se encontró la orden.");
    if (order.buyer_user_id !== req.auth.id && order.seller_user_id !== req.auth.id && !req.auth.profiles.includes("administrador")) {
      throw new AppError(403, "ORDEN_NO_AUTORIZADA", "No tienes acceso a esta orden.");
    }
    res.status(200).json({ data: {
      id: order.id, estado: order.status, totalClp: Number(order.total_clp), precioProductoClp: Number(order.product_price_clp),
      envioClp: Number(order.shipping_cost_clp), comisionVendedorClp: Number(order.marketplace_fee_clp),
      moneda: order.currency, producto: order.product_snapshot, creadoEn: order.created_at, pagadoEn: order.paid_at,
      vendedor: { nombreLegal: order.seller_legal_name, rut: order.seller_rut, domicilio: order.seller_legal_address,
        correo: order.seller_contact_email, telefono: order.seller_contact_phone },
      comprador: { nombre: order.buyer_full_name || order.buyer_name, correo: order.buyer_email || order.account_email, telefono: order.buyer_phone },
      entrega: { destinatario: order.buyer_full_name, telefono: order.buyer_phone, direccion: order.shipping_address,
        comuna: order.shipping_commune, region: order.shipping_region, instrucciones: order.delivery_instructions },
    }, meta: { requestId: res.locals.requestId } });
  };

  const mercadoPagoWebhook = async (req, res) => {
    if (!config.mpWebhookSecret) throw new AppError(503, "WEBHOOK_NO_CONFIGURADO", "La recepción de pagos no está configurada.");
    const dataId = typeof req.query["data.id"] === "string" ? req.query["data.id"] : "";
    const orderId = typeof req.query.order === "string" ? req.query.order : "";
    const signatureOk = verifyMercadoPagoWebhook({
      signature: req.get("x-signature"),
      requestId: req.get("x-request-id"),
      dataId,
      secret: config.mpWebhookSecret,
    });
    if (!signatureOk) throw new AppError(401, "FIRMA_WEBHOOK_INVALIDA", "La firma del evento de pago no es válida.");
    if (!z.string().uuid().safeParse(orderId).success) throw new AppError(400, "REFERENCIA_ORDEN_INVALIDA", "La referencia de la orden no es válida.");
    const orderResult = await pool.query(
      "SELECT o.id, o.status, o.total_clp, o.product_id, s.id AS seller_id, " +
      "c.id AS connection_id, c.provider_user_id, c.access_token_encrypted, c.refresh_token_encrypted, c.token_expires_at " +
      "FROM marketplace_orders o JOIN marketplace_sellers s ON s.id = o.seller_id " +
      "LEFT JOIN marketplace_payment_connections c ON c.seller_id = s.id WHERE o.id = $1",
      [orderId],
    );
    const order = orderResult.rows[0];
    if (!order || !order.connection_id) throw new AppError(404, "ORDEN_NO_ENCONTRADA", "No se encontró la orden asociada al evento.");
    const accessToken = await getSellerAccessToken(pool, order, config);
    const payment = await fetchMercadoPago("/v1/payments/" + encodeURIComponent(dataId), accessToken);
    if (String(payment.external_reference || "") !== order.id
      || String(payment.collector_id || "") !== String(order.provider_user_id)
      || payment.currency_id !== "CLP"
      || Math.round(Number(payment.transaction_amount)) !== Number(order.total_clp)) {
      throw new AppError(400, "PAGO_NO_COINCIDE", "El pago no coincide con la orden registrada.");
    }

    const eventId = "payment:" + dataId + ":" + String(payment.status || "unknown");
    const client = await pool.connect();
    let duplicate = false;
    try {
      await client.query("BEGIN");
      const event = await client.query(
        "INSERT INTO marketplace_payment_events (provider, provider_event_id, order_id, event_type, processed_at, processing_result) " +
        "VALUES ('mercadopago',$1,$2,$3,now(),'received') ON CONFLICT (provider, provider_event_id) DO NOTHING RETURNING id",
        [eventId, order.id, "payment." + String(payment.status || "unknown")],
      );
      if (!event.rowCount) {
        duplicate = true;
        await client.query("COMMIT");
      } else {
        const locked = await client.query("SELECT id, status FROM marketplace_orders WHERE id = $1 FOR UPDATE", [order.id]);
        if (payment.status === "refunded" || payment.status === "charged_back") {
          await client.query("UPDATE marketplace_orders SET status = 'refunded', provider_payment_id = $1, updated_at = now() WHERE id = $2", [String(payment.id), order.id]);
          await client.query("UPDATE marketplace_payment_events SET processing_result = 'refunded' WHERE id = $1", [event.rows[0].id]);
        } else if (locked.rows[0].status === "refunded") {
          await client.query("UPDATE marketplace_payment_events SET processing_result = 'already_refunded' WHERE id = $1", [event.rows[0].id]);
        } else if (locked.rows[0].status === "paid") {
          await client.query("UPDATE marketplace_payment_events SET processing_result = 'already_paid' WHERE id = $1", [event.rows[0].id]);
        } else if (payment.status === "approved") {
          const stock = await client.query(
            "UPDATE marketplace_products SET stock = stock - 1, updated_at = now() WHERE id = $1 AND stock > 0 RETURNING id",
            [order.product_id],
          );
          if (!stock.rowCount) {
            await client.query(
              "UPDATE marketplace_orders SET status = 'refund_required', provider_payment_id = $1, updated_at = now() WHERE id = $2",
              [String(payment.id), order.id],
            );
            await client.query("UPDATE marketplace_payment_events SET processing_result = 'refund_required_stock_exhausted' WHERE id = $1", [event.rows[0].id]);
          } else {
            await client.query(
              "UPDATE marketplace_orders SET status = 'paid', provider_payment_id = $1, paid_at = now(), updated_at = now() WHERE id = $2",
              [String(payment.id), order.id],
            );
            await client.query("UPDATE marketplace_payment_events SET processing_result = 'paid' WHERE id = $1", [event.rows[0].id]);
          }
        } else if (["rejected", "cancelled"].includes(payment.status)) {
          await client.query("UPDATE marketplace_orders SET status = 'cancelled', provider_payment_id = $1, updated_at = now() WHERE id = $2", [String(payment.id), order.id]);
          await client.query("UPDATE marketplace_payment_events SET processing_result = 'cancelled' WHERE id = $1", [event.rows[0].id]);
        } else {
          await client.query("UPDATE marketplace_payment_events SET processing_result = 'pending' WHERE id = $1", [event.rows[0].id]);
        }
        await client.query("COMMIT");
      }
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
    res.status(200).json({ data: { recibido: true, duplicado: duplicate }, meta: { requestId: res.locals.requestId } });
  };

  const adminAttentionOrders = async (_req, res) => {
    const result = await pool.query(
      "SELECT o.id, o.status AS estado, o.total_clp AS totalClp, o.created_at AS creadoEn, o.updated_at AS actualizadoEn, " +
      "o.provider_payment_id AS pagoProveedor, p.title AS producto, s.public_name AS vendedor " +
      "FROM marketplace_orders o JOIN marketplace_products p ON p.id = o.product_id " +
      "JOIN marketplace_sellers s ON s.id = o.seller_id " +
      "WHERE o.status = 'refund_required' ORDER BY o.updated_at DESC LIMIT 100",
    );
    res.status(200).json({ data: result.rows, meta: { requestId: res.locals.requestId } });
  };

  const adminPendingSellers = async (_req, res) => {
    const result = await pool.query(
      "SELECT s.*, u.display_name AS account_name, u.email_normalized AS account_email " +
      "FROM marketplace_sellers s JOIN users u ON u.id = s.user_id WHERE s.status = 'pending' ORDER BY s.created_at ASC LIMIT 100",
    );
    res.status(200).json({ data: result.rows.map(publicSeller), meta: { requestId: res.locals.requestId } });
  };

  const adminReviewSeller = async (req, res) => {
    if (!z.string().uuid().safeParse(req.params.id).success) throw new AppError(400, "IDENTIFICADOR_INVALIDO", "El identificador del vendedor no es válido.");
    const input = z.object({
      estado: z.enum(["approved", "rejected", "suspended"]),
      comentario: z.string().trim().min(10).max(1000).optional(),
      antecedentesTributariosVerificados: z.boolean().optional().default(false),
    }).strict().superRefine((value, context) => {
      if (value.estado !== "approved" && !value.comentario) context.addIssue({ code: "custom", path: ["comentario"], message: "Debes registrar el motivo." });
      if (value.estado === "approved" && value.antecedentesTributariosVerificados !== true) {
        context.addIssue({ code: "custom", path: ["antecedentesTributariosVerificados"], message: "Debes confirmar la verificación de identidad y antecedentes tributarios." });
      }
    }).parse(req.body);
    const sellerResult = await pool.query("SELECT id, user_id, start_activity_confirmed, start_activity_reference, tax_compliance_confirmed, tax_compliance_reference FROM marketplace_sellers WHERE id = $1", [req.params.id]);
    const seller = sellerResult.rows[0];
    if (!seller) throw new AppError(404, "VENDEDOR_NO_ENCONTRADO", "No se encontró la solicitud de vendedor.");
    if (seller.user_id === req.auth.id) throw new AppError(403, "REVISION_INDEPENDIENTE_REQUERIDA", "No puedes aprobar tu propia cuenta de vendedor.");
    if (input.estado === "approved" && (!seller.start_activity_confirmed || !seller.start_activity_reference || !seller.tax_compliance_confirmed || !seller.tax_compliance_reference)) {
      throw new AppError(409, "ANTECEDENTES_TRIBUTARIOS_INCOMPLETOS", "No se puede aprobar sin referencias de inicio de actividades y cumplimiento tributario verificables.");
    }
    const result = await pool.query(
      "UPDATE marketplace_sellers SET status = $1, review_note = $2, reviewed_by = $3, reviewed_at = now(), " +
      "tax_documents_verified = $5, tax_documents_verified_by = CASE WHEN $5 THEN $6::uuid ELSE NULL::uuid END, " +
      "tax_documents_verified_at = CASE WHEN $5 THEN now() ELSE NULL END, updated_at = now() WHERE id = $4 RETURNING *",
      [input.estado, input.comentario || null, req.auth.id, seller.id, input.estado === "approved" && input.antecedentesTributariosVerificados === true, req.auth.id],
    );
    await pool.query(
      "INSERT INTO audit_events (actor_user_id, action, entity_type, entity_id, request_id, details) VALUES ($1,'marketplace.seller_reviewed','marketplace_seller',$2,$3,$4::jsonb)",
      [req.auth.id, seller.id, res.locals.requestId, JSON.stringify({ status: input.estado, taxDocumentsVerified: input.estado === "approved" && input.antecedentesTributariosVerificados === true })],
    );
    res.status(200).json({ data: publicSeller(result.rows[0]), meta: { requestId: res.locals.requestId } });
  };

  const adminPendingProducts = async (_req, res) => {
    const result = await pool.query(
      "SELECT p.*, s.public_name AS seller_public_name, s.contact_email AS seller_contact_email, s.legal_name AS seller_legal_name, s.rut AS seller_rut, s.legal_address AS seller_address, s.contact_phone AS seller_phone " +
      "FROM marketplace_products p JOIN marketplace_sellers s ON s.id = p.seller_id " +
      "WHERE p.status = 'pending_review' ORDER BY p.created_at ASC LIMIT 100",
    );
    res.status(200).json({ data: result.rows.map(publicProduct), meta: { requestId: res.locals.requestId } });
  };

  const adminReviewProduct = async (req, res) => {
    if (!z.string().uuid().safeParse(req.params.id).success) throw new AppError(400, "IDENTIFICADOR_INVALIDO", "El identificador del producto no es válido.");
    const input = z.object({ estado: z.enum(["approved", "rejected"]), comentario: z.string().trim().min(10).max(1000).optional() })
      .strict().superRefine((value, context) => {
        if (value.estado === "rejected" && !value.comentario) context.addIssue({ code: "custom", path: ["comentario"], message: "Debes indicar el motivo del rechazo." });
      }).parse(req.body);
    const productResult = await pool.query(
      "SELECT p.id, p.retracto_applies, p.retracto_exclusion_basis, s.status AS seller_status FROM marketplace_products p JOIN marketplace_sellers s ON s.id = p.seller_id WHERE p.id = $1",
      [req.params.id],
    );
    const product = productResult.rows[0];
    if (!product) throw new AppError(404, "PRODUCTO_NO_ENCONTRADO", "No se encontró el producto.");
    if (input.estado === "approved" && product.seller_status !== "approved") {
      throw new AppError(409, "VENDEDOR_NO_APROBADO", "El vendedor debe estar aprobado antes de publicar productos.");
    }
    if (input.estado === "approved" && !product.retracto_applies) {
      throw new AppError(409, "RETRACTO_REQUIERE_REVISION_LEGAL", "Las exclusiones del retracto no se habilitarán hasta contar con revisión jurídica específica.");
    }
    const result = await pool.query(
      "UPDATE marketplace_products SET status = $1, review_note = $2, reviewed_by = $3, reviewed_at = now(), updated_at = now() WHERE id = $4 RETURNING id, slug, title, status",
      [input.estado === "approved" ? "published" : "rejected", input.comentario || null, req.auth.id, req.params.id],
    );
    await pool.query(
      "INSERT INTO audit_events (actor_user_id, action, entity_type, entity_id, request_id, details) VALUES ($1,'marketplace.product_reviewed','marketplace_product',$2,$3,$4::jsonb)",
      [req.auth.id, product.id, res.locals.requestId, JSON.stringify({ status: input.estado === "approved" ? "published" : "rejected" })],
    );
    res.status(200).json({ data: { id: result.rows[0].id, slug: result.rows[0].slug, titulo: result.rows[0].title, estado: result.rows[0].status }, meta: { requestId: res.locals.requestId } });
  };

  return { status, listProducts, productDetail, getSeller, submitSeller, listOwnProducts, createProduct, connectMercadoPago,
    mercadoPagoCallback, createCheckout, listOrders, orderDetail, mercadoPagoWebhook, adminAttentionOrders, adminPendingSellers,
    adminReviewSeller, adminPendingProducts, adminReviewProduct };
}
