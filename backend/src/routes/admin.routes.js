import { Router } from "express";
import { z } from "zod";
import { authenticate, requireProfiles } from "../middleware/authenticate.js";
import { AppError } from "../middleware/error-handler.js";

const reviewSchema = z.object({
  estado: z.enum(["approved", "rejected", "suspended"]),
  comentario: z.string().trim().min(10).max(1000).optional(),
}).strict().superRefine((value, context) => {
  if (value.estado === "rejected" && !value.comentario) {
    context.addIssue({
      code: "custom",
      path: ["comentario"],
      message: "Debes explicar el motivo del rechazo.",
    });
  }
});

export function createAdminRouter(pool, config) {
  const router = Router();
  router.use(authenticate(pool, config), requireProfiles("administrador"));

  router.get("/providers/pending", async (req, res) => {
    const result = await pool.query(
      \`SELECT p.id, p.alias, p.public_name AS nombrePublico, p.description AS descripcion,
              p.status AS estado, p.created_at AS solicitadoEn,
              u.id AS usuarioId, u.display_name AS nombre, u.email_normalized AS correo
       FROM providers p
       JOIN users u ON u.id = p.user_id
       WHERE p.status = 'pending'
       ORDER BY p.created_at ASC
       LIMIT 100\`,
    );
    res.status(200).json({ data: result.rows, meta: { requestId: res.locals.requestId } });
  });

  router.patch("/providers/:id/review", async (req, res) => {
    if (!z.string().uuid().safeParse(req.params.id).success) {
      throw new AppError(400, "IDENTIFICADOR_INVALIDO", "El identificador del perfil profesional no es válido.");
    }
    const input = reviewSchema.parse(req.body);
    const client = await pool.connect();
    let updated;
    try {
      await client.query("BEGIN");
      const current = await client.query(
        "SELECT id, user_id, status FROM providers WHERE id = $1 FOR UPDATE",
        [req.params.id],
      );
      const provider = current.rows[0];
      if (!provider) throw new AppError(404, "PROVEEDOR_NO_ENCONTRADO", "No se encontró el perfil profesional.");
      if (provider.user_id === req.auth.id) {
        throw new AppError(403, "REVISION_INDEPENDIENTE_REQUERIDA", "No puedes revisar tu propio perfil profesional.");
      }
      const result = await client.query(
        \`UPDATE providers
         SET status = $1, reviewed_by = $2, reviewed_at = now(), review_note = $3, updated_at = now()
         WHERE id = $4
         RETURNING id, alias, public_name AS nombrePublico, status AS estado, reviewed_at AS revisadoEn\`,
        [input.estado, req.auth.id, input.comentario || null, req.params.id],
      );
      updated = result.rows[0];
      await client.query(
        \`INSERT INTO audit_events (actor_user_id, action, entity_type, entity_id, request_id, details)
         VALUES ($1, 'provider.reviewed', 'provider', $2, $3, $4::jsonb)\`,
        [
          req.auth.id,
          provider.id,
          res.locals.requestId,
          JSON.stringify({ estadoAnterior: provider.status, estadoNuevo: input.estado }),
        ],
      );
      await client.query("COMMIT");
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
    res.status(200).json({ data: updated, meta: { requestId: res.locals.requestId } });
  });

  return router;
}