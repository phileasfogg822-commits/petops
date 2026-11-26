-- ============================================================
-- CLINIC COMPANION DATABASE INITIALIZATION SCRIPT
-- Fresh database setup with all new features
-- ============================================================

-- ============================================================
-- CORE TABLES
-- ============================================================

-- Clinics/Users table for tenant database authentication
CREATE TABLE IF NOT EXISTS clinics (
  id VARCHAR PRIMARY KEY,
  name TEXT NOT NULL,
  username TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  address TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Staff table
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

-- Patients table with walk-in flag
CREATE TABLE IF NOT EXISTS patients (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  clinic_id VARCHAR NOT NULL,
  pet_name TEXT NOT NULL,
  species TEXT NOT NULL,
  breed TEXT,
  dob TEXT,
  age TEXT,
  gender TEXT,
  weight TEXT,
  weight_unit TEXT,
  color TEXT,
  microchip_id TEXT,
  neutered BOOLEAN,
  owner_name TEXT NOT NULL,
  owner_phone TEXT,
  owner_email TEXT,
  owner_address TEXT,
  owner_address_structured JSONB,
  emergency_contact JSONB,
  assigned_staff_id VARCHAR NOT NULL,
  registration_date TEXT,
  clinic TEXT,
  photo_url TEXT,
  medical_alerts JSONB,
  allergies JSONB,
  chronic_conditions JSONB,
  behavioral_warnings JSONB,
  vaccinated BOOLEAN,
  deworming_last_date TEXT,
  deworming_notes TEXT,
  insurance JSONB,
  is_walk_in BOOLEAN DEFAULT false,
  status TEXT DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS archived_patients (LIKE patients INCLUDING ALL);
ALTER TABLE archived_patients ADD COLUMN IF NOT EXISTS archived_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;

-- ============================================================
-- INVENTORY
-- ============================================================

CREATE TABLE IF NOT EXISTS inventory_items (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  clinic_id VARCHAR NOT NULL,
  type TEXT NOT NULL,
  name TEXT NOT NULL,
  category TEXT DEFAULT 'General',
  barcode TEXT,
  price NUMERIC(10,2) NOT NULL,
  stock_qty INTEGER DEFAULT 0,
  min_stock INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- PRESCRIPTIONS
-- ============================================================

CREATE TABLE IF NOT EXISTS prescriptions (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  clinic_id VARCHAR NOT NULL,
  patient_id VARCHAR NOT NULL,
  medicine_name TEXT NOT NULL,
  dosage TEXT,
  frequency TEXT,
  duration TEXT,
  staff_id VARCHAR NOT NULL,
  prescription_date TEXT,
  status TEXT,
  medications JSONB,
  diagnosis TEXT,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS archived_prescriptions (LIKE prescriptions INCLUDING ALL);
ALTER TABLE archived_prescriptions ADD COLUMN IF NOT EXISTS archived_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;

CREATE TABLE IF NOT EXISTS prescription_items (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  prescription_id VARCHAR NOT NULL,
  inventory_item_id VARCHAR NOT NULL,
  qty INTEGER DEFAULT 1,
  unit_price NUMERIC(10,2) NOT NULL,
  line_total NUMERIC(10,2) NOT NULL
);

CREATE TABLE IF NOT EXISTS archived_prescription_items (LIKE prescription_items INCLUDING ALL);
ALTER TABLE archived_prescription_items ADD COLUMN IF NOT EXISTS archived_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;

-- ============================================================
-- APPOINTMENTS
-- ============================================================

CREATE TABLE IF NOT EXISTS appointments (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  clinic_id VARCHAR NOT NULL,
  patient_id VARCHAR NOT NULL,
  scheduled_at TIMESTAMP,
  type TEXT,
  assigned_staff TEXT,
  notes TEXT,
  status TEXT DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS archived_appointments (LIKE appointments INCLUDING ALL);
ALTER TABLE archived_appointments ADD COLUMN IF NOT EXISTS archived_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;

-- ============================================================
-- DIAGNOSES
-- ============================================================

CREATE TABLE IF NOT EXISTS diagnoses (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  clinic_id VARCHAR NOT NULL,
  patient_id VARCHAR NOT NULL,
  diagnosis_name TEXT NOT NULL,
  diagnosis TEXT,
  diagnosis_date TEXT,
  diagnosis_time TEXT,
  issue_type TEXT,
  diagnosed_by TEXT,
  visit_type TEXT,
  reason_for_visit TEXT,
  subjective JSONB,
  objective JSONB,
  differentials JSONB,
  diagnostic_certainty TEXT,
  attachments JSONB,
  notes TEXT,
  diagnosed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS archived_diagnoses (LIKE diagnoses INCLUDING ALL);
ALTER TABLE archived_diagnoses ADD COLUMN IF NOT EXISTS archived_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;

-- ============================================================
-- PROCEDURES
-- ============================================================

CREATE TABLE IF NOT EXISTS procedures (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  clinic_id VARCHAR NOT NULL,
  patient_id VARCHAR NOT NULL,
  procedure_name TEXT NOT NULL,
  performed_by TEXT,
  category TEXT,
  description TEXT,
  follow_up_notes TEXT,
  clinical_notes TEXT,
  procedure_items JSONB,
  used_inventory_ids JSONB,
  duration_minutes INTEGER,
  outcome TEXT,
  notes TEXT,
  scheduled_at TIMESTAMP,
  status TEXT DEFAULT 'scheduled',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS archived_procedures (LIKE procedures INCLUDING ALL);
ALTER TABLE archived_procedures ADD COLUMN IF NOT EXISTS archived_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;

-- ============================================================
-- PET INSURANCE
-- ============================================================

CREATE TABLE IF NOT EXISTS pet_insurance (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  clinic_id VARCHAR NOT NULL,
  pet_id VARCHAR NOT NULL,
  provider_name TEXT NOT NULL,
  policy_number TEXT NOT NULL,
  coverage_type TEXT,
  start_date TEXT,
  end_date TEXT,
  claim_contact_email TEXT,
  policy_document_url TEXT,
  notes TEXT,
  deductible_amount NUMERIC(10,2),
  annual_limit NUMERIC(10,2),
  co_pay_percentage NUMERIC(5,2),
  active_status BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS insurance_claims (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  clinic_id VARCHAR NOT NULL,
  pet_id VARCHAR NOT NULL,
  visit_id VARCHAR,
  insurance_id VARCHAR,
  bill_id VARCHAR,
  claim_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  claim_amount NUMERIC(10,2) DEFAULT 0,
  claim_status TEXT DEFAULT 'Draft',
  claim_document_url TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- VACCINATIONS
-- ============================================================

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
  custom_interval TEXT,
  billable BOOLEAN DEFAULT true,
  cost NUMERIC(10,2) DEFAULT 0,
  admin_fee NUMERIC(10,2) DEFAULT 0,
  total NUMERIC(10,2) DEFAULT 0,
  quantity INTEGER DEFAULT 0,
  bill_ref TEXT,
  status TEXT,
  items JSONB,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS archived_vaccinations (LIKE vaccinations INCLUDING ALL);
ALTER TABLE archived_vaccinations ADD COLUMN IF NOT EXISTS archived_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;

-- ============================================================
-- DEWORMINGS
-- ============================================================

CREATE TABLE IF NOT EXISTS dewormings (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  clinic_id VARCHAR NOT NULL,
  patient_id VARCHAR NOT NULL,
  staff_id VARCHAR NOT NULL,
  deworming_id VARCHAR,
  product_name TEXT,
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
  items JSONB,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS archived_dewormings (LIKE dewormings INCLUDING ALL);
ALTER TABLE archived_dewormings ADD COLUMN IF NOT EXISTS archived_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;

-- ============================================================
-- BILLING
-- ============================================================

CREATE TABLE IF NOT EXISTS bills (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  clinic_id VARCHAR NOT NULL,
  patient_id VARCHAR NOT NULL,
  staff_id VARCHAR NOT NULL,
  subtotal NUMERIC(10,2) NOT NULL,
  discount NUMERIC(10,2) DEFAULT 0,
  discount_percent NUMERIC(5,2) DEFAULT 0,
  tax NUMERIC(10,2) DEFAULT 0,
  tax_percent NUMERIC(5,2) DEFAULT 0,
  total NUMERIC(10,2) NOT NULL,
  billable BOOLEAN DEFAULT true,
  status TEXT,
  paid_amount NUMERIC(10,2),
  balance_amount NUMERIC(10,2),
  ref TEXT,
  date TEXT,
  notes TEXT,
  payment_mode TEXT,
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

CREATE TABLE IF NOT EXISTS archived_bills (LIKE bills INCLUDING ALL);
ALTER TABLE archived_bills ADD COLUMN IF NOT EXISTS archived_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;

CREATE TABLE IF NOT EXISTS archived_bill_items (LIKE bill_items INCLUDING ALL);
ALTER TABLE archived_bill_items ADD COLUMN IF NOT EXISTS archived_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;

-- ============================================================
-- WALK-IN INVOICES
-- ============================================================

CREATE TABLE IF NOT EXISTS walkin_invoices (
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

CREATE TABLE IF NOT EXISTS walkin_invoice_items (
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

-- ============================================================
-- WALK-IN ESTIMATES
-- ============================================================

CREATE TABLE IF NOT EXISTS walkin_estimates (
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

CREATE TABLE IF NOT EXISTS walkin_estimate_items (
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

-- ============================================================
-- ESTIMATES
-- ============================================================

CREATE TABLE IF NOT EXISTS estimates (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  clinic_id VARCHAR NOT NULL,
  patient_id VARCHAR NOT NULL,
  total NUMERIC(10,2) NOT NULL,
  status TEXT DEFAULT 'draft',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS archived_estimates (LIKE estimates INCLUDING ALL);
ALTER TABLE archived_estimates ADD COLUMN IF NOT EXISTS archived_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;

-- ============================================================
-- REMINDERS
-- ============================================================

CREATE TABLE IF NOT EXISTS reminders (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  clinic_id VARCHAR NOT NULL,
  patient_id VARCHAR NOT NULL,
  reminder_type TEXT NOT NULL,
  reminder_date TIMESTAMP NOT NULL,
  message TEXT,
  tomorrow BOOLEAN DEFAULT FALSE,
  status TEXT DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS archived_reminders (LIKE reminders INCLUDING ALL);
ALTER TABLE archived_reminders ADD COLUMN IF NOT EXISTS archived_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;

-- ============================================================
-- GOOGLE CALENDAR INTEGRATION
-- ============================================================

CREATE TABLE IF NOT EXISTS google_calendar_tokens (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  clinic_id VARCHAR NOT NULL,
  access_token TEXT,
  refresh_token TEXT,
  scope TEXT,
  token_type TEXT,
  expiry_date TIMESTAMP,
  calendar_id TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS google_calendar_events (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  clinic_id VARCHAR NOT NULL,
  source_type TEXT NOT NULL,
  source_id TEXT NOT NULL,
  event_id TEXT NOT NULL,
  calendar_id TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- MULTI-TENANT SUPPORT
-- ============================================================

/**
 * MULTI-TENANT MAPPING TABLE
 * 
 * This table lives in the main clinic_db and maps each clinic to its dedicated database.
 * When a user logs in with a clinic ID, this table is queried to find which database
 * contains that clinic's data.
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

-- ============================================================
-- INDEXES FOR PERFORMANCE
-- ============================================================

CREATE INDEX IF NOT EXISTS idx_patients_clinic_id ON patients(clinic_id);
CREATE INDEX IF NOT EXISTS idx_patients_owner_phone ON patients(owner_phone);
CREATE INDEX IF NOT EXISTS idx_staff_clinic_id ON staff(clinic_id);
CREATE INDEX IF NOT EXISTS idx_inventory_clinic_id ON inventory_items(clinic_id);
CREATE INDEX IF NOT EXISTS idx_appointments_clinic_id ON appointments(clinic_id);
CREATE INDEX IF NOT EXISTS idx_appointments_patient_id ON appointments(patient_id);
CREATE INDEX IF NOT EXISTS idx_bills_clinic_id ON bills(clinic_id);
CREATE INDEX IF NOT EXISTS idx_bills_patient_id ON bills(patient_id);
CREATE INDEX IF NOT EXISTS idx_walkin_invoices_clinic_id ON walkin_invoices(clinic_id);
CREATE INDEX IF NOT EXISTS idx_walkin_estimates_clinic_id ON walkin_estimates(clinic_id);
CREATE INDEX IF NOT EXISTS idx_vaccinations_clinic_id ON vaccinations(clinic_id);
CREATE INDEX IF NOT EXISTS idx_vaccinations_patient_id ON vaccinations(patient_id);
CREATE INDEX IF NOT EXISTS idx_dewormings_clinic_id ON dewormings(clinic_id);
CREATE INDEX IF NOT EXISTS idx_prescriptions_clinic_id ON prescriptions(clinic_id);
CREATE INDEX IF NOT EXISTS idx_diagnoses_clinic_id ON diagnoses(clinic_id);
CREATE INDEX IF NOT EXISTS idx_procedures_clinic_id ON procedures(clinic_id);

-- ============================================================
-- DATABASE INITIALIZATION COMPLETE
-- ============================================================

-- Add timestamps
SELECT 'Database initialized successfully at ' || NOW() as status;
