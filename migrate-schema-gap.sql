-- Migration to add missing columns and tables
-- Run this on all clinic databases

-- =============================
-- ADD MISSING COLUMN: is_walk_in TO PATIENTS
-- =============================
ALTER TABLE patients ADD COLUMN IF NOT EXISTS is_walk_in BOOLEAN DEFAULT false;

-- =============================
-- ADD MISSING COLUMNS TO BILLS TABLE
-- =============================
ALTER TABLE bills ADD COLUMN IF NOT EXISTS discount_percent NUMERIC(5, 2) DEFAULT 0;

-- =============================
-- ADD MISSING COLUMNS TO BILL_ITEMS TABLE
-- =============================
ALTER TABLE bill_items ADD COLUMN IF NOT EXISTS discount_percent NUMERIC(5, 2) DEFAULT 0;

-- =============================
-- ADD MISSING COLUMNS TO ARCHIVED_BILLS TABLE
-- =============================
ALTER TABLE archived_bills ADD COLUMN IF NOT EXISTS discount_percent NUMERIC(5, 2) DEFAULT 0;

-- =============================
-- ADD MISSING COLUMNS TO ARCHIVED_BILL_ITEMS TABLE
-- =============================
ALTER TABLE archived_bill_items ADD COLUMN IF NOT EXISTS discount_percent NUMERIC(5, 2) DEFAULT 0;

-- =============================
-- CREATE WALKIN_INVOICES TABLE
-- =============================
CREATE TABLE IF NOT EXISTS walkin_invoices (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  clinic_id VARCHAR NOT NULL,
  client_name TEXT NOT NULL,
  staff_id VARCHAR NOT NULL,
  
  subtotal NUMERIC(10, 2) NOT NULL,
  discount NUMERIC(10, 2) DEFAULT 0,
  discount_percent NUMERIC(5, 2) DEFAULT 0,
  tax NUMERIC(10, 2) DEFAULT 0,
  tax_percent NUMERIC(5, 2) DEFAULT 0,
  total NUMERIC(10, 2) NOT NULL,
  
  status TEXT DEFAULT 'issued',
  paid_amount NUMERIC(10, 2) DEFAULT 0,
  balance_amount NUMERIC(10, 2) DEFAULT 0,
  ref TEXT,
  date TEXT,
  time TEXT,
  notes TEXT,
  payment_mode TEXT,
  
  registered_patient_id VARCHAR,
  pdf_url TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- =============================
-- CREATE WALKIN_INVOICE_ITEMS TABLE
-- =============================
CREATE TABLE IF NOT EXISTS walkin_invoice_items (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_id VARCHAR NOT NULL,
  
  inventory_item_id VARCHAR NOT NULL,
  description TEXT,
  category TEXT,
  quantity INTEGER DEFAULT 1,
  unit_price NUMERIC(10, 2) NOT NULL,
  discount_percent NUMERIC(5, 2) DEFAULT 0,
  discount_amount NUMERIC(10, 2) DEFAULT 0,
  line_total NUMERIC(10, 2) NOT NULL
);

-- =============================
-- CREATE WALKIN_ESTIMATES TABLE (if needed)
-- =============================
CREATE TABLE IF NOT EXISTS walkin_estimates (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  clinic_id VARCHAR NOT NULL,
  client_name TEXT NOT NULL,
  staff_id VARCHAR NOT NULL,
  
  subtotal NUMERIC(10, 2) NOT NULL,
  discount NUMERIC(10, 2) DEFAULT 0,
  discount_percent NUMERIC(5, 2) DEFAULT 0,
  tax NUMERIC(10, 2) DEFAULT 0,
  tax_percent NUMERIC(5, 2) DEFAULT 0,
  total NUMERIC(10, 2) NOT NULL,
  
  status TEXT DEFAULT 'draft',
  ref TEXT,
  date TEXT,
  time TEXT,
  notes TEXT,
  
  registered_patient_id VARCHAR,
  created_at TIMESTAMP DEFAULT NOW()
);

-- =============================
-- CREATE WALKIN_ESTIMATE_ITEMS TABLE (if needed)
-- =============================
CREATE TABLE IF NOT EXISTS walkin_estimate_items (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  estimate_id VARCHAR NOT NULL,
  
  inventory_item_id VARCHAR NOT NULL,
  description TEXT,
  category TEXT,
  quantity INTEGER DEFAULT 1,
  unit_price NUMERIC(10, 2) NOT NULL,
  discount_percent NUMERIC(5, 2) DEFAULT 0,
  discount_amount NUMERIC(10, 2) DEFAULT 0,
  line_total NUMERIC(10, 2) NOT NULL
);
