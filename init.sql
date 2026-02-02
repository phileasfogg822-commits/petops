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
  vaccine_name TEXT NOT NULL,
  date_given TIMESTAMP,
  next_due TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS dewormings (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  clinic_id VARCHAR NOT NULL,
  patient_id VARCHAR NOT NULL,
  product_name TEXT NOT NULL,
  date_given TIMESTAMP,
  next_due TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS bills (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  clinic_id VARCHAR NOT NULL,
  patient_id VARCHAR NOT NULL,
  total NUMERIC(10,2) NOT NULL,
  paid_amount NUMERIC(10,2) DEFAULT 0,
  balance_amount NUMERIC(10,2),
  payment_status TEXT DEFAULT 'issued',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS prescriptions (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  clinic_id VARCHAR NOT NULL,
  patient_id VARCHAR NOT NULL,
  medicine_name TEXT NOT NULL,
  dosage TEXT,
  frequency TEXT,
  duration TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS appointments (
  id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
  clinic_id VARCHAR NOT NULL,
  patient_id VARCHAR NOT NULL,
  scheduled_at TIMESTAMP,
  status TEXT DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
