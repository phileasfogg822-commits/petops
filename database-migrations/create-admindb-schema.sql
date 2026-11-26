-- ================================================================================
-- ADMIN DATABASE SCHEMA - Super Admin Data Structure
-- ================================================================================
-- This creates tables in the 'admindb' database for centralized admin management
-- and patient registry across all clinics
-- ================================================================================

-- Connect to admindb (run this file against admindb database)
-- Usage: docker exec clinic-companion-postgres psql -U AdminPetOps -d admindb -f /path/to/this/file.sql

-- ================================================================================
-- 1. SUPER ADMIN USERS TABLE
-- ================================================================================
CREATE TABLE IF NOT EXISTS admin_users (
    id VARCHAR(50) PRIMARY KEY,
    username VARCHAR(100) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    email VARCHAR(255),
    full_name VARCHAR(255),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login_at TIMESTAMP
);

-- ================================================================================
-- 2. ADMIN SESSIONS TABLE (replaces in-memory sessions)
-- ================================================================================
CREATE TABLE IF NOT EXISTS admin_sessions (
    token VARCHAR(255) PRIMARY KEY,
    admin_id VARCHAR(50) NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP NOT NULL,
    last_activity_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    ip_address VARCHAR(50),
    user_agent TEXT
);

CREATE INDEX IF NOT EXISTS idx_admin_sessions_admin_id ON admin_sessions(admin_id);
CREATE INDEX IF NOT EXISTS idx_admin_sessions_expires_at ON admin_sessions(expires_at);

-- ================================================================================
-- 3. CLINIC ACTIVITY LOG (login/logout tracking per clinic)
-- ================================================================================
CREATE TABLE IF NOT EXISTS clinic_activity_log (
    id SERIAL PRIMARY KEY,
    clinic_id VARCHAR(50) NOT NULL,
    clinic_name VARCHAR(255),
    activity_type VARCHAR(50) NOT NULL, -- 'login', 'logout', 'data_sync'
    username VARCHAR(255),
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    ip_address VARCHAR(50),
    metadata JSONB -- Additional info
);

CREATE INDEX IF NOT EXISTS idx_clinic_activity_clinic_id ON clinic_activity_log(clinic_id);
CREATE INDEX IF NOT EXISTS idx_clinic_activity_type ON clinic_activity_log(activity_type);
CREATE INDEX IF NOT EXISTS idx_clinic_activity_timestamp ON clinic_activity_log(timestamp);

-- ================================================================================
-- 4. CLINIC SUMMARY TABLE (aggregated clinic metrics)
-- ================================================================================
CREATE TABLE IF NOT EXISTS clinic_summary (
    clinic_id VARCHAR(50) PRIMARY KEY,
    clinic_name VARCHAR(255) NOT NULL,
    total_patients INTEGER DEFAULT 0,
    total_bills INTEGER DEFAULT 0,
    total_revenue DECIMAL(12,2) DEFAULT 0.00,
    total_appointments INTEGER DEFAULT 0,
    active_staff INTEGER DEFAULT 0,
    last_activity_at TIMESTAMP,
    last_synced_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ================================================================================
-- 5. CENTRALIZED PATIENT REGISTRY (replicated from all clinics)
-- ================================================================================
CREATE TABLE IF NOT EXISTS patient_registry (
    id SERIAL PRIMARY KEY,
    clinic_id VARCHAR(50) NOT NULL,
    clinic_name VARCHAR(255),
    patient_id INTEGER NOT NULL, -- Original patient ID from clinic database
    
    -- Pet Information
    pet_name VARCHAR(255) NOT NULL,
    pet_species VARCHAR(100),
    pet_breed VARCHAR(255),
    pet_gender VARCHAR(20),
    pet_age_years INTEGER,
    pet_age_months INTEGER,
    pet_date_of_birth DATE,
    
    -- Owner Information
    owner_name VARCHAR(255),
    owner_phone VARCHAR(50),
    owner_email VARCHAR(255),
    owner_address TEXT,
    owner_city VARCHAR(100),
    owner_state VARCHAR(100),
    owner_zip VARCHAR(20),
    owner_location TEXT, -- Full address for filtering
    
    -- Metadata
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_synced_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Unique constraint: one patient per clinic
    UNIQUE(clinic_id, patient_id)
);

-- Indexes for patient registry filtering
CREATE INDEX IF NOT EXISTS idx_patient_registry_clinic_id ON patient_registry(clinic_id);
CREATE INDEX IF NOT EXISTS idx_patient_registry_species ON patient_registry(pet_species);
CREATE INDEX IF NOT EXISTS idx_patient_registry_breed ON patient_registry(pet_breed);
CREATE INDEX IF NOT EXISTS idx_patient_registry_gender ON patient_registry(pet_gender);
CREATE INDEX IF NOT EXISTS idx_patient_registry_owner_name ON patient_registry(owner_name);
CREATE INDEX IF NOT EXISTS idx_patient_registry_owner_city ON patient_registry(owner_city);
CREATE INDEX IF NOT EXISTS idx_patient_registry_pet_name ON patient_registry(pet_name);

-- ================================================================================
-- 6. BILLING SUMMARY TABLE (aggregated billing data per clinic)
-- ================================================================================
CREATE TABLE IF NOT EXISTS billing_summary (
    id SERIAL PRIMARY KEY,
    clinic_id VARCHAR(50) NOT NULL,
    clinic_name VARCHAR(255),
    
    -- Daily metrics
    summary_date DATE NOT NULL,
    total_bills_generated INTEGER DEFAULT 0,
    total_amount DECIMAL(12,2) DEFAULT 0.00,
    total_paid DECIMAL(12,2) DEFAULT 0.00,
    total_pending DECIMAL(12,2) DEFAULT 0.00,
    
    -- Metadata
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    UNIQUE(clinic_id, summary_date)
);

CREATE INDEX IF NOT EXISTS idx_billing_summary_clinic_id ON billing_summary(clinic_id);
CREATE INDEX IF NOT EXISTS idx_billing_summary_date ON billing_summary(summary_date);

-- ================================================================================
-- 7. DATA SYNC LOG (track synchronization between clinic DBs and admindb)
-- ================================================================================
CREATE TABLE IF NOT EXISTS data_sync_log (
    id SERIAL PRIMARY KEY,
    clinic_id VARCHAR(50) NOT NULL,
    sync_type VARCHAR(50) NOT NULL, -- 'patients', 'billing', 'summary'
    records_synced INTEGER DEFAULT 0,
    sync_status VARCHAR(20) DEFAULT 'success', -- 'success', 'failed', 'partial'
    error_message TEXT,
    started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP,
    duration_ms INTEGER
);

CREATE INDEX IF NOT EXISTS idx_data_sync_clinic_id ON data_sync_log(clinic_id);
CREATE INDEX IF NOT EXISTS idx_data_sync_type ON data_sync_log(sync_type);
CREATE INDEX IF NOT EXISTS idx_data_sync_started_at ON data_sync_log(started_at);

-- ================================================================================
-- 8. INSERT DEFAULT SUPER ADMIN USER
-- ================================================================================
-- Password: YourSecurePassword123! (hashed with bcrypt)
INSERT INTO admin_users (id, username, password_hash, full_name, email, is_active)
VALUES (
    'super_admin_001',
    'superadmin',
    '$2b$10$DdfuAHofT0YW1GhRaLFP9eTwvoqNmMPLIJH.TnVHeLShN/1964DQW',
    'Super Administrator',
    'admin@petops.com',
    true
)
ON CONFLICT (id) DO NOTHING;

-- ================================================================================
-- UTILITY VIEWS FOR QUICK QUERIES
-- ================================================================================

-- View: Clinic overview with latest metrics
CREATE OR REPLACE VIEW clinic_overview AS
SELECT 
    cs.clinic_id,
    cs.clinic_name,
    cs.total_patients,
    cs.total_bills,
    cs.total_revenue,
    cs.last_activity_at,
    cs.last_synced_at,
    COUNT(DISTINCT pr.id) as registered_patients,
    COALESCE(SUM(bs.total_bills_generated), 0) as bills_last_30_days,
    COALESCE(SUM(bs.total_amount), 0) as revenue_last_30_days
FROM clinic_summary cs
LEFT JOIN patient_registry pr ON cs.clinic_id = pr.clinic_id AND pr.is_active = true
LEFT JOIN billing_summary bs ON cs.clinic_id = bs.clinic_id 
    AND bs.summary_date >= CURRENT_DATE - INTERVAL '30 days'
GROUP BY cs.clinic_id, cs.clinic_name, cs.total_patients, cs.total_bills, 
         cs.total_revenue, cs.last_activity_at, cs.last_synced_at;

-- View: Recent clinic activity
CREATE OR REPLACE VIEW recent_clinic_activity AS
SELECT 
    clinic_id,
    clinic_name,
    activity_type,
    username,
    timestamp,
    ip_address
FROM clinic_activity_log
ORDER BY timestamp DESC
LIMIT 100;

-- ================================================================================
-- CLEANUP FUNCTION: Remove expired sessions
-- ================================================================================
CREATE OR REPLACE FUNCTION cleanup_expired_sessions()
RETURNS void AS $$
BEGIN
    DELETE FROM admin_sessions WHERE expires_at < CURRENT_TIMESTAMP;
END;
$$ LANGUAGE plpgsql;

-- ================================================================================
-- COMPLETED: Admin Database Schema Created
-- ================================================================================
-- Tables created:
-- - admin_users (superadmin accounts)
-- - admin_sessions (session management)
-- - clinic_activity_log (login/logout tracking)
-- - clinic_summary (aggregated metrics)
-- - patient_registry (centralized patient data)
-- - billing_summary (billing metrics)
-- - data_sync_log (synchronization tracking)
-- ================================================================================
