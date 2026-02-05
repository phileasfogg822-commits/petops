CREATE TABLE IF NOT EXISTS staff (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  clinic_id VARCHAR NOT NULL,
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS patients (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  clinic_id VARCHAR NOT NULL,
  pet_name TEXT NOT NULL,
  species TEXT NOT NULL,
  breed TEXT,
  age TEXT,
  gender TEXT,
  weight TEXT,
  owner_name TEXT NOT NULL,
  owner_phone TEXT,
  owner_email TEXT,
  assigned_staff_id VARCHAR NOT NULL,
  status TEXT DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS inventory_items (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  clinic_id VARCHAR NOT NULL,
  type TEXT NOT NULL,
  name TEXT NOT NULL,
  price NUMERIC(10,2) NOT NULL,
  stock_qty INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS vaccinations (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  clinic_id VARCHAR NOT NULL,
  patient_id VARCHAR NOT NULL,
  staff_id VARCHAR NOT NULL,
  vaccine_id VARCHAR,
  vaccine_name TEXT NOT NULL,
  category TEXT DEFAULT 'Core',
  admin_date TEXT,
  batch TEXT,
  expiry_date TEXT,
  injection_site TEXT,
  notes TEXT,
  next_due_date TEXT,
  reminder_enabled BOOLEAN DEFAULT true,
  reminder_interval TEXT,
  billable BOOLEAN DEFAULT true,
  cost NUMERIC(10,2) DEFAULT 0,
  admin_fee NUMERIC(10,2) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS dewormings (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  clinic_id VARCHAR NOT NULL,
  patient_id VARCHAR NOT NULL,
  staff_id VARCHAR NOT NULL,
  deworming_id VARCHAR,
  deworming_name TEXT NOT NULL,
  type TEXT DEFAULT 'Oral',
  admin_date TEXT,
  batch TEXT,
  expiry_date TEXT,
  notes TEXT,
  next_due_date TEXT,
  reminder_enabled BOOLEAN DEFAULT true,
  reminder_interval TEXT,
  billable BOOLEAN DEFAULT true,
  cost NUMERIC(10,2) DEFAULT 0,
  admin_fee NUMERIC(10,2) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS bills (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  clinic_id VARCHAR NOT NULL,
  patient_id VARCHAR NOT NULL,
  staff_id VARCHAR NOT NULL,
  subtotal NUMERIC(10,2) NOT NULL,
  discount NUMERIC(10,2) DEFAULT 0,
  tax NUMERIC(10,2) DEFAULT 0,
  total NUMERIC(10,2) NOT NULL,
  pdf_url TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS bill_items (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  bill_id VARCHAR NOT NULL,
  inventory_item_id VARCHAR NOT NULL,
  description TEXT,
  qty INTEGER DEFAULT 1,
  unit_price NUMERIC(10,2) NOT NULL,
  line_total NUMERIC(10,2) NOT NULL
);

CREATE TABLE IF NOT EXISTS prescriptions (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  clinic_id VARCHAR NOT NULL,
  patient_id VARCHAR NOT NULL,
  staff_id VARCHAR NOT NULL,
  diagnosis TEXT,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS prescription_items (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  prescription_id VARCHAR NOT NULL,
  inventory_item_id VARCHAR NOT NULL,
  qty INTEGER DEFAULT 1,
  unit_price NUMERIC(10,2) NOT NULL,
  line_total NUMERIC(10,2) NOT NULL
);

CREATE TABLE IF NOT EXISTS appointments (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  clinic_id VARCHAR NOT NULL,
  patient_id VARCHAR NOT NULL,
  scheduled_at TIMESTAMP,
  status TEXT DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS diagnoses (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  clinic_id VARCHAR NOT NULL,
  patient_id VARCHAR NOT NULL,
  diagnosis_name TEXT NOT NULL,
  notes TEXT,
  diagnosed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS procedures (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  clinic_id VARCHAR NOT NULL,
  patient_id VARCHAR NOT NULL,
  procedure_name TEXT NOT NULL,
  notes TEXT,
  scheduled_at TIMESTAMP,
  status TEXT DEFAULT 'scheduled',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS reminders (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  clinic_id VARCHAR NOT NULL,
  patient_id VARCHAR NOT NULL,
  reminder_type TEXT NOT NULL,
  reminder_date TIMESTAMP NOT NULL,
  message TEXT,
  status TEXT DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS estimates (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  clinic_id VARCHAR NOT NULL,
  patient_id VARCHAR NOT NULL,
  total NUMERIC(10,2) NOT NULL,
  status TEXT DEFAULT 'draft',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Clinics/Users table for tenant database authentication
CREATE TABLE IF NOT EXISTS clinics (
  id VARCHAR PRIMARY KEY,
  name TEXT NOT NULL,
  username TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,  -- bcrypt hashed
  email TEXT,
  phone TEXT,
  address TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

/**
 * MULTI-TENANT MAPPING TABLE
 * 
 * This table lives in the main clinic_db and maps each clinic to its dedicated database.
 * When a user logs in with a clinic ID, this table is queried to find which database
 * contains that clinic's data.
 * 
 * To add a new clinic (2 steps):
 * 1. Create a new PostgreSQL database: CREATE DATABASE clinic_db_<clinic_id>;
 * 2. Insert a row into this tenants table:
 *    INSERT INTO tenants (clinic_id, db_name, username) 
 *    VALUES ('clinic-001', 'clinic_db_clinic_001', 'doctor@clinic1.com')
 *    ON CONFLICT (clinic_id) DO NOTHING;
 */
CREATE TABLE IF NOT EXISTS tenants (
  clinic_id VARCHAR PRIMARY KEY,
  db_name VARCHAR NOT NULL UNIQUE,
  username VARCHAR UNIQUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_tenants_db_name ON tenants(db_name);
CREATE INDEX IF NOT EXISTS idx_tenants_username ON tenants(username);