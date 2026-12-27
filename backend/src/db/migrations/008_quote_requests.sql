CREATE TABLE quote_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  status VARCHAR(24) NOT NULL DEFAULT 'submitted'
    CHECK (status IN ('submitted', 'in_review', 'quoted', 'accepted', 'rejected', 'cancelled')),
  message TEXT NOT NULL DEFAULT '' CHECK (char_length(message) <= 4000),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX quote_requests_customer_created_idx
  ON quote_requests(customer_user_id, created_at DESC);
CREATE INDEX quote_requests_status_created_idx
  ON quote_requests(status, created_at DESC);

CREATE TABLE quote_request_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  quote_request_id UUID NOT NULL REFERENCES quote_requests(id) ON DELETE CASCADE,
  service_id UUID REFERENCES services(id) ON DELETE SET NULL,
  service_title_snapshot VARCHAR(120) NOT NULL,
  category_snapshot VARCHAR(80),
  summary_snapshot VARCHAR(240),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX quote_request_items_request_idx
  ON quote_request_items(quote_request_id, created_at);
CREATE INDEX quote_request_items_service_idx
  ON quote_request_items(service_id);
