ALTER TABLE marketplace_sellers
  ADD COLUMN tax_documents_verified BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN tax_documents_verified_by UUID REFERENCES users(id) ON DELETE SET NULL,
  ADD COLUMN tax_documents_verified_at TIMESTAMPTZ;

ALTER TABLE marketplace_sellers
  ADD CONSTRAINT marketplace_sellers_tax_verification_audit_check
  CHECK (
    (tax_documents_verified = FALSE AND tax_documents_verified_by IS NULL AND tax_documents_verified_at IS NULL)
    OR
    (tax_documents_verified = TRUE AND tax_documents_verified_by IS NOT NULL AND tax_documents_verified_at IS NOT NULL)
  );
