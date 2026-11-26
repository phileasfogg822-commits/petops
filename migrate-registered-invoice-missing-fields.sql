-- Add missing fields for registered-patient invoices
-- Applies to current database context

ALTER TABLE bills
  ADD COLUMN IF NOT EXISTS time text;

ALTER TABLE archived_bills
  ADD COLUMN IF NOT EXISTS time text;

ALTER TABLE bill_items
  ADD COLUMN IF NOT EXISTS category text,
  ADD COLUMN IF NOT EXISTS discount_percent numeric(5,2) DEFAULT 0,
  ADD COLUMN IF NOT EXISTS discount_amount numeric(10,2) DEFAULT 0;

ALTER TABLE archived_bill_items
  ADD COLUMN IF NOT EXISTS category text,
  ADD COLUMN IF NOT EXISTS discount_percent numeric(5,2) DEFAULT 0,
  ADD COLUMN IF NOT EXISTS discount_amount numeric(10,2) DEFAULT 0;

UPDATE bill_items
SET category = 'other'
WHERE category IS NULL;

UPDATE archived_bill_items
SET category = 'other'
WHERE category IS NULL;
