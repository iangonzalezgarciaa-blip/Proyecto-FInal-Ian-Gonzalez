import { verifyAccessToken } from "../utils/tokens.js";
import { AppError } from "./error-handler.js";

export function authenticate(pool, config) {
  return async function autenticar(req, _res, next) {
    const header = req.get("Authorization") || "";
    const match = /^Bearer\s+([A-Za-z0-9._-]+)$/i.exec(header);
    if (!match) return next(new AppError(401, "NO_AUTENTICADO", "Debes iniciar sesión."));

    let claims;
    try {
      claims = verifyAccessToken(match[1], config);
    } catch {
      return next(new AppError(401, "TOKEN_NO_VALIDO", "La sesión no es válida o ha expirado."));
    }
    if (typeof claims.sid !== "string" || !claims.sid) {
      return next(new AppError(401, "TOKEN_NO_VALIDO", "La sesión no está vinculada a una familia activa."));
    }

    try {
      const result = await pool.query(
        \`SELECT u.id, u.display_name AS name, u.email_normalized AS email, u.status,
                COALESCE(array_agg(DISTINCT ap.code) FILTER (WHERE ap.code IS NOT NULL), ARRAY[]::text[]) AS profiles
         FROM users u
         LEFT JOIN user_profiles up ON up.user_id = u.id
         LEFT JOIN access_profiles ap ON ap.id = up.profile_id
         WHERE u.id = $1
           AND EXISTS (
             SELECT 1
             FROM refresh_sessions s
             WHERE s.user_id = u.id
               AND s.family_id = $2
               AND s.revoked_at IS NULL
               AND s.expires_at > now()
               AND s.replaced_by_id IS NULL
           )
         GROUP BY u.id\`,
        [claims.sub, claims.sid],
      );
      const user = result.rows[0];
      if (!user || user.status !== "active") {
        return next(new AppError(401, "SESION_NO_VALIDA", "La sesión ya no está disponible."));
      }
      req.auth = { id: user.id, name: user.name, email: user.email, profiles: user.profiles };
      return next();
    } catch (error) {
      return next(error);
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