-- VPS Multi-Database Setup Script
-- This creates 10 separate clinic databases on the VPS
-- Run this as postgres superuser in the PostgreSQL container

-- Step 1: Create all 10 clinic databases
CREATE DATABASE clinic_db_clinic_001 OWNER "AdminPetOps";
CREATE DATABASE clinic_db_clinic_002 OWNER "AdminPetOps";
CREATE DATABASE clinic_db_clinic_003 OWNER "AdminPetOps";
CREATE DATABASE clinic_db_clinic_004 OWNER "AdminPetOps";
CREATE DATABASE clinic_db_clinic_005 OWNER "AdminPetOps";
CREATE DATABASE clinic_db_clinic_006 OWNER "AdminPetOps";
CREATE DATABASE clinic_db_clinic_007 OWNER "AdminPetOps";
CREATE DATABASE clinic_db_clinic_008 OWNER "AdminPetOps";
CREATE DATABASE clinic_db_clinic_009 OWNER "AdminPetOps";
CREATE DATABASE clinic_db_clinic_010 OWNER "AdminPetOps";

-- Step 2: Grant all privileges to AdminPetOps on all databases
GRANT ALL PRIVILEGES ON DATABASE clinic_db_clinic_001 TO "AdminPetOps";
GRANT ALL PRIVILEGES ON DATABASE clinic_db_clinic_002 TO "AdminPetOps";
GRANT ALL PRIVILEGES ON DATABASE clinic_db_clinic_003 TO "AdminPetOps";
GRANT ALL PRIVILEGES ON DATABASE clinic_db_clinic_004 TO "AdminPetOps";
GRANT ALL PRIVILEGES ON DATABASE clinic_db_clinic_005 TO "AdminPetOps";
GRANT ALL PRIVILEGES ON DATABASE clinic_db_clinic_006 TO "AdminPetOps";
GRANT ALL PRIVILEGES ON DATABASE clinic_db_clinic_007 TO "AdminPetOps";
GRANT ALL PRIVILEGES ON DATABASE clinic_db_clinic_008 TO "AdminPetOps";
GRANT ALL PRIVILEGES ON DATABASE clinic_db_clinic_009 TO "AdminPetOps";
GRANT ALL PRIVILEGES ON DATABASE clinic_db_clinic_010 TO "AdminPetOps";
