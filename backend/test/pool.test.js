import assert from "node:assert/strict";
import test from "node:test";
import { normalizeDatabaseUrlForTls } from "../src/db/pool.js";

test("normaliza sslmode=require a verify-full y conserva otros parámetros", () => {
  const result = new URL(normalizeDatabaseUrlForTls(
    "postgresql://user:password@db.example.test/thaigax?sslmode=require&channel_binding=require",
  ));
  assert.equal(result.searchParams.get("sslmode"), "verify-full");
  assert.equal(result.searchParams.get("channel_binding"), "require");
});

test("normaliza modos TLS heredados que no verifican el hostname", () => {
  for (const mode of ["disable", "allow", "prefer", "require", "verify-ca"]) {
    const result = new URL(normalizeDatabaseUrlForTls(
      "postgresql://user:password@db.example.test/thaigax?sslmode=" + mode,
    ));
    assert.equal(result.searchParams.get("sslmode"), "verify-full");
  }
});

test("conserva verify-full y los modos no relacionados con TLS", () => {
  for (const mode of ["verify-full"]) {
    const result = new URL(normalizeDatabaseUrlForTls(
      "postgresql://user:password@db.example.test/thaigax?sslmode=" + mode,
    ));
    assert.equal(result.searchParams.get("sslmode"), mode);
  }
});

test("conserva URLs sin sslmode", () => {
  const original = "postgresql://user:password@db.example.test/thaigax?application_name=thaigax";
  assert.equal(normalizeDatabaseUrlForTls(original), original);
});
