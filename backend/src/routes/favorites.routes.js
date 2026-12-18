import { Router } from "express";
import { z } from "zod";
import { authenticate } from "../middleware/authenticate.js";
import { AppError } from "../middleware/error-handler.js";
export function createFavoritesRouter(pool, config) {
  const router = Router();
  router.use(authenticate(pool, config));
  router.get("/", async (req, res) => {
    const result = await pool.query(
      \`SELECT s.id, s.slug, s.title AS titulo, s.summary AS resumen, s.price_mode AS modalidadPrecio
       FROM favorites f JOIN services s ON s.id = f.service_id
       WHERE f.user_id = $1 AND s.status = 'published' ORDER BY f.created_at DESC LIMIT 100\`,
      [req.auth.id],
    );
    res.status(200).json({ data: result.rows, meta: { requestId: res.locals.requestId } });
  });
  router.post("/", async (req, res) => {
    const input = z.object({ serviceId: z.string().uuid() }).strict().parse(req.body);
    const service = await pool.query("SELECT id FROM services WHERE id = $1 AND status = 'published'", [input.serviceId]);
    if (!service.rowCount) throw new AppError(404, "SERVICIO_NO_ENCONTRADO", "No se encontró el servicio.");
    await pool.query("INSERT INTO favorites (user_id, service_id) VALUES ($1, $2) ON CONFLICT DO NOTHING", [req.auth.id, input.serviceId]);
    res.status(201).json({ data: { serviceId: input.serviceId, guardado: true }, meta: { requestId: res.locals.requestId } });
  });
  router.delete("/:serviceId", async (req, res) => {
    if (!z.string().uuid().safeParse(req.params.serviceId).success) throw new AppError(400, "IDENTIFICADOR_INVALIDO", "El identificador no es válido.");
    await pool.query("DELETE FROM favorites WHERE user_id = $1 AND service_id = $2", [req.auth.id, req.params.serviceId]);
    res.status(204).end();
  });
  return router;
}