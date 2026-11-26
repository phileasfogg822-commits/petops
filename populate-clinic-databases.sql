-- Populate all clinic databases with the clinics table and admin users
-- Password hash: $2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy = "test123"
-- Password hash: $2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcg7b3XeKeUxWDeS5b.0HUK2DW6 = "password123" (alternative)

-- First, let's create each clinic database if it doesn't exist
SELECT 'Creating clinic databases...' as status;

CREATE DATABASE clinic_db_clinic_001;
CREATE DATABASE clinic_db_clinic_002;
CREATE DATABASE clinic_db_clinic_003;
CREATE DATABASE clinic_db_clinic_004;
CREATE DATABASE clinic_db_clinic_005;
CREATE DATABASE clinic_db_clinic_006;
CREATE DATABASE clinic_db_clinic_007;
CREATE DATABASE clinic_db_clinic_008;
CREATE DATABASE clinic_db_clinic_009;
CREATE DATABASE clinic_db_clinic_010;
