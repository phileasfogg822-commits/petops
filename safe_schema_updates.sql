-- Safe schema updates: create archive tables and add missing billing columns without dropping data

-- === bills columns ===
ALTER TABLE bills
  ADD COLUMN IF NOT EXISTS staff_id varchar,
  ADD COLUMN IF NOT EXISTS subtotal numeric(10,2),
  ADD COLUMN IF NOT EXISTS discount numeric(10,2) DEFAULT 0,
  ADD COLUMN IF NOT EXISTS tax numeric(10,2) DEFAULT 0,
  ADD COLUMN IF NOT EXISTS total numeric(10,2),
  ADD COLUMN IF NOT EXISTS billable boolean DEFAULT true,
  ADD COLUMN IF NOT EXISTS status text,
  ADD COLUMN IF NOT EXISTS paid_amount numeric(10,2),
  ADD COLUMN IF NOT EXISTS balance_amount numeric(10,2),
  ADD COLUMN IF NOT EXISTS ref text,
  ADD COLUMN IF NOT EXISTS date text,
  ADD COLUMN IF NOT EXISTS notes text,
  ADD COLUMN IF NOT EXISTS payment_mode text,
  ADD COLUMN IF NOT EXISTS pdf_url text;

-- === archived_bills table ===
CREATE TABLE IF NOT EXISTS archived_bills (
  id varchar PRIMARY KEY DEFAULT gen_random_uuid(),
  clinic_id varchar NOT NULL,
  patient_id varchar NOT NULL,
  staff_id varchar NOT NULL,
  subtotal numeric(10,2) NOT NULL,
  discount numeric(10,2) DEFAULT 0,
  tax numeric(10,2) DEFAULT 0,
  total numeric(10,2) NOT NULL,
  billable boolean DEFAULT true,
  status text,
  paid_amount numeric(10,2),
  balance_amount numeric(10,2),
  ref text,
  date text,
  notes text,
  payment_mode text,
  pdf_url text,
  created_at timestamp DEFAULT now(),
  archived_at timestamp DEFAULT now()
);

-- === archived_reminders table ===
CREATE TABLE IF NOT EXISTS archived_reminders (
  id varchar PRIMARY KEY DEFAULT gen_random_uuid(),
  clinic_id varchar NOT NULL,
  patient_id varchar NOT NULL,
  reminder_type text NOT NULL,
  reminder_date timestamp NOT NULL,
  message text,
  status text DEFAULT 'pending',
  created_at timestamp DEFAULT now(),
  archived_at timestamp DEFAULT now()
);

-- === vaccinations items column ===
ALTER TABLE vaccinations
  ADD COLUMN IF NOT EXISTS items jsonb;

-- === dewormings items column ===
ALTER TABLE dewormings
  ADD COLUMN IF NOT EXISTS items jsonb;
