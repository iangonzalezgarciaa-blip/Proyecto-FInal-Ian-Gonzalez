CREATE TABLE marketplace_sellers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  seller_type VARCHAR(24) NOT NULL CHECK (seller_type IN ('persona_natural', 'persona_juridica')),
  legal_name VARCHAR(180) NOT NULL,
  public_name VARCHAR(120) NOT NULL,
  rut VARCHAR(12) NOT NULL UNIQUE,
  legal_address VARCHAR(240) NOT NULL,
  city VARCHAR(100) NOT NULL,
  contact_email VARCHAR(254) NOT NULL,
  contact_phone VARCHAR(40) NOT NULL,
  representative_name VARCHAR(160),
  representative_rut VARCHAR(12),
  start_activity_confirmed BOOLEAN NOT NULL CHECK (start_activity_confirmed = TRUE),
  start_activity_reference VARCHAR(160) NOT NULL,
  tax_compliance_confirmed BOOLEAN NOT NULL CHECK (tax_compliance_confirmed = TRUE),
  tax_compliance_reference VARCHAR(160) NOT NULL,
  status VARCHAR(24) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'suspended')),
  review_note TEXT,
  reviewed_by UUID REFERENCES users(id) ON DELETE SET NULL,
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (seller_type <> 'persona_juridica' OR (representative_name IS NOT NULL AND representative_rut IS NOT NULL))
);
CREATE INDEX marketplace_sellers_status_created_idx ON marketplace_sellers(status, created_at);
CREATE TABLE marketplace_seller_acceptances (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id UUID NOT NULL REFERENCES marketplace_sellers(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  terms_version VARCHAR(40) NOT NULL,
  terms_hash CHAR(64) NOT NULL,
  terms_snapshot TEXT NOT NULL,
  accepted BOOLEAN NOT NULL CHECK (accepted = TRUE),
  accepted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  request_id UUID,
  UNIQUE (seller_id, terms_version)
);
CREATE TABLE marketplace_products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id UUID NOT NULL REFERENCES marketplace_sellers(id) ON DELETE RESTRICT,
  slug VARCHAR(140) NOT NULL UNIQUE,
  title VARCHAR(140) NOT NULL CHECK (char_length(title) BETWEEN 5 AND 140),
  summary VARCHAR(280) NOT NULL,
  description TEXT NOT NULL CHECK (char_length(description) BETWEEN 30 AND 12000),
  category VARCHAR(80) NOT NULL,
  brand VARCHAR(100),
  model VARCHAR(100),
  condition VARCHAR(24) NOT NULL CHECK (condition IN ('nuevo', 'usado', 'reacondicionado')),
  country_of_origin VARCHAR(100) NOT NULL,
  image_url TEXT,
  price_clp BIGINT NOT NULL CHECK (price_clp >= 200),
  stock INTEGER NOT NULL DEFAULT 1 CHECK (stock >= 0),
  shipping_method VARCHAR(120) NOT NULL,
  shipping_cost_clp BIGINT NOT NULL DEFAULT 0 CHECK (shipping_cost_clp >= 0),
  delivery_min_days INTEGER NOT NULL CHECK (delivery_min_days BETWEEN 0 AND 365),
  delivery_max_days INTEGER NOT NULL CHECK (delivery_max_days BETWEEN delivery_min_days AND 365),
  guarantee_text VARCHAR(1500) NOT NULL DEFAULT '',
  returns_policy TEXT NOT NULL,
  retracto_applies BOOLEAN NOT NULL DEFAULT TRUE,
  retracto_exclusion_basis TEXT,
  listing_terms_version VARCHAR(40) NOT NULL,
  listing_terms_hash CHAR(64) NOT NULL,
  listing_terms_snapshot TEXT NOT NULL,
  listing_terms_accepted_at TIMESTAMPTZ NOT NULL,
  status VARCHAR(24) NOT NULL DEFAULT 'pending_review' CHECK (status IN ('draft', 'pending_review', 'published', 'rejected', 'archived')),
  review_note TEXT,
  reviewed_by UUID REFERENCES users(id) ON DELETE SET NULL,
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (retracto_applies OR (retracto_exclusion_basis IS NOT NULL AND char_length(retracto_exclusion_basis) >= 20))
);
CREATE INDEX marketplace_products_public_idx ON marketplace_products(status, category, created_at DESC);
CREATE INDEX marketplace_products_seller_idx ON marketplace_products(seller_id, status, created_at DESC);
CREATE TABLE marketplace_payment_connections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id UUID NOT NULL UNIQUE REFERENCES marketplace_sellers(id) ON DELETE CASCADE,
  provider VARCHAR(30) NOT NULL CHECK (provider IN ('mercadopago')),
  provider_user_id VARCHAR(80) NOT NULL,
  access_token_encrypted TEXT NOT NULL,
  refresh_token_encrypted TEXT NOT NULL,
  token_expires_at TIMESTAMPTZ NOT NULL,
  scopes TEXT,
  connected_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE marketplace_oauth_states (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  provider VARCHAR(30) NOT NULL CHECK (provider IN ('mercadopago')),
  state_hash CHAR(64) NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX marketplace_oauth_states_expiry_idx ON marketplace_oauth_states(expires_at);
CREATE TABLE marketplace_orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES marketplace_products(id) ON DELETE RESTRICT,
  seller_id UUID NOT NULL REFERENCES marketplace_sellers(id) ON DELETE RESTRICT,
  buyer_user_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  product_snapshot JSONB NOT NULL,
  product_price_clp BIGINT NOT NULL CHECK (product_price_clp >= 0),
  shipping_cost_clp BIGINT NOT NULL CHECK (shipping_cost_clp >= 0),
  total_clp BIGINT NOT NULL CHECK (total_clp > 0),
  commission_rate NUMERIC(6,5) NOT NULL DEFAULT 0.00500,
  commission_base_clp BIGINT NOT NULL CHECK (commission_base_clp >= 0),
  commission_vat_clp BIGINT NOT NULL CHECK (commission_vat_clp >= 0),
  marketplace_fee_clp BIGINT NOT NULL CHECK (marketplace_fee_clp >= 0),
  currency CHAR(3) NOT NULL DEFAULT 'CLP' CHECK (currency = 'CLP'),
  status VARCHAR(24) NOT NULL DEFAULT 'pending_payment' CHECK (status IN ('pending_payment', 'paid', 'cancelled', 'refunded', 'refund_required')),
  payment_provider VARCHAR(30) NOT NULL DEFAULT 'mercadopago',
  provider_preference_id VARCHAR(100),
  provider_payment_id VARCHAR(100) UNIQUE,
  checkout_url TEXT,
  buyer_terms_version VARCHAR(40) NOT NULL,
  buyer_terms_hash CHAR(64) NOT NULL,
  buyer_terms_snapshot TEXT NOT NULL,
  buyer_accepted_at TIMESTAMPTZ NOT NULL,
  paid_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX marketplace_orders_buyer_created_idx ON marketplace_orders(buyer_user_id, created_at DESC);
CREATE INDEX marketplace_orders_seller_created_idx ON marketplace_orders(seller_id, created_at DESC);
CREATE TABLE marketplace_payment_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider VARCHAR(30) NOT NULL CHECK (provider IN ('mercadopago')),
  provider_event_id VARCHAR(160) NOT NULL,
  order_id UUID REFERENCES marketplace_orders(id) ON DELETE SET NULL,
  event_type VARCHAR(80) NOT NULL,
  received_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  processed_at TIMESTAMPTZ,
  processing_result VARCHAR(80),
  UNIQUE (provider, provider_event_id)
);
CREATE INDEX marketplace_payment_events_received_idx ON marketplace_payment_events(received_at DESC);
