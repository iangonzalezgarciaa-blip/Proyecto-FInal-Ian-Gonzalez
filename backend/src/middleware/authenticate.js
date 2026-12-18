import { verifyAccessToken } from "../utils/tokens.js";
import { AppError } from "./error-handler.js";
export function authenticate(pool, config) {
  return async function autenticar(req, _res, next) {
    try {
      const header = req.get("Authorization") || "";
      const match = /^Bearer\s+([A-Za-z0-9._-]+)$/i.exec(header);
      if (!match) throw new AppError(401, "NO_AUTENTICADO", "Debes iniciar sesión.");
      const claims = verifyAccessToken(match[1], config);
      const result = await pool.query(
        \`SELECT u.id, u.display_name AS name, u.email_normalized AS email, u.status,
                COALESCE(array_agg(DISTINCT ap.code) FILTER (WHERE ap.code IS NOT NULL), ARRAY[]::text[]) AS profiles
         FROM users u
         LEFT JOIN user_profiles up ON up.user_id = u.id
         LEFT JOIN access_profiles ap ON ap.id = up.profile_id
         WHERE u.id = $1
         GROUP BY u.id\`,
        [claims.sub],
      );
      const user = result.rows[0];
      if (!user || user.status !== "active") throw new AppError(401, "SESION_NO_VALIDA", "La sesión ya no está disponible.");
      req.auth = { id: user.id, name: user.name, email: user.email, profiles: user.profiles };
      return next();
    } catch (error) {
      if (error instanceof AppError) return next(error);
      return next(new AppError(401, "TOKEN_NO_VALIDO", "La sesión no es válida o ha expirado."));
    }
  };
}
export function requireProfiles(...profiles) {
  return function comprobarPerfil(req, _res, next) {
    if (!req.auth || !profiles.some((profile) => req.auth.profiles.includes(profile))) {
      return next(new AppError(403, "PERMISO_INSUFICIENTE", "No tienes permiso para realizar esta operación."));
    }
    return next();
  };
}