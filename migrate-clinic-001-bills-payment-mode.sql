-- Adds payment mode to bills in clinic_db_clinic_001
ALTER TABLE bills
ADD COLUMN IF NOT EXISTS payment_mode TEXT;
