ALTER TABLE marketplace_orders
  ADD COLUMN buyer_full_name VARCHAR(120),
  ADD COLUMN buyer_email VARCHAR(254),
  ADD COLUMN buyer_phone VARCHAR(40),
  ADD COLUMN shipping_address VARCHAR(240),
  ADD COLUMN shipping_commune VARCHAR(100),
  ADD COLUMN shipping_region VARCHAR(100),
  ADD COLUMN delivery_instructions VARCHAR(500);

ALTER TABLE marketplace_orders
  ADD CONSTRAINT marketplace_orders_delivery_data_check
  CHECK (
    buyer_full_name IS NULL OR (
      char_length(buyer_full_name) >= 2
      AND buyer_email IS NOT NULL
      AND buyer_phone IS NOT NULL
      AND shipping_address IS NOT NULL
      AND shipping_commune IS NOT NULL
      AND shipping_region IS NOT NULL
    )
  );
