import { z } from "zod";
import { AppError } from "../middleware/error-handler.js";

const quoteItemSchema = z.object({
  serviceId: z.string().trim().min(1).max(64).optional(),
  title: z.string().trim().min(3).max(120),
}).strict();

const quoteSchema = z.object({
  items: z.array(quoteItemSchema).max(20).default([]),
  message: z.string().trim().max(4000).default(""),
}).strict().superRefine((input, context) => {
  if (!input.items.length && input.message.length < 20) {
    context.addIssue({
      code: "custom",
      path: ["message"],
      message: "Describe tu necesidad en al menos 20 caracteres si no seleccionaste servicios.",
    });
  }
});

const quoteSelect = [
  "SELECT q.id, q.status, q.message, q.created_at AS \"createdAt\",",
  "COALESCE(json_agg(json_build_object(",
  "'id', qi.id, 'serviceId', qi.service_id, 'titulo', qi.service_title_snapshot,",
  "'categoria', qi.category_snapshot, 'resumen', qi.summary_snapshot",
  ") ORDER BY qi.created_at) FILTER (WHERE qi.id IS NOT NULL), '[]'::json) AS items",
  "FROM quote_requests q",
  "LEFT JOIN quote_request_items qi ON qi.quote_request_id = q.id",
].join(" ");

export function quotesController(pool) {
  const list = async (req, res) => {
    const result = await pool.query(
      quoteSelect + " WHERE q.customer_user_id = $1 GROUP BY q.id ORDER BY q.created_at DESC LIMIT 100",
      [req.auth.id],
    );
    res.status(200).json({ data: result.rows, meta: { requestId: res.locals.requestId } });
  };

  const detail = async (req, res) => {
    if (!z.string().uuid().safeParse(req.params.id).success) {
      throw new AppError(400, "IDENTIFICADOR_INVALIDO", "El identificador de la solicitud no es válido.");
    }
    const result = await pool.query(
      quoteSelect + " WHERE q.customer_user_id = $1 AND q.id = $2 GROUP BY q.id",
      [req.auth.id, req.params.id],
    );
    if (!result.rowCount) throw new AppError(404, "COTIZACION_NO_ENCONTRADA", "No se encontró la solicitud.");
    res.status(200).json({ data: result.rows[0], meta: { requestId: res.locals.requestId } });
  };

  const create = async (req, res) => {
    const input = quoteSchema.parse(req.body);
    const client = await pool.connect();
    let saved;
    try {
      await client.query("BEGIN");
      const created = await client.query(
        "INSERT INTO quote_requests (customer_user_id, message) VALUES ($1, $2) RETURNING id",
        [req.auth.id, input.message],
      );
      const quoteId = created.rows[0].id;

      for (const item of input.items) {
        let service = null;
        if (item.serviceId && z.string().uuid().safeParse(item.serviceId).success) {
          const found = await client.query(
            "SELECT s.id, s.title, s.summary, c.slug AS category FROM services s " +
            "JOIN service_categories c ON c.id = s.category_id " +
            "WHERE s.id = $1 AND s.status = 'published' AND c.is_active = TRUE",
            [item.serviceId],
          );
          if (!found.rowCount) {
            throw new AppError(409, "SERVICIO_NO_DISPONIBLE", "Uno de los servicios seleccionados ya no está disponible.");
          }
          service = found.rows[0];
        }

        await client.query(
          "INSERT INTO quote_request_items " +
          "(quote_request_id, service_id, service_title_snapshot, category_snapshot, summary_snapshot) " +
          "VALUES ($1, $2, $3, $4, $5)",
          [quoteId, service?.id ?? null, service?.title ?? item.title, service?.category ?? null, service?.summary ?? null],
        );
      }

      await client.query(
        "INSERT INTO audit_events (actor_user_id, action, entity_type, entity_id, request_id) " +
        "VALUES ($1, 'quote.submitted', 'quote_request', $2, $3)",
        [req.auth.id, quoteId, res.locals.requestId],
      );

      const result = await client.query(
        quoteSelect + " WHERE q.customer_user_id = $1 AND q.id = $2 GROUP BY q.id",
        [req.auth.id, quoteId],
      );
      saved = result.rows[0];
      await client.query("COMMIT");
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }

    res.status(201).json({ data: saved, meta: { requestId: res.locals.requestId } });
  };

  return { list, detail, create };
}
