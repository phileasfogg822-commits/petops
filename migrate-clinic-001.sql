ALTER TABLE vaccinations ADD COLUMN IF NOT EXISTS staff_id VARCHAR NOT NULL DEFAULT 'staff-001';
ALTER TABLE vaccinations ADD COLUMN IF NOT EXISTS vaccine_id VARCHAR;
ALTER TABLE vaccinations ADD COLUMN IF NOT EXISTS category TEXT DEFAULT 'Core';
ALTER TABLE vaccinations ADD COLUMN IF NOT EXISTS admin_date TEXT;
ALTER TABLE vaccinations ADD COLUMN IF NOT EXISTS batch TEXT;
ALTER TABLE vaccinations ADD COLUMN IF NOT EXISTS expiry_date TEXT;
ALTER TABLE vaccinations ADD COLUMN IF NOT EXISTS injection_site TEXT;
ALTER TABLE vaccinations ADD COLUMN IF NOT EXISTS notes TEXT;
ALTER TABLE vaccinations ADD COLUMN IF NOT EXISTS next_due_date TEXT;
ALTER TABLE vaccinations ADD COLUMN IF NOT EXISTS reminder_enabled BOOLEAN DEFAULT true;
ALTER TABLE vaccinations ADD COLUMN IF NOT EXISTS reminder_interval TEXT;
ALTER TABLE vaccinations ADD COLUMN IF NOT EXISTS billable BOOLEAN DEFAULT true;
ALTER TABLE vaccinations ADD COLUMN IF NOT EXISTS cost NUMERIC(10,2) DEFAULT 0;
ALTER TABLE vaccinations ADD COLUMN IF NOT EXISTS admin_fee NUMERIC(10,2) DEFAULT 0;
ALTER TABLE vaccinations ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;

ALTER TABLE dewormings ADD COLUMN IF NOT EXISTS staff_id VARCHAR NOT NULL DEFAULT 'staff-001';
ALTER TABLE dewormings ADD COLUMN IF NOT EXISTS deworming_id VARCHAR;
ALTER TABLE dewormings ADD COLUMN IF NOT EXISTS deworming_name TEXT;
ALTER TABLE dewormings ADD COLUMN IF NOT EXISTS type TEXT DEFAULT 'Oral';
ALTER TABLE dewormings ADD COLUMN IF NOT EXISTS admin_date TEXT;
ALTER TABLE dewormings ADD COLUMN IF NOT EXISTS batch TEXT;
ALTER TABLE dewormings ADD COLUMN IF NOT EXISTS expiry_date TEXT;
ALTER TABLE dewormings ADD COLUMN IF NOT EXISTS notes TEXT;
ALTER TABLE dewormings ADD COLUMN IF NOT EXISTS next_due_date TEXT;
ALTER TABLE dewormings ADD COLUMN IF NOT EXISTS reminder_enabled BOOLEAN DEFAULT true;
ALTER TABLE dewormings ADD COLUMN IF NOT EXISTS reminder_interval TEXT;
ALTER TABLE dewormings ADD COLUMN IF NOT EXISTS billable BOOLEAN DEFAULT true;
ALTER TABLE dewormings ADD COLUMN IF NOT EXISTS cost NUMERIC(10,2) DEFAULT 0;
ALTER TABLE dewormings ADD COLUMN IF NOT EXISTS admin_fee NUMERIC(10,2) DEFAULT 0;
ALTER TABLE dewormings ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;

ALTER TABLE prescriptions ADD COLUMN IF NOT EXISTS staff_id VARCHAR NOT NULL DEFAULT 'staff-001';
ALTER TABLE prescriptions ADD COLUMN IF NOT EXISTS diagnosis TEXT;
ALTER TABLE prescriptions ADD COLUMN IF NOT EXISTS notes TEXT;

ALTER TABLE bills ADD COLUMN IF NOT EXISTS staff_id VARCHAR NOT NULL DEFAULT 'staff-001';
ALTER TABLE bills ADD COLUMN IF NOT EXISTS subtotal NUMERIC(10,2);
ALTER TABLE bills ADD COLUMN IF NOT EXISTS discount NUMERIC(10,2) DEFAULT 0;
ALTER TABLE bills ADD COLUMN IF NOT EXISTS tax NUMERIC(10,2) DEFAULT 0;
ALTER TABLE bills ADD COLUMN IF NOT EXISTS pdf_url TEXT;

CREATE TABLE IF NOT EXISTS bill_items (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  bill_id VARCHAR NOT NULL,
  inventory_item_id VARCHAR NOT NULL,
  description TEXT,
  qty INTEGER DEFAULT 1,
  unit_price NUMERIC(10,2) NOT NULL,
  line_total NUMERIC(10,2) NOT NULL
);

CREATE TABLE IF NOT EXISTS prescription_items (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  prescription_id VARCHAR NOT NULL,
  inventory_item_id VARCHAR NOT NULL,
  qty INTEGER DEFAULT 1,
  unit_price NUMERIC(10,2) NOT NULL,
  line_total NUMERIC(10,2) NOT NULL
);

UPDATE vaccinations SET admin_date = COALESCE(admin_date, date_given::text), next_due_date = COALESCE(next_due_date, next_due::text);
UPDATE dewormings SET deworming_name = COALESCE(deworming_name, product_name), admin_date = COALESCE(admin_date, date_given::text), next_due_date = COALESCE(next_due_date, next_due::text);
UPDATE bills SET subtotal = COALESCE(subtotal, total), discount = COALESCE(discount, 0), tax = COALESCE(tax, 0);
