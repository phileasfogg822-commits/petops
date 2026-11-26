ALTER TABLE prescriptions
  ADD COLUMN IF NOT EXISTS prescription_date TEXT,
  ADD COLUMN IF NOT EXISTS status TEXT,
  ADD COLUMN IF NOT EXISTS medications JSONB;

ALTER TABLE archived_prescriptions
  ADD COLUMN IF NOT EXISTS prescription_date TEXT,
  ADD COLUMN IF NOT EXISTS status TEXT,
  ADD COLUMN IF NOT EXISTS medications JSONB;

UPDATE prescriptions
SET prescription_date = to_char(created_at, 'YYYY-MM-DD')
WHERE (prescription_date IS NULL OR prescription_date = '')
  AND created_at IS NOT NULL;

UPDATE archived_prescriptions
SET prescription_date = to_char(created_at, 'YYYY-MM-DD')
WHERE (prescription_date IS NULL OR prescription_date = '')
  AND created_at IS NOT NULL;