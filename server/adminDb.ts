/**
 * Admin Database Service
 * Handles database operations for the admindb database
 */

import pg from 'pg';
import bcrypt from 'bcrypt';

const { Pool } = pg;

function resolveAdminDbUrl(): string {
  if (process.env.ADMIN_DATABASE_URL) {
    return process.env.ADMIN_DATABASE_URL;
  }

  // Derive admindb URL from DATABASE_URL to keep host/user/password consistent
  // across local and Docker deployments.
  if (process.env.DATABASE_URL) {
    return process.env.DATABASE_URL.replace(/\/[^/]*$/, '/admindb');
  }

  return 'postgresql://AdminPetOps:%29%28%2A%2A%28098890%29@localhost:5432/admindb';
}

// Admin database connection pool
const adminPool = new Pool({
  connectionString: resolveAdminDbUrl(),
});

export const adminDb = adminPool;

/**
 * Admin User Authentication
 */
export async function authenticateAdminUser(
  username: string,
  password: string
): Promise<{
  success: boolean;
  user?: { id: string; username: string; email: string | null };
  token?: string;
  error?: string;
}> {
  try {
    // Get user from database
    const userResult = await adminDb.query(
      'SELECT id, username, password_hash, email, is_active FROM admin_users WHERE username = $1',
      [username]
    );

    if (userResult.rows.length === 0) {
      return { success: false, error: 'Invalid username or password' };
    }

    const user = userResult.rows[0];

    if (!user.is_active) {
      return { success: false, error: 'Account is disabled' };
    }

    // Verify password
    const passwordMatch = await bcrypt.compare(password, user.password_hash);
    if (!passwordMatch) {
      return { success: false, error: 'Invalid username or password' };
    }

    // Create session token
    const token = generateSessionToken();
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

    await adminDb.query(
      `INSERT INTO admin_sessions (token, admin_id, expires_at) 
       VALUES ($1, $2, $3)`,
      [token, user.id, expiresAt]
    );

    // Update last login
    await adminDb.query(
      'UPDATE admin_users SET last_login_at = CURRENT_TIMESTAMP WHERE id = $1',
      [user.id]
    );

    return {
      success: true,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
      },
      token,
    };
  } catch (error) {
    console.error('[Admin Auth] Error:', error);
    return { success: false, error: 'Authentication failed' };
  }
}

/**
 * Validate admin session token
 */
export async function validateAdminSession(token: string): Promise<{
  valid: boolean;
  user?: { id: string; username: string };
}> {
  try {
    // Cleanup expired sessions first
    await adminDb.query('DELETE FROM admin_sessions WHERE expires_at < CURRENT_TIMESTAMP');

    const result = await adminDb.query(
      `SELECT s.admin_id, u.username 
       FROM admin_sessions s
       JOIN admin_users u ON s.admin_id = u.id
       WHERE s.token = $1 AND s.expires_at > CURRENT_TIMESTAMP AND u.is_active = true`,
      [token]
    );

    if (result.rows.length === 0) {
      return { valid: false };
    }

    // Update last activity
    await adminDb.query(
      'UPDATE admin_sessions SET last_activity_at = CURRENT_TIMESTAMP WHERE token = $1',
      [token]
    );

    return {
      valid: true,
      user: {
        id: result.rows[0].admin_id,
        username: result.rows[0].username,
      },
    };
  } catch (error) {
    console.error('[Admin Session] Validation error:', error);
    return { valid: false };
  }
}

/**
 * Log clinic activity (login/logout)
 */
export async function logClinicActivity(
  clinicId: string,
  clinicName: string,
  activityType: 'login' | 'logout' | 'data_sync',
  username?: string,
  ipAddress?: string
): Promise<void> {
  try {
    await adminDb.query(
      `INSERT INTO clinic_activity_log (clinic_id, clinic_name, activity_type, username, ip_address)
       VALUES ($1, $2, $3, $4, $5)`,
      [clinicId, clinicName, activityType, username, ipAddress]
    );
  } catch (error) {
    console.error('[Clinic Activity Log] Error:', error);
  }
}

/**
 * Get clinic activity summary
 */
export async function getClinicActivitySummary(
  clinicId?: string,
  limit: number = 100
): Promise<any[]> {
  try {
    let query = `
      SELECT clinic_id, clinic_name, activity_type, username, timestamp, ip_address
      FROM clinic_activity_log
    `;
    const params: any[] = [];

    if (clinicId) {
      query += ' WHERE clinic_id = $1';
      params.push(clinicId);
    }

    query += ' ORDER BY timestamp DESC LIMIT $' + (params.length + 1);
    params.push(limit);

    const result = await adminDb.query(query, params);
    return result.rows;
  } catch (error) {
    console.error('[Clinic Activity Summary] Error:', error);
    return [];
  }
}

/**
 * Generate random session token
 */
function generateSessionToken(): string {
  const crypto = require('crypto');
  return crypto.randomBytes(32).toString('hex');
}

/**
 * Logout admin session
 */
export async function logoutAdminSession(token: string): Promise<void> {
  try {
    await adminDb.query('DELETE FROM admin_sessions WHERE token = $1', [token]);
  } catch (error) {
    console.error('[Admin Logout] Error:', error);
  }
}

export default adminDb;
