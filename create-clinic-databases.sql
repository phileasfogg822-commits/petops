-- Provision all 10 clinics with isolated databases
-- Run this script inside the Docker PostgreSQL container

-- Step 1: Create all 10 clinic databases
CREATE DATABASE clinic_db_clinic_001 OWNER clinic_user;
CREATE DATABASE clinic_db_clinic_002 OWNER clinic_user;
CREATE DATABASE clinic_db_clinic_003 OWNER clinic_user;
CREATE DATABASE clinic_db_clinic_004 OWNER clinic_user;
CREATE DATABASE clinic_db_clinic_005 OWNER clinic_user;
CREATE DATABASE clinic_db_clinic_006 OWNER clinic_user;
CREATE DATABASE clinic_db_clinic_007 OWNER clinic_user;
CREATE DATABASE clinic_db_clinic_008 OWNER clinic_user;
CREATE DATABASE clinic_db_clinic_009 OWNER clinic_user;
CREATE DATABASE clinic_db_clinic_010 OWNER clinic_user;
