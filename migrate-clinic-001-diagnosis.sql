ALTER TABLE diagnoses ADD COLUMN IF NOT EXISTS diagnosis TEXT;
ALTER TABLE diagnoses ADD COLUMN IF NOT EXISTS diagnosis_date TEXT;
ALTER TABLE diagnoses ADD COLUMN IF NOT EXISTS diagnosis_time TEXT;
ALTER TABLE diagnoses ADD COLUMN IF NOT EXISTS issue_type TEXT;
ALTER TABLE diagnoses ADD COLUMN IF NOT EXISTS diagnosed_by TEXT;
ALTER TABLE diagnoses ADD COLUMN IF NOT EXISTS visit_type TEXT;
ALTER TABLE diagnoses ADD COLUMN IF NOT EXISTS reason_for_visit TEXT;
ALTER TABLE diagnoses ADD COLUMN IF NOT EXISTS subjective JSONB;
ALTER TABLE diagnoses ADD COLUMN IF NOT EXISTS objective JSONB;
ALTER TABLE diagnoses ADD COLUMN IF NOT EXISTS differentials JSONB;
ALTER TABLE diagnoses ADD COLUMN IF NOT EXISTS diagnostic_certainty TEXT;
ALTER TABLE diagnoses ADD COLUMN IF NOT EXISTS attachments JSONB;

UPDATE diagnoses
SET diagnosis = COALESCE(diagnosis, diagnosis_name);

UPDATE diagnoses
SET diagnosis_date = COALESCE(diagnosis_date, diagnosed_at::date::text),
    diagnosis_time = COALESCE(diagnosis_time, to_char(diagnosed_at, 'HH24:MI'))
WHERE diagnosed_at IS NOT NULL;
