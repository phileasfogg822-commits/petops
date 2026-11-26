-- VPS Tenants Table Setup
-- This creates the tenants table in the main PetOps database
-- and populates it with all 10 clinic mappings

-- Create the tenants table
CREATE TABLE IF NOT EXISTS tenants (
  clinic_id VARCHAR PRIMARY KEY,
  db_name VARCHAR NOT NULL UNIQUE,
  username VARCHAR UNIQUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_tenants_db_name ON tenants(db_name);
CREATE INDEX IF NOT EXISTS idx_tenants_username ON tenants(username);

-- Insert all 10 clinic mappings
INSERT INTO tenants (clinic_id, db_name, username, created_at, updated_at) VALUES
  ('clinic-001', 'clinic_db_clinic_001', 'admin@clinic-001', '2026-02-03 13:20:55.69239', '2026-02-03 13:20:55.69239'),
  ('clinic-002', 'clinic_db_clinic_002', 'admin@clinic-002', '2026-02-03 13:20:56.101259', '2026-02-03 13:20:56.101259'),
  ('clinic-003', 'clinic_db_clinic_003', 'admin@clinic-003', '2026-02-03 13:20:56.610246', '2026-02-03 13:20:56.610246'),
  ('clinic-004', 'clinic_db_clinic_004', 'admin@clinic-004', '2026-02-03 13:20:56.938531', '2026-02-03 13:20:56.938531'),
  ('clinic-005', 'clinic_db_clinic_005', 'admin@clinic-005', '2026-02-03 13:20:57.253971', '2026-02-03 13:20:57.253971'),
  ('clinic-006', 'clinic_db_clinic_006', 'admin@clinic-006', '2026-02-03 13:20:57.572617', '2026-02-03 13:20:57.572617'),
  ('clinic-007', 'clinic_db_clinic_007', 'admin@clinic-007', '2026-02-03 13:20:57.871929', '2026-02-03 13:20:57.871929'),
  ('clinic-008', 'clinic_db_clinic_008', 'admin@clinic-008', '2026-02-03 13:20:58.185431', '2026-02-03 13:20:58.185431'),
  ('clinic-009', 'clinic_db_clinic_009', 'admin@clinic-009', '2026-02-03 13:20:58.569868', '2026-02-03 13:20:58.569868'),
  ('clinic-010', 'clinic_db_clinic_010', 'admin@clinic-010', '2026-02-03 13:20:58.973122', '2026-02-03 13:20:58.973122')
ON CONFLICT (clinic_id) DO NOTHING;
