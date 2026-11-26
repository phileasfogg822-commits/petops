-- ========================================
-- Create Super Admin User
-- ========================================
-- Purpose: Create super administrator account in PetOps database
-- Database: PetOps (main database, NOT admindb)
-- Safety: Only adds one admin user, does NOT touch clinic data
-- ========================================

-- Connect to PetOps main database
\c PetOps

-- ========================================
-- STEP 1: Generate Password Hash
-- ========================================
-- You need to generate a bcrypt hash for your password
-- 
-- Option A: Using Node.js (on VPS or local machine)
-- Run this command:
--   node -e "const bcrypt = require('bcrypt'); bcrypt.hash('YourSecurePassword123!', 10, (err, hash) => console.log(hash));"
--
-- Option B: Using online bcrypt generator
--   Visit: https://bcrypt-generator.com/
--   Enter your password
--   Use rounds: 10
--   Copy the generated hash
--
-- Replace the password hash below with your generated hash
-- ========================================

-- ========================================
-- STEP 2: Insert Super Admin User
-- ========================================
-- This creates the super admin account
-- Default credentials (CHANGE THESE IN PRODUCTION):
--   Username: superadmin
--   Password: YourSecurePassword123!
--
-- IMPORTANT: Replace the password hash below!
-- ========================================

INSERT INTO clinics (
  id,
  name,
  username,
  password,
  "isActive",
  "createdAt",
  "lastLoginAt"
) VALUES (
  'super-admin',
  'Super Administrator',
  'superadmin',
  '$2b$10$V87.8p1P7XRFLGzUJo68HO7YmXWxtySlXhzmPtKoZegJDBs0p69lq',  -- REPLACE THIS HASH!
  true,
  CURRENT_TIMESTAMP,
  NULL
)
ON CONFLICT (id) DO UPDATE SET
  password = EXCLUDED.password,
  "isActive" = true,
  name = 'Super Administrator';

-- ========================================
-- STEP 3: Verify Super Admin Created
-- ========================================

SELECT 
  id,
  name,
  username,
  "isActive",
  "createdAt"
FROM clinics
WHERE id = 'super-admin';

-- ========================================
-- Expected Output:
-- ========================================
--  id          | name                  | username    | isActive | createdAt
-- -------------|----------------------|-------------|----------|-------------------
--  super-admin | Super Administrator  | superadmin  | t        | 2026-03-07 ...
-- ========================================

-- ========================================
-- STEP 4: Create Activity Log Entry
-- ========================================
-- Log the super admin creation in admindb

\c admindb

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
  'create',
  'system',
  'admin_user',
  'super-admin',
  'Super admin user created',
  '127.0.0.1',
  'PostgreSQL Setup Script'
);

-- ========================================
-- Success Message
-- ========================================

SELECT 'Super admin user created successfully!' AS status;

-- ========================================
-- SECURITY REMINDERS
-- ========================================
-- 1. CHANGE the default password immediately after first login
-- 2. Use a strong password (min 12 characters, mixed case, numbers, symbols)
-- 3. Store credentials securely (password manager recommended)
-- 4. Do NOT commit passwords to version control
-- 5. Consider enabling 2FA in future enhancements
-- ========================================

-- ========================================
-- How to Generate a New Password Hash
-- ========================================
-- If you need to reset the password later, run:
--
-- On VPS with Node.js installed:
--   node -e "const bcrypt = require('bcrypt'); bcrypt.hash('NEW_PASSWORD_HERE', 10, (err, hash) => console.log(hash));"
--
-- Then update with:
--   UPDATE clinics 
--   SET password = 'NEW_HASH_HERE' 
--   WHERE id = 'super-admin';
-- ========================================
