import { AppError } from "../middleware/error-handler.js";
import { requireCsrf } from "../middleware/csrf.js";
import { refreshCookieName, csrfCookieName, setSessionCookies, setCsrfCookie, clearSessionCookies } from "../utils/cookies.js";
import { registroSchema, accesoSchema, googleSchema, proveedorSchema } from "../schemas/auth.js";
import { registerUser, loginUser, loginWithGoogle, rotateRefreshSession, revokeRefreshSession, publicUser } from "../services/auth.service.js";
import { createCsrfToken } from "../utils/tokens.js";

export function authController(pool, config) {
  const seedCsrf = (req, res) => {
    const existingToken = req.cookies?.[csrfCookieName(config)];
    const csrfToken = typeof existingToken === "string" && /^[A-Za-z0-9_-]{43}$/.test(existingToken)
      ? existingToken
      : createCsrfToken();
    setCsrfCookie(res, csrfToken, config);
    res.status(200).json({
      data: { csrfToken },
      meta: { requestId: res.locals.requestId },
    });
  };

  const register = async (req, res) => {
    const input = registroSchema.parse(req.body);
    const { user, session } = await registerUser(pool, input, config);
    const csrfToken = req.cookies?.[csrfCookieName(config)];
    setSessionCookies(res, session.refreshToken, csrfToken, config);
    res.status(201).json({ data: { usuario: publicUser(user), accessToken: session.accessToken, csrfToken }, meta: { requestId: res.locals.requestId } });
  };
  const login = async (req, res) => {
    const input = accesoSchema.parse(req.body);
    const { user, session } = await loginUser(pool, input, config);
    const csrfToken = req.cookies?.[csrfCookieName(config)];
    setSessionCookies(res, session.refreshToken, csrfToken, config);
    res.status(200).json({ data: { usuario: publicUser(user), accessToken: session.accessToken, csrfToken }, meta: { requestId: res.locals.requestId } });
  };
  const google = async (req, res) => {
    const input = googleSchema.parse(req.body);
    const { user, session } = await loginWithGoogle(pool, input.idToken, config);
    const csrfToken = req.cookies?.[csrfCookieName(config)];
    setSessionCookies(res, session.refreshToken, csrfToken, config);
    res.status(200).json({ data: { usuario: publicUser(user), accessToken: session.accessToken, csrfToken }, meta: { requestId: res.locals.requestId } });
  };
  const refresh = async (req, res) => {
    const token = req.cookies?.[refreshCookieName(config)];
    if (!token) throw new AppError(401, "SESION_AUSENTE", "La sesión ha expirado. Inicia sesión nuevamente.");
    const session = await rotateRefreshSession(pool, token, config);
    if (!session) {
      clearSessionCookies(res, config);
      throw new AppError(401, "SESION_NO_VALIDA", "La sesión ha expirado o fue revocada.");
    }
    const csrfToken = req.cookies?.[csrfCookieName(config)];
    setSessionCookies(res, session.refreshToken, csrfToken, config);
    res.status(200).json({ data: { usuario: publicUser(session.user), accessToken: session.accessToken, csrfToken }, meta: { requestId: res.locals.requestId } });
  };
  const logout = async (req, res) => {
    await revokeRefreshSession(pool, req.cookies?.[refreshCookieName(config)]);
    clearSessionCookies(res, config);
    res.status(204).end();
  };
  const me = async (req, res) => {
    res.status(200).json({
      data: { id: req.auth.id, nombre: req.auth.name, correo: req.auth.email, perfiles: req.auth.profiles },
      meta: { requestId: res.locals.requestId },
    });
  };
  const getProviderProfile = async (req, res) => {
    const result = await pool.query(
      `SELECT id, alias, public_name AS nombrePublico, description AS descripcion,
              status AS estado, created_at AS solicitadoEn, reviewed_at AS revisadoEn,
              review_note AS observacionRevision
       FROM providers
       WHERE user_id = $1`,
      [req.auth.id],
    );
    res.status(200).json({
      data: result.rows[0] || null,
      meta: { requestId: res.locals.requestId },
    });
  };

  const requestProviderProfile = async (req, res) => {
    const input = proveedorSchema.parse(req.body);
    const client = await pool.connect();
    let provider;
    try {
      await client.query("BEGIN");
      const inserted = await client.query(
        "INSERT INTO providers (user_id, alias, public_name, description) VALUES ($1, $2, $3, $4) RETURNING id, alias, public_name AS nombrePublico, description AS descripcion, status AS estado",
        [req.auth.id, input.alias, input.nombrePublico, input.descripcion],
      );
      provider = inserted.rows[0];
      await client.query("INSERT INTO user_profiles (user_id, profile_id) SELECT $1, id FROM access_profiles WHERE code = 'proveedor' ON CONFLICT DO NOTHING", [req.auth.id]);
      await client.query(
        "INSERT INTO audit_events (actor_user_id, action, entity_type, entity_id, request_id) VALUES ($1, 'provider.requested', 'provider', $2, $3)",
        [req.auth.id, provider.id, res.locals.requestId],
      );
      await client.query("COMMIT");
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally { client.release(); }
    res.status(201).json({ data: provider, meta: { requestId: res.locals.requestId } });
  };
  return { seedCsrf, register, login, google, refresh, logout, me, getProviderProfile, requestProviderProfile, csrf: requireCsrf };
}