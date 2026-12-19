import "dotenv/config";
import argon2 from "argon2";
import { z } from "zod";
import { loadConfig } from "../config.js";
import { createPool } from "./pool.js";

const inputSchema = z.object({
  nombre: z.string().trim().min(2).max(80),
  correo: z.string().trim().email().max(254),
  contrasena: z.string().min(20).max(128),
});

const input = inputSchema.safeParse({
  nombre: process.env.BOOTSTRAP_ADMIN_NAME,
  correo: process.env.BOOTSTRAP_ADMIN_EMAIL,
  contrasena: process.env.BOOTSTRAP_ADMIN_PASSWORD,
});

if (!input.success) {
  process.stderr.write("Define BOOTSTRAP_ADMIN_NAME, BOOTSTRAP_ADMIN_EMAIL y una BOOTSTRAP_ADMIN_PASSWORD de al menos 20 caracteres.\n");
  process.exitCode = 1;
} else {
  const config = loadConfig();
  const pool = createPool(config);
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query("SELECT pg_advisory_xact_lock(74209134)");
    const existingAdmin = await client.query(
      `SELECT 1
       FROM user_profiles up
       JOIN access_profiles ap ON ap.id = up.profile_id
       WHERE ap.code = 'administrador'
       LIMIT 1`,
    );
    if (existingAdmin.rowCount) {
      throw new Error("Ya existe una cuenta administradora. El bootstrap inicial está bloqueado.");
    }

    const email = input.data.correo.toLowerCase();
    const existingUser = await client.query("SELECT 1 FROM users WHERE email_normalized = $1", [email]);
    if (existingUser.rowCount) {
      throw new Error("El correo ya pertenece a una cuenta. El bootstrap no eleva cuentas existentes.");
    }

    const passwordHash = await argon2.hash(input.data.contrasena, {
      type: argon2.argon2id,
      memoryCost: 19_456,
      timeCost: 2,
      parallelism: 1,
    });
    const user = await client.query(
      "INSERT INTO users (display_name, email_normalized, password_hash) VALUES ($1, $2, $3) RETURNING id",
      [input.data.nombre, email, passwordHash],
    );
    await client.query(
      "INSERT INTO user_profiles (user_id, profile_id) SELECT $1, id FROM access_profiles WHERE code = 'administrador'",
      [user.rows[0].id],
    );
    await client.query(
      "INSERT INTO audit_events (actor_user_id, action, entity_type, entity_id) VALUES ($1, 'admin.bootstrap', 'user', $1)",
      [user.rows[0].id],
    );
    await client.query("COMMIT");
    process.stdout.write("Cuenta administradora inicial creada. Retira las variables BOOTSTRAP_ADMIN_* del entorno.\n");
  } catch (error) {
    await client.query("ROLLBACK");
    process.stderr.write("No se pudo crear la cuenta administradora: " + error.message + "\n");
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}