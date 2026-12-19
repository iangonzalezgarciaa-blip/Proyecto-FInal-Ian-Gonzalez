ALTER TABLE marketplace_products
  ADD COLUMN price_includes_tax BOOLEAN NOT NULL DEFAULT TRUE;

ALTER TABLE marketplace_products
  ADD CONSTRAINT marketplace_products_price_includes_tax_check
  CHECK (price_includes_tax = TRUE);
