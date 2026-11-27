/**
 * Local-only auth (PetOps Desktop, Phase A + Phase B §5 roles).
 *
 * Replaces the online multi-tenant login, which looked clinics up in a
 * central `tenants` table, scanned every tenant database, and returned an
 * unsigned predictable token `session_<id>_<Date.now()>` that the server
 * never validated.
 *
 * Desktop rules:
 * - One local database, one real clinic (created at first-run setup) plus
 *   the built-in demo clinic (clinic-demo, passwordless).
 * - Passwords are bcrypt hashes (bcryptjs — pure JS, no native build).
 * - Sessions are random 32-byte hex tokens stored in `local_sessions`
 *   with a 24 h expiry. Every /api request (except login/demo/setup/
 *   health) must carry one; the session — never the client — decides
 *   which clinic the request belongs to.
 *
 * Phase B (§5): login is per-person, not per-clinic. The `users` table
 * holds one row per login user (role admin | doctor | cashier, enforced
 * by a DB CHECK). The first-run owner is an admin user; a legacy
 * clinic-level login (clinics.username/password, no users row) is
 * migrated eagerly at DB open (server/db.ts) and, as a safety net, on
 * first login here. Sessions bind to user_id + clinic_id + role; the
 * role is re-read from `users` on every validation, so a role change or
 * deactivation takes effect immediately. Demo sessions keep
 * user_id = NULL, role = NULL — demo is a pseudo-role via the isDemo
 * flag, not a users row, and can never manage users.
 */
import { Router, Request, Response, NextFunction } from "express";
import express from "express";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import { eq, and, gt, lt, sql } from "drizzle-orm";
import { db } from "../db";
import { clinics, localSessions, appConfig, users } from "../../shared/schema";

const router = Router();
router.use(express.json());

const SESSION_TTL_MS = 24 * 60 * 60 * 1000;

// Phase B (Phase A gap): expired sessions were never pruned. Prune on
// every new session plus an hourly sweep (below) so the table cannot
// grow unboundedly and stale rows are never mistaken for live ones.
async function pruneExpiredSessions(): Promise<void> {
  await db.delete(localSessions).where(lt(localSessions.expiresAt, new Date().toISOString()));
}

async function createSession(
  clinicId: string,
  isDemo: boolean,
  userId?: string | null,
  role?: string | null,
) {
  await pruneExpiredSessions().catch((error) => console.error("Session prune error:", error));
  const token = crypto.randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);
  // Phase B: timestamps are TEXT ISO strings in SQLite (shared/schema.ts).
  await db.insert(localSessions).values({
    token,
    clinicId,
    isDemo,
    userId: userId ?? null,
    role: role ?? null,
    expiresAt: expiresAt.toISOString(),
  });
  return { token, expiresAt };
}

export interface LocalSession {
  clinicId: string;
  isDemo: boolean;
  /** NULL for demo sessions and legacy clinic-level sessions. */
  userId: string | null;
  /** Current role re-read from `users`; NULL for demo/legacy sessions. */
  role: string | null;
}

export async function validateLocalSession(token: string): Promise<LocalSession | null> {
  const [row] = await db
    .select()
    .from(localSessions)
    .where(and(eq(localSessions.token, token), gt(localSessions.expiresAt, new Date().toISOString())))
    .limit(1);
  if (!row) return null;
  // Phase B (Phase A gap): a deactivated clinic's sessions stayed valid
  // until expiry. Re-check isActive on every validation, so deactivation
  // (and demo removal) revokes immediately.
  const [clinic] = await db
    .select({ isActive: clinics.isActive })
    .from(clinics)
    .where(eq(clinics.id, row.clinicId))
    .limit(1);
  if (!clinic || clinic.isActive === false) return null;
  // Phase B (§5): per-user sessions re-check users.is_active on every
  // validation (admin deactivation / reset invalidates immediately) and
  // re-read the current role, so a role change takes effect at once
  // instead of at next login. A session whose user row is gone (deleted
  // user) is rejected outright.
  if (row.userId) {
    const [user] = await db
      .select({ isActive: users.isActive, role: users.role })
      .from(users)
      .where(eq(users.id, row.userId))
      .limit(1);
    if (!user || user.isActive === false) return null;
    return { clinicId: row.clinicId, isDemo: row.isDemo, userId: row.userId, role: user.role };
  }
  return { clinicId: row.clinicId, isDemo: row.isDemo, userId: null, role: null };
}

// Hourly sweep for sessions that expired without a login in between.
// unref() so the timer never keeps the server process alive on its own.
const sessionPruneTimer = setInterval(() => {
  pruneExpiredSessions().catch((error) => console.error("Session prune error:", error));
}, 60 * 60 * 1000);
sessionPruneTimer.unref();

/** Express middleware: require a valid local session; bind the clinic
 *  (and, for user sessions, the user id + current role). */
export async function requireLocalAuth(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Unauthorized — please sign in" });
  }
  const session = await validateLocalSession(authHeader.substring(7));
  if (!session) {
    return res.status(401).json({ error: "Unauthorized — session expired, please sign in again" });
  }
  (req as any).sessionClinicId = session.clinicId;
  (req as any).sessionIsDemo = session.isDemo;
  (req as any).sessionUserId = session.userId;
  (req as any).sessionRole = session.role;
  next();
}

function publicClinic(clinic: any) {
  const { password: _password, ...rest } = clinic;
  return { ...rest, clinicId: clinic.id };
}

/** The logged-in identity the client stores as its "doctor": a real
 *  users row (never the password hash), with the clinic attached so the
 *  client can resolve its clinic id. */
function publicUser(user: any, clinicName: string) {
  return {
    id: user.id,
    username: user.username,
    name: user.displayName,
    displayName: user.displayName,
    role: user.role,
    staffId: user.staffId ?? null,
    clinicId: user.clinicId,
    clinicName,
    isDemo: false,
    mustChangePassword: user.mustChangePassword === true,
    lastLoginAt: user.lastLoginAt ?? null,
  };
}

/**
 * Migrate one legacy clinic-level login to an admin user, copying the
 * bcrypt hash verbatim (bcryptjs verifies existing hashes — no re-hash
 * needed). Idempotent: a no-op when the clinic already has users.
 * All of the clinic's sessions are deleted so the stale clinic-level
 * tokens stop working and the owner signs in again as the admin user.
 * The same migration runs eagerly at DB open (server/db.ts); this is
 * the safety net for a login that arrives before it ran.
 */
export async function migrateClinicToUser(clinic: any): Promise<any | null> {
  const existing = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.clinicId, clinic.id))
    .limit(1);
  if (existing.length > 0) return null;
  const [user] = await db
    .insert(users)
    .values({
      clinicId: clinic.id,
      username: clinic.username,
      passwordHash: clinic.password,
      role: "admin",
      displayName: clinic.name,
      staffId: null,
      isActive: clinic.isActive !== false,
      mustChangePassword: false,
      createdBy: null,
    })
    .returning();
  await db.delete(localSessions).where(eq(localSessions.clinicId, clinic.id));
  return user;
}

/** Is first-run setup done? True once a real (non-demo) clinic exists. */
export async function isSetupDone(): Promise<boolean> {
  const rows = await db
    .select({ id: clinics.id })
    .from(clinics)
    .where(eq(clinics.isDemo, false))
    .limit(1);
  return rows.length > 0;
}

router.get("/setup/status", async (_req: Request, res: Response) => {
  try {
    res.json({ setupDone: await isSetupDone() });
  } catch (error) {
    console.error("Setup status error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

/**
 * First-run setup. Only works while NO real clinic exists — after that it
 * always returns 403, so it can never be used to create a second owner.
 * Creates the clinic AND its owner admin user (no default credentials
 * ever ship — the owner chooses the password here). The response logs
 * the owner in as that admin user.
 */
router.post("/setup", async (req: Request, res: Response) => {
  try {
    if (await isSetupDone()) {
      return res.status(403).json({ error: "Setup is already complete" });
    }
    const { clinicName, username, password } = req.body || {};
    if (!clinicName || !username || !password) {
      return res.status(400).json({ error: "Clinic name, username and password are required" });
    }
    if (String(password).length < 6) {
      return res.status(400).json({ error: "Password must be at least 6 characters" });
    }
    const [existing] = await db
      .select({ id: clinics.id })
      .from(clinics)
      .where(sql`lower(${clinics.username}) = lower(${username})`)
      .limit(1);
    if (existing) {
      return res.status(400).json({ error: "That username is already taken" });
    }
    const passwordHash = await bcrypt.hash(String(password), 10);
    const [clinic] = await db
      .insert(clinics)
      .values({
        name: String(clinicName),
        username: String(username).trim(),
        password: passwordHash,
        isActive: true,
        isDemo: false,
      })
      .returning();
    await db.insert(appConfig).values({ clinicId: clinic.id, clinicName: String(clinicName) });
    // Phase B (§5): the owner is an admin user from the first run.
    const [owner] = await db
      .insert(users)
      .values({
        clinicId: clinic.id,
        username: String(username).trim(),
        passwordHash,
        role: "admin",
        displayName: String(clinicName),
        staffId: null,
        isActive: true,
        mustChangePassword: false,
        createdBy: null,
      })
      .returning();
    const { token } = await createSession(clinic.id, false, owner.id, "admin");
    res.json({ success: true, doctor: publicUser(owner, clinic.name), token });
  } catch (error) {
    console.error("Setup error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/login", async (req: Request, res: Response) => {
  try {
    const { username, password } = req.body || {};
    if (!username || !password) {
      return res.status(400).json({ error: "Missing credentials" });
    }
    const normalized = String(username).trim();
    // Phase B (§5): look up the person first — one login per user, each
    // with their own password and role. Usernames are unique per clinic
    // (case-insensitive); a single-clinic install has exactly one real
    // clinic, so a global case-insensitive lookup is unambiguous here.
    const [user] = await db
      .select()
      .from(users)
      .where(sql`lower(${users.username}) = lower(${normalized})`)
      .limit(1);
    if (user) {
      const passwordMatch = await bcrypt.compare(String(password), user.passwordHash);
      if (!passwordMatch) {
        return res.status(401).json({ error: "Invalid credentials" });
      }
      if (user.isActive === false) {
        return res.status(403).json({ error: "Account is deactivated" });
      }
      const [clinic] = await db
        .select()
        .from(clinics)
        .where(eq(clinics.id, user.clinicId))
        .limit(1);
      if (!clinic || clinic.isActive === false) {
        return res.status(403).json({ error: "Account is deactivated" });
      }
      await db
        .update(users)
        .set({ lastLoginAt: new Date().toISOString() })
        .where(eq(users.id, user.id));
      const { token } = await createSession(user.clinicId, false, user.id, user.role);
      res.json({ success: true, doctor: publicUser(user, clinic.name), token });
      return;
    }
    // Legacy fallback: a clinic-level login with no users row yet (the
    // eager migration at DB open covers this; this path only fires if a
    // login somehow arrives first). Migrate on the fly, then log in as
    // the new admin user. Wrong user/password still get the identical
    // generic 401 — the fallback never reveals which lookup missed.
    const [clinic] = await db
      .select()
      .from(clinics)
      .where(sql`lower(${clinics.username}) = lower(${normalized})`)
      .limit(1);
    if (!clinic) {
      return res.status(401).json({ error: "Invalid credentials" });
    }
    const passwordMatch = await bcrypt.compare(String(password), clinic.password);
    if (!passwordMatch) {
      return res.status(401).json({ error: "Invalid credentials" });
    }
    if (clinic.isActive === false) {
      return res.status(403).json({ error: "Account is deactivated" });
    }
    const migrated = await migrateClinicToUser(clinic);
    const adminUser = migrated ?? null;
    if (!adminUser) {
      // A users row appeared between the two lookups (concurrent login);
      // ask the client to retry against the users table.
      return res.status(401).json({ error: "Invalid credentials" });
    }
    await db
      .update(users)
      .set({ lastLoginAt: new Date().toISOString() })
      .where(eq(users.id, adminUser.id));
    const { token } = await createSession(clinic.id, false, adminUser.id, "admin");
    res.json({ success: true, doctor: publicUser(adminUser, clinic.name), token });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

/**
 * Passwordless demo login (Umar's decision, 2026-11-26): the "Try the demo"
 * button signs straight into the demo clinic — no password prompt.
 * The session is bound to clinic-demo only; demo sessions are barred from
 * destructive actions by the isDemo checks on those endpoints, and from
 * user management / settings writes / export / import by the role gate.
 */
router.post("/demo", async (_req: Request, res: Response) => {
  try {
    const [clinic] = await db
      .select()
      .from(clinics)
      .where(eq(clinics.isDemo, true))
      .limit(1);
    if (!clinic) {
      return res.status(404).json({ error: "Demo is not available on this install" });
    }
    const { token } = await createSession(clinic.id, true);
    res.json({ success: true, doctor: publicClinic(clinic), token });
  } catch (error) {
    console.error("Demo login error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/logout", async (req: Request, res: Response) => {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader?.startsWith("Bearer ")) {
      await db.delete(localSessions).where(eq(localSessions.token, authHeader.substring(7)));
    }
    res.json({ success: true });
  } catch (error) {
    console.error("Logout error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

/**
 * Change own password (Phase B §5: operates on users.password_hash by
 * session user_id). Demo → 403. Invalidates all other sessions of the
 * user, keeps the current one. Clears must_change_password.
 */
router.post("/change-password", requireLocalAuth, async (req: Request, res: Response) => {
  try {
    if ((req as any).sessionIsDemo) {
      return res.status(403).json({ error: "The demo account password cannot be changed" });
    }
    const { oldPassword, newPassword } = req.body || {};
    if (!oldPassword || !newPassword || String(newPassword).length < 6) {
      return res.status(400).json({ error: "Current and new password (min 6 characters) are required" });
    }
    const userId = (req as any).sessionUserId as string | null;
    // Legacy clinic-level sessions no longer exist after migration (their
    // rows are deleted by the migrator); one arriving here must sign in
    // again as a user.
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized — please sign in again" });
    }
    const clinicId = (req as any).sessionClinicId as string;
    const [user] = await db
      .select()
      .from(users)
      .where(and(eq(users.id, userId), eq(users.clinicId, clinicId)))
      .limit(1);
    if (!user) return res.status(404).json({ error: "Account not found" });
    const ok = await bcrypt.compare(String(oldPassword), user.passwordHash);
    if (!ok) return res.status(401).json({ error: "Current password is incorrect" });
    await db
      .update(users)
      .set({
        passwordHash: await bcrypt.hash(String(newPassword), 10),
        mustChangePassword: false,
      })
      .where(eq(users.id, user.id));
    // Invalidate all other sessions of this user; keep the current one.
    const authHeader = req.headers.authorization || "";
    await db
      .delete(localSessions)
      .where(and(eq(localSessions.userId, user.id), sql`${localSessions.token} <> ${authHeader.substring(7)}`));
    res.json({ success: true });
  } catch (error) {
    console.error("Change-password error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
