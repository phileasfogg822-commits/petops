/**
 * Users & roles (PetOps Desktop, Phase B §5).
 *
 * Admin-only endpoints for managing the per-person logins inside the
 * session clinic. Every route sits behind requireLocalAuth +
 * requireRole('admin') — demo sessions (role NULL) and doctors /
 * cashiers get 403 here, and the route role gate in server/routes.ts
 * enforces the same bar a second time. Password hashes are never
 * returned by any endpoint.
 *
 * Creation flow: the admin creates the account with a temporary
 * password and hands it to the person out-of-band (in person / on
 * paper — the app has no email sending). must_change_password forces
 * the user to pick their own password at first login.
 *
 * Safety invariants:
 * - Exactly one active admin is guaranteed: demotion, deactivation
 *   and deletion of the last active admin are all refused (400).
 * - Deactivation and admin password reset invalidate ALL sessions of
 *   the target user immediately (rows deleted AND users.is_active is
 *   re-checked on every validateLocalSession, so a race can't slip
 *   through).
 * - No self-registration endpoint exists; POST /api/auth/setup stays
 *   one-time-only.
 */
import { Router, Request, Response } from "express";
import bcrypt from "bcryptjs";
import { eq, and, sql } from "drizzle-orm";
import { db } from "../db";
import { users, localSessions, staff } from "../../shared/schema";
import { requireLocalAuth } from "./auth.routes";
import { requireRole, type UserRole } from "./roles";

const router = Router();
router.use(requireLocalAuth, requireRole("admin"));

const VALID_ROLES: UserRole[] = ["admin", "doctor", "cashier"];

/** Public shape: everything the Users & Roles screen needs, never the hash. */
function publicUserRow(user: any, staffName?: string | null) {
  const { passwordHash: _hash, ...rest } = user;
  return { ...rest, staffName: staffName ?? null };
}

async function countActiveAdmins(clinicId: string): Promise<number> {
  const rows = await db
    .select({ id: users.id })
    .from(users)
    .where(
      and(eq(users.clinicId, clinicId), eq(users.role, "admin"), eq(users.isActive, true)),
    );
  return rows.length;
}

async function getClinicUser(req: Request, id: string): Promise<any | null> {
  const clinicId = (req as any).sessionClinicId as string;
  const [user] = await db
    .select()
    .from(users)
    .where(and(eq(users.id, id), eq(users.clinicId, clinicId)))
    .limit(1);
  return user ?? null;
}

async function invalidateUserSessions(userId: string): Promise<void> {
  await db.delete(localSessions).where(eq(localSessions.userId, userId));
}

/** List users for the session clinic (hashes never returned). */
router.get("/", async (req: Request, res: Response) => {
  try {
    const clinicId = (req as any).sessionClinicId as string;
    const list = await db.select().from(users).where(eq(users.clinicId, clinicId));
    const staffRows = await db
      .select({ id: staff.id, name: staff.name })
      .from(staff)
      .where(eq(staff.clinicId, clinicId));
    const staffNames = new Map(staffRows.map((s) => [s.id, s.name]));
    res.json(list.map((u) => publicUserRow(u, u.staffId ? staffNames.get(u.staffId) : null)));
  } catch (error) {
    console.error("List users error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

/** Create a user. Body: username, password (>= 6), displayName, role,
 *  staffId? (optional link to a staff record). The temporary password
 *  forces a change at first login. */
router.post("/", async (req: Request, res: Response) => {
  try {
    const clinicId = (req as any).sessionClinicId as string;
    const { username, password, displayName, role, staffId } = req.body || {};
    if (!username || !password || !displayName || !role) {
      return res.status(400).json({ error: "Username, password, display name and role are required" });
    }
    if (String(password).length < 6) {
      return res.status(400).json({ error: "Password must be at least 6 characters" });
    }
    if (!VALID_ROLES.includes(role)) {
      return res.status(400).json({ error: "Role must be admin, doctor or cashier" });
    }
    const normalizedUsername = String(username).trim();
    const [duplicate] = await db
      .select({ id: users.id })
      .from(users)
      .where(
        and(
          eq(users.clinicId, clinicId),
          sql`lower(${users.username}) = lower(${normalizedUsername})`,
        ),
      )
      .limit(1);
    if (duplicate) {
      return res.status(400).json({ error: "That username is already taken" });
    }
    let staffName: string | null = null;
    if (staffId) {
      const [linked] = await db
        .select({ id: staff.id, name: staff.name })
        .from(staff)
        .where(and(eq(staff.id, String(staffId)), eq(staff.clinicId, clinicId)))
        .limit(1);
      if (!linked) {
        return res.status(400).json({ error: "Linked staff member not found in this clinic" });
      }
      staffName = linked.name;
    }
    const [created] = await db
      .insert(users)
      .values({
        clinicId,
        username: normalizedUsername,
        passwordHash: await bcrypt.hash(String(password), 10),
        role,
        displayName: String(displayName),
        staffId: staffId ? String(staffId) : null,
        isActive: true,
        mustChangePassword: true,
        createdBy: (req as any).sessionUserId as string | null,
      })
      .returning();
    res.status(201).json(publicUserRow(created, staffName));
  } catch (error) {
    console.error("Create user error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

/** Change a user's role. Refuses to demote the last active admin. */
router.put("/:id/role", async (req: Request, res: Response) => {
  try {
    const { role } = req.body || {};
    if (!VALID_ROLES.includes(role)) {
      return res.status(400).json({ error: "Role must be admin, doctor or cashier" });
    }
    const user = await getClinicUser(req, String(req.params.id));
    if (!user) return res.status(404).json({ error: "User not found" });
    if (user.role === "admin" && role !== "admin" && user.isActive !== false) {
      const clinicId = (req as any).sessionClinicId as string;
      if ((await countActiveAdmins(clinicId)) <= 1) {
        return res.status(400).json({ error: "Cannot demote the last active admin" });
      }
    }
    const [updated] = await db
      .update(users)
      .set({ role })
      .where(eq(users.id, user.id))
      .returning();
    // Role is re-read on every validateLocalSession, so the change is
    // effective immediately for the user's live sessions too.
    res.json(publicUserRow(updated));
  } catch (error) {
    console.error("Change role error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

/** Activate / deactivate a user. Deactivation revokes every session of
 *  the user at once. Refuses to deactivate the last active admin. */
router.put("/:id/active", async (req: Request, res: Response) => {
  try {
    const { isActive } = req.body || {};
    if (typeof isActive !== "boolean") {
      return res.status(400).json({ error: "isActive (boolean) is required" });
    }
    const user = await getClinicUser(req, String(req.params.id));
    if (!user) return res.status(404).json({ error: "User not found" });
    if (user.role === "admin" && isActive === false && user.isActive !== false) {
      const clinicId = (req as any).sessionClinicId as string;
      if ((await countActiveAdmins(clinicId)) <= 1) {
        return res.status(400).json({ error: "Cannot deactivate the last active admin" });
      }
    }
    const [updated] = await db
      .update(users)
      .set({ isActive })
      .where(eq(users.id, user.id))
      .returning();
    if (isActive === false) {
      await invalidateUserSessions(user.id);
    }
    res.json(publicUserRow(updated));
  } catch (error) {
    console.error("Set user active error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

/** Admin reset of a user's password. Sets a temporary password, forces
 *  a change at next login, and invalidates ALL sessions of the user. */
router.post("/:id/reset-password", async (req: Request, res: Response) => {
  try {
    const { newPassword } = req.body || {};
    if (!newPassword || String(newPassword).length < 6) {
      return res.status(400).json({ error: "New password (min 6 characters) is required" });
    }
    const user = await getClinicUser(req, String(req.params.id));
    if (!user) return res.status(404).json({ error: "User not found" });
    await db
      .update(users)
      .set({
        passwordHash: await bcrypt.hash(String(newPassword), 10),
        mustChangePassword: true,
      })
      .where(eq(users.id, user.id));
    await invalidateUserSessions(user.id);
    res.json({ success: true });
  } catch (error) {
    console.error("Reset password error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

/** Delete a user. Only if not the last active admin; prefer
 *  deactivation for audit. Clears created_by references first (the
 *  users.created_by FK has no ON DELETE action) and revokes sessions. */
router.delete("/:id", async (req: Request, res: Response) => {
  try {
    const user = await getClinicUser(req, String(req.params.id));
    if (!user) return res.status(404).json({ error: "User not found" });
    if (user.role === "admin" && user.isActive !== false) {
      const clinicId = (req as any).sessionClinicId as string;
      if ((await countActiveAdmins(clinicId)) <= 1) {
        return res.status(400).json({ error: "Cannot delete the last active admin" });
      }
    }
    await db.update(users).set({ createdBy: null }).where(eq(users.createdBy, user.id));
    await invalidateUserSessions(user.id);
    await db.delete(users).where(eq(users.id, user.id));
    res.json({ success: true });
  } catch (error) {
    console.error("Delete user error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
