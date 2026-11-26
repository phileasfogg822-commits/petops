ALTER TABLE procedures
  ADD COLUMN IF NOT EXISTS performed_by TEXT,
  ADD COLUMN IF NOT EXISTS category TEXT,
  ADD COLUMN IF NOT EXISTS description TEXT,
  ADD COLUMN IF NOT EXISTS follow_up_notes TEXT,
  ADD COLUMN IF NOT EXISTS clinical_notes TEXT,
  ADD COLUMN IF NOT EXISTS procedure_items JSONB,
  ADD COLUMN IF NOT EXISTS used_inventory_ids JSONB,
  ADD COLUMN IF NOT EXISTS duration_minutes INTEGER,
  ADD COLUMN IF NOT EXISTS outcome TEXT;

ALTER TABLE archived_procedures
  ADD COLUMN IF NOT EXISTS performed_by TEXT,
  ADD COLUMN IF NOT EXISTS category TEXT,
  ADD COLUMN IF NOT EXISTS description TEXT,
  ADD COLUMN IF NOT EXISTS follow_up_notes TEXT,
  ADD COLUMN IF NOT EXISTS clinical_notes TEXT,
  ADD COLUMN IF NOT EXISTS procedure_items JSONB,
  ADD COLUMN IF NOT EXISTS used_inventory_ids JSONB,
  ADD COLUMN IF NOT EXISTS duration_minutes INTEGER,
  ADD COLUMN IF NOT EXISTS outcome TEXT;

UPDATE procedures
SET description = notes
WHERE (description IS NULL OR description = '')
  AND notes IS NOT NULL;

UPDATE archived_procedures
SET description = notes
WHERE (description IS NULL OR description = '')
  AND notes IS NOT NULL;
