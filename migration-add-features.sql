-- ============================================================
-- MIGRATION SCRIPT: ADD NEW FEATURE COLUMNS
-- ============================================================

-- Add is_walk_in column to patients if missing
ALTER TABLE patients
ADD COLUMN IF NOT EXISTS is_walk_in BOOLEAN DEFAULT false;

-- Add missing discount and tax percentage columns to bills
ALTER TABLE bills
ADD COLUMN IF NOT EXISTS discount_percent NUMERIC(5,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS tax_percent NUMERIC(5,2) DEFAULT 0;

-- Add missing columns to archived_bills
ALTER TABLE archived_bills
ADD COLUMN IF NOT EXISTS discount_percent NUMERIC(5,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS tax_percent NUMERIC(5,2) DEFAULT 0;

-- Ensure walk-in invoice tables exist with correct structure
DROP TABLE IF EXISTS walkin_invoices CASCADE;
DROP TABLE IF EXISTS walkin_invoice_items CASCADE;
DROP TABLE IF EXISTS walkin_estimates CASCADE;
DROP TABLE IF EXISTS walkin_estimate_items CASCADE;

CREATE TABLE walkin_invoices (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  clinic_id VARCHAR NOT NULL,
  client_name TEXT NOT NULL,
  staff_id VARCHAR NOT NULL,
  subtotal NUMERIC(10,2) NOT NULL,
  discount NUMERIC(10,2) DEFAULT 0,
  discount_percent NUMERIC(5,2) DEFAULT 0,
  tax NUMERIC(10,2) DEFAULT 0,
  tax_percent NUMERIC(5,2) DEFAULT 0,
  total NUMERIC(10,2) NOT NULL,
  status TEXT DEFAULT 'issued',
  paid_amount NUMERIC(10,2) DEFAULT 0,
  balance_amount NUMERIC(10,2) DEFAULT 0,
  ref TEXT,
  date TEXT,
  time TEXT,
  notes TEXT,
  payment_mode TEXT,
  registered_patient_id VARCHAR,
  pdf_url TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE walkin_invoice_items (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_id VARCHAR NOT NULL,
  inventory_item_id VARCHAR NOT NULL,
  description TEXT,
  category TEXT,
  quantity INTEGER DEFAULT 1,
  unit_price NUMERIC(10,2) NOT NULL,
  discount_percent NUMERIC(5,2) DEFAULT 0,
  discount_amount NUMERIC(10,2) DEFAULT 0,
  line_total NUMERIC(10,2) NOT NULL
);

CREATE TABLE walkin_estimates (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  clinic_id VARCHAR NOT NULL,
  client_name TEXT NOT NULL,
  staff_id VARCHAR NOT NULL,
  subtotal NUMERIC(10,2) NOT NULL,
  discount NUMERIC(10,2) DEFAULT 0,
  discount_percent NUMERIC(5,2) DEFAULT 0,
  tax NUMERIC(10,2) DEFAULT 0,
  tax_percent NUMERIC(5,2) DEFAULT 0,
  total NUMERIC(10,2) NOT NULL,
  status TEXT DEFAULT 'draft',
  ref TEXT,
  date TEXT,
  time TEXT,
  notes TEXT,
  registered_patient_id VARCHAR,
  pdf_url TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE walkin_estimate_items (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  estimate_id VARCHAR NOT NULL,
  inventory_item_id VARCHAR NOT NULL,
  description TEXT,
  category TEXT,
  quantity INTEGER DEFAULT 1,
  unit_price NUMERIC(10,2) NOT NULL,
  discount_percent NUMERIC(5,2) DEFAULT 0,
  discount_amount NUMERIC(10,2) DEFAULT 0,
  line_total NUMERIC(10,2) NOT NULL
);

-- Create indexes for walk-in tables
CREATE INDEX idx_walkin_invoices_clinic_id ON walkin_invoices(clinic_id);
CREATE INDEX idx_walkin_invoices_date ON walkin_invoices(date);
CREATE INDEX idx_walkin_invoice_items_invoice_id ON walkin_invoice_items(invoice_id);
CREATE INDEX idx_walkin_estimates_clinic_id ON walkin_estimates(clinic_id);
CREATE INDEX idx_walkin_estimates_date ON walkin_estimates(date);
CREATE INDEX idx_walkin_estimate_items_estimate_id ON walkin_estimate_items(estimate_id);

-- ============================================================
-- MIGRATION COMPLETE
-- ============================================================

SELECT 'Migration completed successfully at ' || NOW() as status;
