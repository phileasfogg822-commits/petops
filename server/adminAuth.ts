import bcrypt from 'bcrypt';
import { randomUUID } from 'crypto';

const SUPER_ADMIN_USERNAME = process.env.SUPER_ADMIN_USERNAME || 'superadmin';
const SUPER_ADMIN_PASSWORD_HASH = process.env.SUPER_ADMIN_PASSWORD_HASH || ''; // Will be set in .env
const SESSION_EXPIRY_MS = 24 * 60 * 60 * 1000; // 24 hours

// In-memory session store (in production, use Redis or database)
const activeSessions = new Map<
  string,
  {
    adminId: string;
    username: string;
    expiresAt: number;
    createdAt: number;
  }
>();

/**
 * Hash a password using bcrypt
 */
export const hashPassword = async (password: string): Promise<string> => {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
};

/**
 * Compare password with hash
 */
export const comparePassword = async (
  password: string,
  hash: string,
): Promise<boolean> => {
  return bcrypt.compare(password, hash);
};

/**
 * Authenticate super admin with username and password
 */
export const authenticateSuperAdmin = async (
  username: string,
  password: string,
): Promise<{ success: boolean; token?: string; error?: string }> => {
  // For now, check against environment variables (hardcoded super admin)
  if (username !== SUPER_ADMIN_USERNAME) {
    return { success: false, error: 'Invalid username or password' };
  }

  // If hash not set, allow with plaintext for initial setup
  if (!SUPER_ADMIN_PASSWORD_HASH) {
    const plainPassword = process.env.SUPER_ADMIN_PASSWORD || '';
    if (password !== plainPassword) {
      return { success: false, error: 'Invalid username or password' };
    }
  } else {
    const passwordMatch = await comparePassword(
      password,
      SUPER_ADMIN_PASSWORD_HASH,
    );
    if (!passwordMatch) {
      return { success: false, error: 'Invalid username or password' };
    }
  }

  // Create session token
  const sessionToken = randomUUID();
  const adminId = 'super_admin_001';
  const expiresAt = Date.now() + SESSION_EXPIRY_MS;

  activeSessions.set(sessionToken, {
    adminId,
    username: SUPER_ADMIN_USERNAME,
    expiresAt,
    createdAt: Date.now(),
  });

  return {
    success: true,
    token: sessionToken,
  };
};

/**
 * Verify session token
 */
export const verifySessionToken = (
  token: string,
): {
  valid: boolean;
  adminId?: string;
  username?: string;
  error?: string;
} => {
  const session = activeSessions.get(token);

  if (!session) {
    return { valid: false, error: 'Session not found' };
  }

  if (Date.now() > session.expiresAt) {
    activeSessions.delete(token);
    return { valid: false, error: 'Session expired' };
  }

  return {
    valid: true,
    adminId: session.adminId,
    username: session.username,
  };
};

/**
 * Logout by invalidating session token
 */
export const logoutSession = (token: string): boolean => {
  return activeSessions.delete(token);
};

/**
 * Middleware to protect admin routes
 */
export const adminAuthMiddleware = (req: any, res: any, next: any) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res
      .status(401)
      .json({ error: 'Missing or invalid authorization header' });
  }

  const token = authHeader.substring(7);
  const verification = verifySessionToken(token);

  if (!verification.valid) {
    return res.status(401).json({ error: verification.error });
  }

  req.adminId = verification.adminId;
  req.adminUsername = verification.username;
  next();
};
