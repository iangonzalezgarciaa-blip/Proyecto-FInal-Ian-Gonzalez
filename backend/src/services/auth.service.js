import argon2 from "argon2";
import { randomUUID, randomBytes } from "node:crypto";
import { OAuth2Client } from "google-auth-library";
import { AppError } from "../middleware/error-handler.js";
import { hashOpaqueToken, createOpaqueToken, createCsrfToken, createAccessToken } from "../utils/tokens.js";

const argonOptions = { type: argon2.argon2id, memoryCost: 19_456, timeCost: 2, parallelism: 1 };
let dummyHashPromise;
async function dummyHash() {
  dummyHashPromise ??= argon2.hash(randomBytes(32).toString("hex"), argonOptions);
  return dummyHashPromise;
}
async function loadUser(pool, userId) {
  const result = await pool.query(
    \`SELECT u.id, u.display_name AS name, u.email_normalized AS email,
            COALESCE(array_agg(DISTINCT ap.code) FILTER (WHERE ap.code IS NOT NULL), ARRAY[]::text[]) AS profiles
     FROM users u LEFT JOIN user_profiles up ON up.user_id = u.id
     LEFT JOIN access_profiles ap ON ap.id = up.profile_id
     WHERE u.id = $1 AND u.status = 'active' GROUP BY u.id\`,
    [userId],
  );
  return result.rows[0] || null;
}
async function createSession(pool, user, config, familyId = randomUUID()) {
  const refreshToken = createOpaqueToken();
  const csrfToken = createCsrfToken();
  const expiresAt = new Date(Date.now() + config.refreshTokenDays * 86400000);
  await pool.query(
    "INSERT INTO refresh_sessions (user_id, family_id, token_hash, expires_at) VALUES ($1, $2, $3, $4)",
    [user.id, familyId, hashOpaqueToken(refreshToken), expiresAt],
  );
  return { accessToken: createAccessToken(user, config, familyId), refreshToken, csrfToken };
}
export async function registerUser(pool, input, config) {
  const email = input.correo.trim().toLowerCase();
  const passwordHash = await argon2.hash(input.contrasena, argonOptions);
  const client = await pool.connect();
  let user;
  try {
    await client.query("BEGIN");
    const inserted = await client.query(
      "INSERT INTO users (display_name, email_normalized, password_hash) VALUES ($1, $2, $3) RETURNING id, display_name AS name, email_normalized AS email",
      [input.nombre.trim(), email, passwordHash],
    );
    user = { ...inserted.rows[0], profiles: ["cliente"] };
    await client.query("INSERT INTO user_profiles (user_id, profile_id) SELECT $1, id FROM access_profiles WHERE code = 'cliente'", [user.id]);
    await client.query(
      "INSERT INTO audit_events (actor_user_id, action, entity_type, entity_id) VALUES ($1, 'account.register', 'user', $1)",
      [user.id],
    );
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
  return { user, session: await createSession(pool, user, config) };
}
export async function loginUser(pool, input, config) {
  const email = input.correo.trim().toLowerCase();
  const result = await pool.query(
    \`SELECT u.id, u.display_name AS name, u.email_normalized AS email, u.password_hash, u.status,
            COALESCE(array_agg(DISTINCT ap.code) FILTER (WHERE ap.code IS NOT NULL), ARRAY[]::text[]) AS profiles
     FROM users u LEFT JOIN user_profiles up ON up.user_id = u.id
     LEFT JOIN access_profiles ap ON ap.id = up.profile_id
     WHERE u.email_normalized = $1 GROUP BY u.id\`,
    [email],
  );
  const user = result.rows[0];
  const hash = user?.password_hash || await dummyHash();
  const valid = await argon2.verify(hash, input.contrasena).catch(() => false);
  if (!user || !valid || user.status !== "active" || !user.password_hash) {
    throw new AppError(401, "CREDENCIALES_INVALIDAS", "Correo o contraseña incorrectos.");
  }
  const session = await createSession(pool, user, config);
  await pool.query("INSERT INTO audit_events (actor_user_id, action, entity_type, entity_id) VALUES ($1, 'account.login', 'user', $1)", [user.id]);
  return { user: publicUser(user), session };
}
export function publicUser(user) {
  return { id: user.id, nombre: user.name, correo: user.email, perfiles: user.profiles || [] };
}
export async function rotateRefreshSession(pool, token, config) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const existing = await client.query(
      \`SELECT s.id, s.user_id, s.family_id, s.expires_at, s.revoked_at, s.replaced_by_id, u.status
       FROM refresh_sessions s JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = $1 FOR UPDATE OF s\`,
      [hashOpaqueToken(token)],
    );
    const current = existing.rows[0];
    if (!current) {
      await client.query("ROLLBACK");
      return null;
    }
    if (current.revoked_at || current.replaced_by_id) {
      await client.query(
        "UPDATE refresh_sessions SET revoked_at = COALESCE(revoked_at, now()) WHERE family_id = $1",
        [current.family_id],
      );
      await client.query("COMMIT");
      return null;
    }
    if (current.status !== "active" || new Date(current.expires_at).getTime() <= Date.now()) {
      await client.query("UPDATE refresh_sessions SET revoked_at = now() WHERE id = $1", [current.id]);
      await client.query("COMMIT");
      return null;
    }
    const user = await loadUser(pool, current.user_id);
    if (!user) {
      await client.query("UPDATE refresh_sessions SET revoked_at = now() WHERE family_id = $1", [current.family_id]);
      await client.query("COMMIT");
      return null;
    }
    const nextRefresh = createOpaqueToken();
    const expiresAt = new Date(Date.now() + config.refreshTokenDays * 86400000);
    const inserted = await client.query(
      "INSERT INTO refresh_sessions (user_id, family_id, token_hash, expires_at) VALUES ($1, $2, $3, $4) RETURNING id",
      [user.id, current.family_id, hashOpaqueToken(nextRefresh), expiresAt],
    );
    await client.query(
      "UPDATE refresh_sessions SET rotated_at = now(), replaced_by_id = $2 WHERE id = $1",
      [current.id, inserted.rows[0].id],
    );
    await client.query("COMMIT");
    return {
      user,
      refreshToken: nextRefresh,
      csrfToken: createCsrfToken(),
      accessToken: createAccessToken(user, config, current.family_id),
    };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
export async function revokeRefreshSession(pool, token) {
  if (!token) return;
  await pool.query(
    `UPDATE refresh_sessions
     SET revoked_at = COALESCE(revoked_at, now())
     WHERE family_id = (
       SELECT family_id FROM refresh_sessions WHERE token_hash = $1
     )`,
    [hashOpaqueToken(token)],
  );
}
export async function loginWithGoogle(pool, idToken, config) {
  if (!config.googleClientId) throw new AppError(503, "GOOGLE_NO_CONFIGURADO", "El acceso con Google todavía no está configurado.");
  const googleClient = new OAuth2Client(config.googleClientId);
  let payload;
  try {
    const ticket = await googleClient.verifyIdToken({ idToken, audience: config.googleClientId });
    payload = ticket.getPayload();
  } catch {
    throw new AppError(401, "TOKEN_GOOGLE_INVALIDO", "No se pudo validar la cuenta de Google.");
  }
  if (!payload?.sub || !payload.email || payload.email_verified !== true) {
    throw new AppError(401, "CUENTA_GOOGLE_NO_VERIFICADA", "Google no confirmó una dirección de correo verificada.");
  }
  const email = payload.email.toLowerCase();
  const db = await pool.connect();
  let user;
  try {
    await db.query("BEGIN");
    const identity = await db.query(
      \`SELECT u.id, u.display_name AS name, u.email_normalized AS email
       FROM user_identities i JOIN users u ON u.id = i.user_id
       WHERE i.provider = 'google' AND i.subject = $1 AND u.status = 'active'\`,
      [payload.sub],
    );
    if (identity.rows[0]) {
      const row = identity.rows[0];
      const profileRows = await db.query(
        "SELECT ap.code FROM user_profiles up JOIN access_profiles ap ON ap.id = up.profile_id WHERE up.user_id = $1",
        [row.id],
      );
      user = { ...row, profiles: profileRows.rows.map((item) => item.code) };
    } else {
      const emailOwner = await db.query("SELECT id FROM users WHERE email_normalized = $1", [email]);
      if (emailOwner.rowCount) {
        throw new AppError(409, "CUENTA_EXISTENTE", "Inicia sesión con tu contraseña antes de vincular Google a esta cuenta.");
      }
      const inserted = await db.query(
        "INSERT INTO users (display_name, email_normalized, password_hash) VALUES ($1, $2, NULL) RETURNING id, display_name AS name, email_normalized AS email",
        [(payload.name || email.split("@")[0]).slice(0, 80), email],
      );
      user = { ...inserted.rows[0], profiles: ["cliente"] };
      await db.query("INSERT INTO user_profiles (user_id, profile_id) SELECT $1, id FROM access_profiles WHERE code = 'cliente'", [user.id]);
      await db.query(
        "INSERT INTO user_identities (user_id, provider, subject, email_verified) VALUES ($1, 'google', $2, TRUE)",
        [user.id, payload.sub],
      );
    }
    await db.query("INSERT INTO audit_events (actor_user_id, action, entity_type, entity_id) VALUES ($1, 'account.google_login', 'user', $1)", [user.id]);
    await db.query("COMMIT");
  } catch (error) {
    await db.query("ROLLBACK");
    throw error;
  } finally {
    db.release();
  }
  return { user, session: await createSession(pool, user, config) };
}