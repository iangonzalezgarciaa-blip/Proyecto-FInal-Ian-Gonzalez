import test, { before, after, beforeEach } from "node:test";
import assert from "node:assert/strict";
import supertest from "supertest";
import { createPool } from "../src/db/pool.js";
import { createApp } from "../src/app.js";
const config = {
  nodeEnv: "test", port: 4000, databaseUrl: process.env.DATABASE_URL, databaseSsl: false,
  jwtAccessSecret: "test-only-secret-with-more-than-sixty-four-characters-never-use-in-production",
  jwtIssuer: "thaigax-api-test", jwtAudience: "thaigax-web-test", accessTokenMinutes: 10, refreshTokenDays: 7,
  allowedOrigins: ["http://localhost:5173"], cookieSameSite: "lax", trustProxy: false, googleClientId: "", logLevel: "silent",
};
const pool = createPool(config);
const app = createApp({ pool, config, logger: { info() {}, warn() {}, error() {} } });
const api = supertest(app);
before(async () => { await pool.query("SELECT 1"); });
beforeEach(async () => { await pool.query("DELETE FROM users"); });
after(async () => { await pool.end(); });
async function register() {
  return api.post("/api/v1/auth/register").set("Origin", "http://localhost:5173")
    .send({ nombre: "Cuenta de Prueba", correo: "prueba-" + Date.now() + "@example.test", contrasena: "ClaveSegura!2026" });
}
test("health responde después de comprobar PostgreSQL", async () => {
  const r = await api.get("/api/v1/health"); assert.equal(r.status, 200); assert.equal(r.body.data.estado, "disponible");
});
test("registro crea cuenta y cookie HttpOnly de renovación", async () => {
  const r = await register(); assert.equal(r.status, 201);
  assert.equal(r.body.data.usuario.perfiles.includes("cliente"), true);
  assert.match(r.body.data.accessToken, /^eyJ/);
  const cookies = r.headers["set-cookie"].join("; ");
  assert.match(cookies, /HttpOnly/i); assert.match(cookies, /thaigax_csrf/);
});
test("registro rechaza campos inesperados", async () => {
  const r = await api.post("/api/v1/auth/register").set("Origin", "http://localhost:5173")
    .send({ nombre: "Cuenta de Prueba", correo: "extra@example.test", contrasena: "ClaveSegura!2026", perfil: "administrador" });
  assert.equal(r.status, 400);
});
test("inicio de sesión rechaza contraseña incorrecta", async () => {
  const created = await register(); assert.equal(created.status, 201);
  const r = await api.post("/api/v1/auth/login").set("Origin", "http://localhost:5173")
    .send({ correo: created.body.data.usuario.correo, contrasena: "NoEsLaClave!2026" });
  assert.equal(r.status, 401); assert.equal(r.body.error.code, "CREDENCIALES_INVALIDAS");
});
test("JWT permite consultar el perfil real", async () => {
  const created = await register();
  const r = await api.get("/api/v1/auth/me").set("Authorization", "Bearer " + created.body.data.accessToken);
  assert.equal(r.status, 200); assert.equal(r.body.data.id, created.body.data.usuario.id);
});
test("catálogo público expone servicios publicados", async () => {
  const r = await api.get("/api/v1/services");
  assert.equal(r.status, 200); assert.ok(Array.isArray(r.body.data));
  assert.ok(r.body.data.every((service) => service.slug && service.titulo));
});
test("Google permanece desactivado hasta configurar OAuth en el servidor", async () => {
  const r = await api.post("/api/v1/auth/google").set("Origin", "http://localhost:5173").send({ idToken: "x".repeat(120) });
  assert.equal(r.status, 503); assert.equal(r.body.error.code, "GOOGLE_NO_CONFIGURADO");
});
test("cierre de sesión exige CSRF y token de acceso", async () => {
  const created = await register();
  const cookieHeader = created.headers["set-cookie"].map((value) => value.split(";")[0]).join("; ");
  const denied = await api.post("/api/v1/auth/logout").set("Origin", "http://localhost:5173")
    .set("Cookie", cookieHeader).set("Authorization", "Bearer " + created.body.data.accessToken);
  assert.equal(denied.status, 403); assert.equal(denied.body.error.code, "CSRF_INVALIDO");
});