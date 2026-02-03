-- Register all 10 clinics in the tenants table
-- Run this in the main clinic_db database

INSERT INTO tenants (clinic_id, db_name, username) VALUES
  ('clinic-001', 'clinic_db_clinic_001', 'admin@clinic-001'),
  ('clinic-002', 'clinic_db_clinic_002', 'admin@clinic-002'),
  ('clinic-003', 'clinic_db_clinic_003', 'admin@clinic-003'),
  ('clinic-004', 'clinic_db_clinic_004', 'admin@clinic-004'),
  ('clinic-005', 'clinic_db_clinic_005', 'admin@clinic-005'),
  ('clinic-006', 'clinic_db_clinic_006', 'admin@clinic-006'),
  ('clinic-007', 'clinic_db_clinic_007', 'admin@clinic-007'),
  ('clinic-008', 'clinic_db_clinic_008', 'admin@clinic-008'),
  ('clinic-009', 'clinic_db_clinic_009', 'admin@clinic-009'),
  ('clinic-010', 'clinic_db_clinic_010', 'admin@clinic-010')
ON CONFLICT (clinic_id) DO NOTHING;
