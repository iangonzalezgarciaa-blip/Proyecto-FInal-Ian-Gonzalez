import test, { before, after, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import supertest from "supertest";
import { createPool } from "../src/db/pool.js";
import { createApp } from "../src/app.js";

const config = {
  nodeEnv: "test",
  port: 4000,
  databaseUrl: process.env.DATABASE_URL,
  databaseSsl: false,
  jwtAccessSecret: "test-only-secret-with-more-than-sixty-four-characters-never-use-in-production",
  jwtIssuer: "thaigax-api-test",
  jwtAudience: "thaigax-web-test",
  accessTokenMinutes: 10,
  refreshTokenDays: 7,
  allowedOrigins: ["http://localhost:5173"],
  cookieSameSite: "lax",
  trustProxy: false,
  googleClientId: "",
  logLevel: "silent",
};

const pool = createPool(config);
const app = createApp({ pool, config, logger: { info() {}, warn() {}, error() {} } });
const api = supertest(app);

before(async () => {
  await pool.query("SELECT 1");
});

beforeEach(async () => {
  await pool.query("DELETE FROM users");
});

after(async () => {
  await pool.end();
});

async function register() {
  return api
    .post("/api/v1/auth/register")
    .set("Origin", "http://localhost:5173")
    .send({
      nombre: "Cuenta de Prueba",
      correo: "prueba-" + randomUUID() + "@example.test",
      contrasena: "ClaveSegura!2026",
    });
}

function readCookie(headers, name) {
  const cookie = (headers["set-cookie"] || []).find((value) => value.startsWith(name + "="));
  assert.ok(cookie, "No se recibió la cookie " + name);
  return cookie.split(";")[0].slice(name.length + 1);
}

test("health responde después de comprobar PostgreSQL", async () => {
  const response = await api.get("/api/v1/health");
  assert.equal(response.status, 200);
  assert.equal(response.body.data.estado, "disponible");
  assert.ok(response.headers["x-request-id"]);
  assert.ok(response.headers["content-security-policy"]);
});

test("registro crea cuenta cliente y cookie HttpOnly de renovación", async () => {
  const response = await register();
  assert.equal(response.status, 201);
  assert.equal(response.body.data.usuario.perfiles.includes("cliente"), true);
  assert.match(response.body.data.accessToken, /^eyJ/);
  const refreshCookie = response.headers["set-cookie"].find((value) => value.startsWith("thaigax_refresh="));
  const csrfCookie = response.headers["set-cookie"].find((value) => value.startsWith("thaigax_csrf="));
  assert.match(refreshCookie, /HttpOnly/i);
  assert.match(csrfCookie, /SameSite=Lax/i);
  assert.equal(response.body.data.usuario.contrasena, undefined);
});

test("registro rechaza campos inesperados y autoasignación de privilegios", async () => {
  const response = await api
    .post("/api/v1/auth/register")
    .set("Origin", "http://localhost:5173")
    .send({
      nombre: "Cuenta de Prueba",
      correo: "extra-" + randomUUID() + "@example.test",
      contrasena: "ClaveSegura!2026",
      perfiles: ["administrador"],
    });
  assert.equal(response.status, 400);
});

test("registro exige contraseña de al menos 12 caracteres", async () => {
  const response = await api
    .post("/api/v1/auth/register")
    .set("Origin", "http://localhost:5173")
    .send({
      nombre: "Cuenta de Prueba",
      correo: "corta-" + randomUUID() + "@example.test",
      contrasena: "Corta123!",
    });
  assert.equal(response.status, 400);
});

test("inicio de sesión rechaza contraseña incorrecta", async () => {
  const created = await register();
  assert.equal(created.status, 201);
  const response = await api
    .post("/api/v1/auth/login")
    .set("Origin", "http://localhost:5173")
    .send({
      correo: created.body.data.usuario.correo,
      contrasena: "NoEsLaClave!2026",
    });
  assert.equal(response.status, 401);
  assert.equal(response.body.error.code, "CREDENCIALES_INVALIDAS");
});

test("JWT permite consultar el perfil real", async () => {
  const created = await register();
  const response = await api
    .get("/api/v1/auth/me")
    .set("Authorization", "Bearer " + created.body.data.accessToken);
  assert.equal(response.status, 200);
  assert.equal(response.body.data.id, created.body.data.usuario.id);
});

test("un JWT alterado no autentica", async () => {
  const created = await register();
  const tampered = created.body.data.accessToken.slice(0, -1) + "x";
  const response = await api.get("/api/v1/auth/me").set("Authorization", "Bearer " + tampered);
  assert.equal(response.status, 401);
});

test("una cuenta cliente no puede crear publicaciones profesionales", async () => {
  const created = await register();
  const response = await api
    .post("/api/v1/services")
    .set("Authorization", "Bearer " + created.body.data.accessToken)
    .send({
      categoria: "desarrollo",
      slug: "servicio-no-autorizado",
      titulo: "Servicio de prueba",
      resumen: "Servicio de prueba con descripción suficiente.",
      descripcion: "Descripción de prueba suficientemente extensa para validar permisos.",
    });
  assert.equal(response.status, 403);
});

test("un origen no incluido en CORS es rechazado", async () => {
  const response = await api.get("/api/v1/services").set("Origin", "https://origen-malicioso.example");
  assert.equal(response.status, 403);
  assert.equal(response.body.error.code, "ORIGEN_NO_PERMITIDO");
});

test("favoritos requiere autenticación", async () => {
  const response = await api.get("/api/v1/favorites");
  assert.equal(response.status, 401);
});

test("el catálogo público expone servicios publicados", async () => {
  const response = await api.get("/api/v1/services");
  assert.equal(response.status, 200);
  assert.ok(Array.isArray(response.body.data));
  assert.ok(response.body.data.every((service) => service.slug && service.titulo));
});

test("Google permanece desactivado hasta configurar OAuth en el servidor", async () => {
  const response = await api
    .post("/api/v1/auth/google")
    .set("Origin", "http://localhost:5173")
    .send({ idToken: "x".repeat(120) });
  assert.equal(response.status, 503);
  assert.equal(response.body.error.code, "GOOGLE_NO_CONFIGURADO");
});

test("renovación rota el refresh token y reutilizar uno antiguo revoca toda la familia", async () => {
  const created = await register();
  const oldRefresh = readCookie(created.headers, "thaigax_refresh");
  const oldCsrf = readCookie(created.headers, "thaigax_csrf");
  const oldCookies = "thaigax_refresh=" + oldRefresh + "; thaigax_csrf=" + oldCsrf;

  const firstRefresh = await api
    .post("/api/v1/auth/refresh")
    .set("Origin", "http://localhost:5173")
    .set("Cookie", oldCookies)
    .set("X-CSRF-Token", oldCsrf);
  assert.equal(firstRefresh.status, 200);

  const newRefresh = readCookie(firstRefresh.headers, "thaigax_refresh");
  const newCsrf = readCookie(firstRefresh.headers, "thaigax_csrf");
  assert.notEqual(newRefresh, oldRefresh);

  const replay = await api
    .post("/api/v1/auth/refresh")
    .set("Origin", "http://localhost:5173")
    .set("Cookie", oldCookies)
    .set("X-CSRF-Token", oldCsrf);
  assert.equal(replay.status, 401);

  const afterReplay = await api
    .post("/api/v1/auth/refresh")
    .set("Origin", "http://localhost:5173")
    .set("Cookie", "thaigax_refresh=" + newRefresh + "; thaigax_csrf=" + newCsrf)
    .set("X-CSRF-Token", newCsrf);
  assert.equal(afterReplay.status, 401);
});

test("CSRF bloquea renovación sin un token válido", async () => {
  const created = await register();
  const refresh = readCookie(created.headers, "thaigax_refresh");
  const csrf = readCookie(created.headers, "thaigax_csrf");
  const response = await api
    .post("/api/v1/auth/refresh")
    .set("Origin", "http://localhost:5173")
    .set("Cookie", "thaigax_refresh=" + refresh + "; thaigax_csrf=" + csrf)
    .set("X-CSRF-Token", "invalid-token");
  assert.equal(response.status, 403);
  assert.equal(response.body.error.code, "CSRF_INVALIDO");
});

test("cierre de sesión revoca la sesión y elimina cookies con CSRF válido", async () => {
  const created = await register();
  const accessToken = created.body.data.accessToken;
  const refresh = readCookie(created.headers, "thaigax_refresh");
  const csrf = readCookie(created.headers, "thaigax_csrf");
  const response = await api
    .post("/api/v1/auth/logout")
    .set("Origin", "http://localhost:5173")
    .set("Cookie", "thaigax_refresh=" + refresh + "; thaigax_csrf=" + csrf)
    .set("X-CSRF-Token", csrf);
  assert.equal(response.status, 204);

  const oldAccessToken = await api
    .get("/api/v1/auth/me")
    .set("Authorization", "Bearer " + accessToken);
  assert.equal(oldAccessToken.status, 401);

  const invalidated = await api
    .post("/api/v1/auth/refresh")
    .set("Origin", "http://localhost:5173")
    .set("Cookie", "thaigax_refresh=" + refresh + "; thaigax_csrf=" + csrf)
    .set("X-CSRF-Token", csrf);
  assert.equal(invalidated.status, 401);
});