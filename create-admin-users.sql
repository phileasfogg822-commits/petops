-- Create admin users in each clinic database
-- Run this in EACH tenant database (clinic_db_clinic_001 through clinic_db_clinic_010)

-- Clinic 001
INSERT INTO clinics (id, name, username, password, is_active)
VALUES ('clinic-001', 'Clinic 001', 'admin@clinic-001', '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcg7b3XeKeUxWDeS5b.0HUK2DW6', true)
ON CONFLICT (id) DO NOTHING;

-- Clinic 002
INSERT INTO clinics (id, name, username, password, is_active)
VALUES ('clinic-002', 'Clinic 002', 'admin@clinic-002', '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcg7b3XeKeUxWDeS5b.0HUK2DW6', true)
ON CONFLICT (id) DO NOTHING;

-- Clinic 003
INSERT INTO clinics (id, name, username, password, is_active)
VALUES ('clinic-003', 'Clinic 003', 'admin@clinic-003', '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcg7b3XeKeUxWDeS5b.0HUK2DW6', true)
ON CONFLICT (id) DO NOTHING;

-- Clinic 004
INSERT INTO clinics (id, name, username, password, is_active)
VALUES ('clinic-004', 'Clinic 004', 'admin@clinic-004', '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcg7b3XeKeUxWDeS5b.0HUK2DW6', true)
ON CONFLICT (id) DO NOTHING;

-- Clinic 005
INSERT INTO clinics (id, name, username, password, is_active)
VALUES ('clinic-005', 'Clinic 005', 'admin@clinic-005', '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcg7b3XeKeUxWDeS5b.0HUK2DW6', true)
ON CONFLICT (id) DO NOTHING;

-- Clinic 006
INSERT INTO clinics (id, name, username, password, is_active)
VALUES ('clinic-006', 'Clinic 006', 'admin@clinic-006', '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcg7b3XeKeUxWDeS5b.0HUK2DW6', true)
ON CONFLICT (id) DO NOTHING;

-- Clinic 007
INSERT INTO clinics (id, name, username, password, is_active)
VALUES ('clinic-007', 'Clinic 007', 'admin@clinic-007', '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcg7b3XeKeUxWDeS5b.0HUK2DW6', true)
ON CONFLICT (id) DO NOTHING;

-- Clinic 008
INSERT INTO clinics (id, name, username, password, is_active)
VALUES ('clinic-008', 'Clinic 008', 'admin@clinic-008', '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcg7b3XeKeUxWDeS5b.0HUK2DW6', true)
ON CONFLICT (id) DO NOTHING;

-- Clinic 009
INSERT INTO clinics (id, name, username, password, is_active)
VALUES ('clinic-009', 'Clinic 009', 'admin@clinic-009', '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcg7b3XeKeUxWDeS5b.0HUK2DW6', true)
ON CONFLICT (id) DO NOTHING;

-- Clinic 010
INSERT INTO clinics (id, name, username, password, is_active)
VALUES ('clinic-010', 'Clinic 010', 'admin@clinic-010', '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcg7b3XeKeUxWDeS5b.0HUK2DW6', true)
ON CONFLICT (id) DO NOTHING;
