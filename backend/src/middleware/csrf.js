import { timingSafeEqual } from "node:crypto";
import { AppError } from "./error-handler.js";
import { csrfCookieName } from "../utils/cookies.js";
export function requireCsrf(req, _res, next) {
  const cookieToken = req.cookies?.[csrfCookieName];
  const headerToken = req.get("X-CSRF-Token");
  const origin = req.get("Origin");
  const allowed = req.app.locals.config.allowedOrigins;
  if (!origin || !allowed.includes(origin)) return next(new AppError(403, "ORIGEN_NO_PERMITIDO", "El origen de la solicitud no está autorizado."));
  if (typeof cookieToken !== "string" || typeof headerToken !== "string") return next(new AppError(403, "CSRF_INVALIDO", "No se pudo validar la solicitud."));
  const a = Buffer.from(cookieToken);
  const b = Buffer.from(headerToken);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return next(new AppError(403, "CSRF_INVALIDO", "No se pudo validar la solicitud."));
  return next();
}