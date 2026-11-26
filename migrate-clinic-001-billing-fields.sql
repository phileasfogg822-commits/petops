-- Adds billing/estimate fields for clinic-001 tenant DB only.

ALTER TABLE bills
  ADD COLUMN IF NOT EXISTS items jsonb,
  ADD COLUMN IF NOT EXISTS discount_percent numeric(10,2),
  ADD COLUMN IF NOT EXISTS tax_percent numeric(10,2),
  ADD COLUMN IF NOT EXISTS responsible text;

ALTER TABLE estimates
  ADD COLUMN IF NOT EXISTS ref text,
  ADD COLUMN IF NOT EXISTS date text,
  ADD COLUMN IF NOT EXISTS responsible text,
  ADD COLUMN IF NOT EXISTS notes text,
  ADD COLUMN IF NOT EXISTS items jsonb,
  ADD COLUMN IF NOT EXISTS subtotal numeric(10,2),
  ADD COLUMN IF NOT EXISTS discount_amount numeric(10,2),
  ADD COLUMN IF NOT EXISTS discount_percent numeric(10,2),
  ADD COLUMN IF NOT EXISTS tax_percent numeric(10,2),
  ADD COLUMN IF NOT EXISTS tax numeric(10,2);
