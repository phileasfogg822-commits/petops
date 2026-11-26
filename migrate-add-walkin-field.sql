-- Add is_walk_in field to patients and archived_patients tables
-- This field is used to distinguish walk-in customers from registered patients

ALTER TABLE IF EXISTS patients
  ADD COLUMN IF NOT EXISTS is_walk_in BOOLEAN DEFAULT FALSE;

ALTER TABLE IF EXISTS archived_patients
  ADD COLUMN IF NOT EXISTS is_walk_in BOOLEAN DEFAULT FALSE;
