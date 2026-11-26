ALTER TABLE vaccinations
  ADD COLUMN IF NOT EXISTS custom_interval TEXT,
  ADD COLUMN IF NOT EXISTS total NUMERIC(10,2),
  ADD COLUMN IF NOT EXISTS quantity INTEGER,
  ADD COLUMN IF NOT EXISTS bill_ref TEXT,
  ADD COLUMN IF NOT EXISTS status TEXT;

ALTER TABLE archived_vaccinations
  ADD COLUMN IF NOT EXISTS custom_interval TEXT,
  ADD COLUMN IF NOT EXISTS total NUMERIC(10,2),
  ADD COLUMN IF NOT EXISTS quantity INTEGER,
  ADD COLUMN IF NOT EXISTS bill_ref TEXT,
  ADD COLUMN IF NOT EXISTS status TEXT;

UPDATE vaccinations
SET status = CASE
  WHEN admin_date IS NOT NULL AND admin_date <> '' THEN 'given'
  ELSE status
END
WHERE status IS NULL;

UPDATE archived_vaccinations
SET status = CASE
  WHEN admin_date IS NOT NULL AND admin_date <> '' THEN 'given'
  ELSE status
END
WHERE status IS NULL;
