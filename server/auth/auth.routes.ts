/**
 * Local-only auth (PetOps Desktop, Phase A).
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
 */
import { Router, Request, Response, NextFunction } from "express";
import express from "express";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import { eq, and, gt, lt, sql } from "drizzle-orm";
import { db } from "../db";
import { clinics, localSessions, appConfig } from "../../shared/schema";

const router = Router();
router.use(express.json());

const SESSION_TTL_MS = 24 * 60 * 60 * 1000;

// Phase B (Phase A gap): expired sessions were never pruned. Prune on
// every new session plus an hourly sweep (below) so the table cannot
// grow unboundedly and stale rows are never mistaken for live ones.
async function pruneExpiredSessions(): Promise<void> {
  await db.delete(localSessions).where(lt(localSessions.expiresAt, new Date().toISOString()));
}

async function createSession(clinicId: string, isDemo: boolean) {
  await pruneExpiredSessions().catch((error) => console.error("Session prune error:", error));
  const token = crypto.randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);
  // Phase B: timestamps are TEXT ISO strings in SQLite (shared/schema.ts).
  await db.insert(localSessions).values({ token, clinicId, isDemo, expiresAt: expiresAt.toISOString() });
  return { token, expiresAt };
}

export interface LocalSession {
  clinicId: string;
  isDemo: boolean;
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
  // (and demo removal) revokes immediately. (Per-user is_active checks
  // come with the roles step — sessions here are still clinic-level.)
  const [clinic] = await db
    .select({ isActive: clinics.isActive })
    .from(clinics)
    .where(eq(clinics.id, row.clinicId))
    .limit(1);
  if (!clinic || clinic.isActive === false) return null;
  return { clinicId: row.clinicId, isDemo: row.isDemo };
}

// Hourly sweep for sessions that expired without a login in between.
// unref() so the timer never keeps the server process alive on its own.
const sessionPruneTimer = setInterval(() => {
  pruneExpiredSessions().catch((error) => console.error("Session prune error:", error));
}, 60 * 60 * 1000);
sessionPruneTimer.unref();

/** Express middleware: require a valid local session; bind the clinic. */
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
  next();
}

function publicClinic(clinic: any) {
  const { password: _password, ...rest } = clinic;
  return { ...rest, clinicId: clinic.id };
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
    const { token } = await createSession(clinic.id, false);
    res.json({ success: true, doctor: publicClinic(clinic), token });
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
    const [clinic] = await db
      .select()
      .from(clinics)
      .where(sql`lower(${clinics.username}) = lower(${String(username).trim()})`)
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
    await db.update(clinics).set({ lastLoginAt: new Date().toISOString() }).where(eq(clinics.id, clinic.id));
    const { token } = await createSession(clinic.id, clinic.isDemo);
    res.json({ success: true, doctor: publicClinic(clinic), token });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

/**
 * Passwordless demo login (Umar's decision, 2026-11-26): the "Try the demo"
 * button signs straight into the demo clinic — no password prompt.
 * The session is bound to clinic-demo only; demo sessions are barred from
 * destructive actions by the isDemo checks on those endpoints.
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

router.post("/change-password", requireLocalAuth, async (req: Request, res: Response) => {
  try {
    if ((req as any).sessionIsDemo) {
      return res.status(403).json({ error: "The demo account password cannot be changed" });
    }
    const { oldPassword, newPassword } = req.body || {};
    if (!oldPassword || !newPassword || String(newPassword).length < 6) {
      return res.status(400).json({ error: "Current and new password (min 6 characters) are required" });
    }
    const clinicId = (req as any).sessionClinicId as string;
    const [clinic] = await db.select().from(clinics).where(eq(clinics.id, clinicId)).limit(1);
    if (!clinic) return res.status(404).json({ error: "Account not found" });
    const ok = await bcrypt.compare(String(oldPassword), clinic.password);
    if (!ok) return res.status(401).json({ error: "Current password is incorrect" });
    await db
      .update(clinics)
      .set({ password: await bcrypt.hash(String(newPassword), 10) })
      .where(eq(clinics.id, clinicId));
    // Invalidate all other sessions for this clinic; keep the current one.
    const authHeader = req.headers.authorization || "";
    await db
      .delete(localSessions)
      .where(and(eq(localSessions.clinicId, clinicId), sql`${localSessions.token} <> ${authHeader.substring(7)}`));
    res.json({ success: true });
  } catch (error) {
    console.error("Change-password error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
