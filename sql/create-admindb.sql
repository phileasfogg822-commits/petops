-- ========================================
-- Admin Database Schema Creation
-- ========================================
-- Purpose: Create isolated admin database for super admin functionality
-- Database: admindb (completely separate from clinic databases)
-- Safety: Does NOT touch any clinic data or tables
-- ========================================

-- Connect to admindb database
\c admindb

-- ========================================
-- Table: activity_logs
-- ========================================
-- Purpose: Track all admin and clinic activities
-- Used for: Audit trail, compliance, troubleshooting
-- ========================================

CREATE TABLE IF NOT EXISTS activity_logs (
  id SERIAL PRIMARY KEY,
  clinic_id VARCHAR(50) NOT NULL,
  action VARCHAR(50) NOT NULL,
  performed_by VARCHAR(100) NOT NULL,
  entity_type VARCHAR(50),
  entity_id VARCHAR(100),
  description TEXT,
  metadata JSONB,
  ip_address VARCHAR(45),
  user_agent TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for performance
CREATE INDEX idx_activity_logs_clinic_id ON activity_logs(clinic_id);
CREATE INDEX idx_activity_logs_created_at ON activity_logs(created_at);
CREATE INDEX idx_activity_logs_action ON activity_logs(action);
CREATE INDEX idx_activity_logs_entity ON activity_logs(entity_type, entity_id);
CREATE INDEX idx_activity_logs_performed_by ON activity_logs(performed_by);

-- Add comment
COMMENT ON TABLE activity_logs IS 'Admin activity tracking and audit log';

-- ========================================
-- Table: admin_sessions
-- ========================================
-- Purpose: Manage super admin login sessions
-- Used for: Authentication, session management
-- ========================================

CREATE TABLE IF NOT EXISTS admin_sessions (
  id SERIAL PRIMARY KEY,
  username VARCHAR(100) NOT NULL,
  token VARCHAR(255) NOT NULL UNIQUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  expires_at TIMESTAMP NOT NULL,
  last_activity TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for performance
CREATE INDEX idx_admin_sessions_token ON admin_sessions(token);
CREATE INDEX idx_admin_sessions_expires ON admin_sessions(expires_at);
CREATE INDEX idx_admin_sessions_username ON admin_sessions(username);

-- Add comment
COMMENT ON TABLE admin_sessions IS 'Super admin authentication sessions';

-- ========================================
-- Grant Permissions
-- ========================================
-- Replace 'your_db_user' with your actual PostgreSQL username
-- Example: GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO petops_user;

GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO your_db_user;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO your_db_user;
GRANT ALL PRIVILEGES ON SCHEMA public TO your_db_user;

-- ========================================
-- Verification Queries
-- ========================================
-- Run these to verify tables were created correctly

-- List all tables
\dt

-- Verify activity_logs structure
\d activity_logs

-- Verify admin_sessions structure
\d admin_sessions

-- Check indexes
\di

-- ========================================
-- Sample Activity Log Entry (for testing)
-- ========================================
-- Optional: Insert a test activity log

INSERT INTO activity_logs (
  clinic_id,
  action,
  performed_by,
  entity_type,
  entity_id,
  description,
  ip_address,
  user_agent
) VALUES (
  'system',
  'database_init',
  'system',
  'database',
  'admindb',
  'Admin database initialized successfully',
  '127.0.0.1',
  'PostgreSQL Setup Script'
);

-- ========================================
-- Success Message
-- ========================================

SELECT 'Admin database schema created successfully!' AS status;
SELECT COUNT(*) AS activity_log_count FROM activity_logs;
SELECT COUNT(*) AS session_count FROM admin_sessions;

-- ========================================
-- IMPORTANT NOTES
-- ========================================
-- 1. This script creates ONLY admin-related tables
-- 2. It does NOT modify any clinic databases
-- 3. It does NOT touch the PetOps main database
-- 4. All admin data is isolated in the 'admindb' database
-- 5. Remember to replace 'your_db_user' with your actual database user
-- ========================================
