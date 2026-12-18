CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  display_name VARCHAR(80) NOT NULL CHECK (char_length(display_name) BETWEEN 2 AND 80),
  email_normalized VARCHAR(254) NOT NULL UNIQUE,
  password_hash TEXT,
  status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'pending', 'suspended')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS access_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code VARCHAR(32) NOT NULL UNIQUE CHECK (code IN ('cliente', 'proveedor', 'administrador')),
  label VARCHAR(80) NOT NULL
);
CREATE TABLE IF NOT EXISTS user_profiles (
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  profile_id UUID NOT NULL REFERENCES access_profiles(id) ON DELETE RESTRICT,
  assigned_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, profile_id)
);
CREATE TABLE IF NOT EXISTS user_identities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  provider VARCHAR(30) NOT NULL CHECK (provider IN ('google')),
  subject VARCHAR(255) NOT NULL,
  email_verified BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (provider, subject)
);
CREATE TABLE IF NOT EXISTS refresh_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  family_id UUID NOT NULL,
  token_hash CHAR(64) NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  rotated_at TIMESTAMPTZ,
  replaced_by_id UUID REFERENCES refresh_sessions(id),
  revoked_at TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS refresh_sessions_user_expiry_idx ON refresh_sessions(user_id, expires_at);
CREATE INDEX IF NOT EXISTS refresh_sessions_family_idx ON refresh_sessions(family_id);

CREATE TABLE IF NOT EXISTS providers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  alias VARCHAR(60) NOT NULL UNIQUE,
  public_name VARCHAR(100) NOT NULL,
  description TEXT,
  status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'suspended')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS service_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug VARCHAR(80) NOT NULL UNIQUE,
  name VARCHAR(100) NOT NULL,
  description VARCHAR(240) NOT NULL DEFAULT '',
  is_active BOOLEAN NOT NULL DEFAULT TRUE
);
CREATE TABLE IF NOT EXISTS services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider_id UUID REFERENCES providers(id) ON DELETE SET NULL,
  category_id UUID NOT NULL REFERENCES service_categories(id) ON DELETE RESTRICT,
  slug VARCHAR(120) NOT NULL UNIQUE,
  title VARCHAR(120) NOT NULL CHECK (char_length(title) BETWEEN 5 AND 120),
  summary VARCHAR(240) NOT NULL,
  description TEXT NOT NULL CHECK (char_length(description) BETWEEN 20 AND 12000),
  price_mode VARCHAR(20) NOT NULL DEFAULT 'quote' CHECK (price_mode IN ('quote', 'fixed', 'from')),
  price_from_cents BIGINT CHECK (price_from_cents IS NULL OR price_from_cents >= 0),
  currency CHAR(3) NOT NULL DEFAULT 'USD',
  status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS services_public_list_idx ON services(status, category_id, created_at DESC);
CREATE INDEX IF NOT EXISTS services_provider_idx ON services(provider_id, status);
CREATE TABLE IF NOT EXISTS favorites (
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  service_id UUID NOT NULL REFERENCES services(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, service_id)
);
CREATE INDEX IF NOT EXISTS favorites_service_idx ON favorites(service_id);
CREATE TABLE IF NOT EXISTS audit_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  action VARCHAR(80) NOT NULL,
  entity_type VARCHAR(60) NOT NULL,
  entity_id UUID,
  request_id UUID,
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS audit_events_created_at_idx ON audit_events(created_at DESC);
INSERT INTO access_profiles (code, label) VALUES
  ('cliente', 'Cliente'), ('proveedor', 'Proveedor'), ('administrador', 'Administrador')
ON CONFLICT (code) DO NOTHING;

INSERT INTO service_categories (slug, name, description) VALUES
  ('desarrollo', 'Desarrollo web', 'Sitios, ajustes y soluciones digitales.'),
  ('diseno', 'Diseño gráfico', 'Identidad visual y piezas para comunicar.'),
  ('redaccion', 'Redacción y contenido', 'Textos claros para proyectos y negocios.'),
  ('documentos', 'Documentos y planillas', 'Informes, Office y organización de datos.'),
  ('video', 'Edición audiovisual', 'Edición y preparación de videos.'),
  ('automatizacion', 'Automatización', 'Chatbots y flujos de trabajo básicos.')
ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, description = EXCLUDED.description;

INSERT INTO services (category_id, slug, title, summary, description, price_mode, status)
SELECT c.id, data.slug, data.title, data.summary, data.description, 'quote', 'published'
FROM service_categories c
JOIN (VALUES
  ('desarrollo-y-mejoras-web', 'Desarrollo y mejoras web', 'Sitios, interfaces y ajustes para productos digitales.', 'Creación de páginas, ajustes de interfaz y corrección de componentes web.'),
  ('redaccion-y-contenido', 'Redacción y contenido', 'Textos claros para marcas, sitios y comunicaciones.', 'Textos para sitios web, artículos, correos y comunicaciones comerciales.'),
  ('diseno-grafico', 'Diseño gráfico', 'Identidad visual y piezas para comunicar mejor.', 'Piezas visuales, recursos gráficos y propuestas de identidad para proyectos.'),
  ('documentos-y-planillas', 'Documentos y planillas', 'Informes, planillas y organización de datos.', 'Elaboración y orden de documentos, planillas e informes de trabajo.'),
  ('edicion-audiovisual', 'Edición audiovisual', 'Material audiovisual preparado para cada canal.', 'Edición de material audiovisual para distintos canales y formatos.'),
  ('automatizacion-y-chatbots', 'Automatización y chatbots', 'Flujos de trabajo y asistentes digitales.', 'Automatizaciones sencillas y asistentes conversacionales para web.')
) AS data(slug, title, summary, description)
ON c.slug = CASE data.slug
  WHEN 'desarrollo-y-mejoras-web' THEN 'desarrollo'
  WHEN 'redaccion-y-contenido' THEN 'redaccion'
  WHEN 'diseno-grafico' THEN 'diseno'
  WHEN 'documentos-y-planillas' THEN 'documentos'
  WHEN 'edicion-audiovisual' THEN 'video'
  ELSE 'automatizacion'
END
ON CONFLICT (slug) DO UPDATE SET
  title = EXCLUDED.title, summary = EXCLUDED.summary, description = EXCLUDED.description, status = 'published';