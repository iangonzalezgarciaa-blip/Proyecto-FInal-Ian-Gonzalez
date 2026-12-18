import { ZodError } from "zod";
export class AppError extends Error {
  constructor(statusCode, code, message) { super(message); this.statusCode = statusCode; this.code = code; }
}
export function notFound(_req, res) {
  res.status(404).json({ error: { code: "RUTA_NO_ENCONTRADA", message: "La ruta solicitada no existe." }, meta: { requestId: res.locals.requestId } });
}
export function errorHandler(error, req, res, _next) {
  if (res.headersSent) return;
  let status = Number(error.statusCode) || 500;
  let code = error.code || "ERROR_INTERNO";
  let message = status >= 500 ? "Ocurrió un error interno. Intenta más tarde." : error.message;
  if (error instanceof ZodError) {
    status = 400; code = "DATOS_INVALIDOS"; message = "Revisa los datos enviados.";
  } else if (error?.type === "entity.parse.failed") {
    status = 400; code = "JSON_INVALIDO"; message = "El cuerpo JSON no tiene un formato válido.";
  } else if (error?.code === "23505") {
    status = 409; code = "RECURSO_DUPLICADO"; message = "Ya existe un registro con esos datos.";
  } else if (error?.code === "23503" || error?.code === "23514") {
    status = 400; code = "REGLA_DE_DATOS"; message = "Los datos no cumplen las reglas del recurso.";
  }
  req.app.locals.logger?.[status >= 500 ? "error" : "warn"]?.({ requestId: res.locals.requestId, status, code, errorName: error.name }, "Solicitud finalizada con error");
  res.status(status).json({ error: { code, message }, meta: { requestId: res.locals.requestId } });
}