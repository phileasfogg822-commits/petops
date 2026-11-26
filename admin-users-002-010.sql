-- Create admin users for all 10 clinics
-- clinic-001 will have full data imported separately
-- clinic-002 to clinic-010 just need admin users

-- Admin user for clinic-001 (will be included in full data import)
-- This is just for reference

-- Admin users for clinic-002 through clinic-010
INSERT INTO clinics (id, name, username, password, is_active, created_at) VALUES
  ('clinic-002', 'Clinic 002', 'admin@clinic-002', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', true, NOW()),
  ('clinic-003', 'Clinic 003', 'admin@clinic-003', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', true, NOW()),
  ('clinic-004', 'Clinic 004', 'admin@clinic-004', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', true, NOW()),
  ('clinic-005', 'Clinic 005', 'admin@clinic-005', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', true, NOW()),
  ('clinic-006', 'Clinic 006', 'admin@clinic-006', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', true, NOW()),
  ('clinic-007', 'Clinic 007', 'admin@clinic-007', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', true, NOW()),
  ('clinic-008', 'Clinic 008', 'admin@clinic-008', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', true, NOW()),
  ('clinic-009', 'Clinic 009', 'admin@clinic-009', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', true, NOW()),
  ('clinic-010', 'Clinic 010', 'admin@clinic-010', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', true, NOW())
ON CONFLICT (id) DO NOTHING;
