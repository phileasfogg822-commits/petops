-- Update admin passwords in all databases
-- Password hash is for: password
UPDATE clinics SET password = '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcg7b3XeKeUxWDeS5b.0HUK2DW6' WHERE username LIKE 'admin@clinic-%';
