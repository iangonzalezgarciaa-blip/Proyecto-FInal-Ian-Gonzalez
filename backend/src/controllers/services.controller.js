import { z } from "zod";
import { AppError } from "../middleware/error-handler.js";

const serviceSchema = z.object({
  categoria: z.string().regex(/^[a-z0-9-]{2,80}$/),
  slug: z.string().trim().toLowerCase().regex(/^[a-z0-9-]{5,120}$/),
  titulo: z.string().trim().min(5).max(120),
  resumen: z.string().trim().min(10).max(240),
  descripcion: z.string().trim().min(20).max(12000),
  modalidadPrecio: z.enum(["cotizacion", "fijo", "desde"]).default("cotizacion"),
  precioDesdeCentavos: z.number().int().nonnegative().nullable().optional(),
  estado: z.enum(["borrador", "publicado"]).default("borrador"),
}).strict();

export function servicesController(pool) {
  const list = async (req, res) => {
    const query = typeof req.query.q === "string" ? req.query.q.trim().slice(0, 100) : "";
    const category = typeof req.query.categoria === "string" ? req.query.categoria.trim().slice(0, 80) : null;
    const result = await pool.query(
      `SELECT s.id, s.slug, s.title AS titulo, s.summary AS resumen, s.description AS descripcion,
              c.slug AS categoria, c.name AS nombreCategoria, s.price_mode AS modalidadPrecio,
              s.price_from_cents AS precioDesdeCentavos, s.currency AS moneda,
              COALESCE(p.public_name, 'THAIGAX') AS proveedor
       FROM services s
       JOIN service_categories c ON c.id = s.category_id
       LEFT JOIN providers p ON p.id = s.provider_id
       WHERE s.status = 'published' AND c.is_active = TRUE
         AND ($1 = '' OR (s.title ILIKE '%' || $1 || '%' OR s.summary ILIKE '%' || $1 || '%'))
         AND ($2::text IS NULL OR c.slug = $2)
       ORDER BY s.created_at DESC LIMIT 100`,
      [query, category],
    );
    res.status(200).json({ data: result.rows, meta: { requestId: res.locals.requestId } });
  };

  const detail = async (req, res) => {
    const result = await pool.query(
      `SELECT s.id, s.slug, s.title AS titulo, s.summary AS resumen, s.description AS descripcion,
              c.slug AS categoria, c.name AS nombreCategoria, s.price_mode AS modalidadPrecio,
              s.price_from_cents AS precioDesdeCentavos, s.currency AS moneda
       FROM services s JOIN service_categories c ON c.id = s.category_id
       WHERE s.slug = $1 AND s.status = 'published'`,
      [req.params.slug],
    );
    if (!result.rowCount) throw new AppError(404, "SERVICIO_NO_ENCONTRADO", "No se encontró el servicio solicitado.");
    res.status(200).json({ data: result.rows[0], meta: { requestId: res.locals.requestId } });
  };

  const create = async (req, res) => {
    const input = serviceSchema.parse(req.body);
    if (input.modalidadPrecio !== "cotizacion" && input.precioDesdeCentavos == null) {
      throw new AppError(400, "PRECIO_REQUERIDO", "Debes informar un precio para esta modalidad.");
    }
    const providerResult = await pool.query("SELECT id, status FROM providers WHERE user_id = $1", [req.auth.id]);
    const provider = providerResult.rows[0];
    if (!provider || provider.status !== "approved") throw new AppError(403, "PROVEEDOR_NO_APROBADO", "El perfil profesional debe estar aprobado antes de publicar.");
    const categoryResult = await pool.query("SELECT id FROM service_categories WHERE slug = $1 AND is_active = TRUE", [input.categoria]);
    if (!categoryResult.rowCount) throw new AppError(400, "CATEGORIA_INVALIDA", "La categoría seleccionada no está disponible.");
    const inserted = await pool.query(
      `INSERT INTO services (provider_id, category_id, slug, title, summary, description, price_mode, price_from_cents, status)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
       RETURNING id, slug, title AS titulo, summary AS resumen, description AS descripcion, status AS estado`,
      [provider.id, categoryResult.rows[0].id, input.slug, input.titulo, input.resumen, input.descripcion,
        ({ cotizacion: "quote", fijo: "fixed", desde: "from" })[input.modalidadPrecio],
        input.precioDesdeCentavos ?? null, input.estado === "publicado" ? "published" : "draft"],
    );
    await pool.query(
      "INSERT INTO audit_events (actor_user_id, action, entity_type, entity_id, request_id) VALUES ($1, 'service.created', 'service', $2, $3)",
      [req.auth.id, inserted.rows[0].id, res.locals.requestId],
    );
    res.status(201).json({ data: inserted.rows[0], meta: { requestId: res.locals.requestId } });
  };

  const update = async (req, res) => {
    if (!z.string().uuid().safeParse(req.params.id).success) throw new AppError(400, "IDENTIFICADOR_INVALIDO", "El identificador del servicio no es válido.");
    const input = serviceSchema.partial().parse(req.body);
    if (!Object.keys(input).length) throw new AppError(400, "SIN_CAMBIOS", "Debes enviar al menos un campo.");
    const current = await pool.query(
      "SELECT s.id, p.user_id, s.price_mode, s.price_from_cents FROM services s LEFT JOIN providers p ON p.id = s.provider_id WHERE s.id = $1",
      [req.params.id],
    );
    const service = current.rows[0];
    if (!service) throw new AppError(404, "SERVICIO_NO_ENCONTRADO", "No se encontró el servicio.");
    if (!req.auth.profiles.includes("administrador") && service.user_id !== req.auth.id) {
      throw new AppError(403, "PROPIETARIO_REQUERIDO", "Solo el responsable de la publicación puede modificarla.");
    }
    const newPriceMode = input.modalidadPrecio
      ? ({ cotizacion: "quote", fijo: "fixed", desde: "from" })[input.modalidadPrecio]
      : service.price_mode;
    const newPrice = input.precioDesdeCentavos !== undefined ? input.precioDesdeCentavos : service.price_from_cents;
    if (newPriceMode !== "quote" && newPrice == null) {
      throw new AppError(400, "PRECIO_REQUERIDO", "Debes informar un precio para esta modalidad.");
    }
    const category = input.categoria
      ? await pool.query("SELECT id FROM service_categories WHERE slug = $1 AND is_active = TRUE", [input.categoria])
      : null;
    if (category && !category.rowCount) throw new AppError(400, "CATEGORIA_INVALIDA", "La categoría seleccionada no está disponible.");

    const fields = [];
    const values = [];
    const put = (column, value) => { values.push(value); fields.push(column + " = $" + values.length); };
    if (input.slug !== undefined) put("slug", input.slug);
    if (input.titulo !== undefined) put("title", input.titulo);
    if (input.resumen !== undefined) put("summary", input.resumen);
    if (input.descripcion !== undefined) put("description", input.descripcion);
    if (input.modalidadPrecio !== undefined) put("price_mode", newPriceMode);
    if (input.precioDesdeCentavos !== undefined) put("price_from_cents", input.precioDesdeCentavos);
    if (input.estado !== undefined) put("status", input.estado === "publicado" ? "published" : "draft");
    if (category) put("category_id", category.rows[0].id);
    values.push(req.params.id);
    const updated = await pool.query(
      "UPDATE services SET " + fields.join(", ") + ", updated_at = now() WHERE id = $" + values.length +
      " RETURNING id, slug, title AS titulo, summary AS resumen, description AS descripcion, status AS estado",
      values,
    );
    await pool.query(
      "INSERT INTO audit_events (actor_user_id, action, entity_type, entity_id, request_id) VALUES ($1, 'service.updated', 'service', $2, $3)",
      [req.auth.id, req.params.id, res.locals.requestId],
    );
    res.status(200).json({ data: updated.rows[0], meta: { requestId: res.locals.requestId } });
  };

  const archive = async (req, res) => {
    if (!z.string().uuid().safeParse(req.params.id).success) throw new AppError(400, "IDENTIFICADOR_INVALIDO", "El identificador del servicio no es válido.");
    const result = await pool.query(
      `UPDATE services s SET status = 'archived', updated_at = now()
       WHERE s.id = $1 AND (
         EXISTS (SELECT 1 FROM providers p WHERE p.id = s.provider_id AND p.user_id = $2) OR $3 = TRUE
       ) RETURNING s.id`,
      [req.params.id, req.auth.id, req.auth.profiles.includes("administrador")],
    );
    if (!result.rowCount) throw new AppError(404, "SERVICIO_NO_ENCONTRADO", "No se encontró el servicio o no tienes permiso para archivarlo.");
    await pool.query(
      "INSERT INTO audit_events (actor_user_id, action, entity_type, entity_id, request_id) VALUES ($1, 'service.archived', 'service', $2, $3)",
      [req.auth.id, req.params.id, res.locals.requestId],
    );
    res.status(204).end();
  };

  return { list, detail, create, update, archive };
}