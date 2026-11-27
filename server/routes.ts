import type { Express, Request as ExpressRequest, Response } from "express";
import { createServer, type Server } from "node:http";
import { promises as fs } from "node:fs";
import * as fsSync from "node:fs";
import * as path from "node:path";
import { db, getSqlite } from "./db";
import crypto from "node:crypto";
import { seedDemoClinic } from "./demoSeed";
import {
  clinics,
  staff,
  patients,
  inventoryItems,
  prescriptions,
  archivedPrescriptions,
  appointments,
  archivedAppointments,
  bills,
  billItems,
  archivedBillItems,
  archivedBills,
  vaccinations,
  archivedVaccinations,
  dewormings,
  archivedDewormings,
  diagnoses,
  archivedDiagnoses,
  procedures,
  archivedProcedures,
  reminders,
  archivedReminders,
  broadcasts,
  googleCalendarTokens,
  estimates,
  archivedEstimates,
  prescriptionItems,
  archivedPrescriptionItems,
  archivedPatients,
  walkinInvoices,
  walkinInvoiceItems,
  walkinEstimates,
  walkinEstimateItems,
  appConfig,
  homeAnnouncements,
  users,
} from "../shared/schema";
import { eq, and, inArray, sql, desc } from "drizzle-orm";
import authRoutes, { validateLocalSession, requireLocalAuth } from "./auth/auth.routes";
import usersRoutes from "./auth/users.routes";
import exportImportRoutes from "./exportImport.routes";
import {
  enforceRouteRole,
  redactMoneyRows,
  redactMoneyRow,
  redactClinicalRows,
  redactPatientRows,
  redactPatientRow,
} from "./auth/roles";
import { getTenantDb, releaseTenantDb } from "./tenantDb";
import {
  buildGoogleAuthUrl,
  deleteAppointmentFromCalendar,
  deleteBillFromCalendar,
  deleteDewormingFromCalendar,
  deleteInventoryFromCalendar,
  deleteReminderFromCalendar,
  deleteVaccinationFromCalendar,
  handleGoogleCallback,
  syncAppointmentToCalendar,
  syncBillToCalendar,
  syncClinicCalendar,
  syncDewormingToCalendar,
  syncInventoryToCalendar,
  syncReminderToCalendar,
  syncVaccinationToCalendar,
} from "./googleCalendar";

/**
 * Register all API routes and return the HTTP server
 */
export async function registerRoutes(app: Express): Promise<Server> {
  type Request = ExpressRequest<Record<string, string>, any, any, Record<string, string | string[] | undefined>>;
  console.log("============ REGISTER ROUTES START ============");
  // Desktop (Phase A): the platform activity log is gone with super-admin.
  // Keep the call sites working as a no-op until a local audit log exists.
  const logAdminActivity = async (..._args: any[]) => { /* no-op */ };
  const toNullable = (value: any) => (value === undefined ? null : value);
  // Phase B: JSON columns are TEXT in SQLite (text({ mode: 'json' })).
  // There is no jsonb: store the JSON string (or the string as given).
  const toJson = (value: any) => {
    if (value === undefined) return null;
    if (typeof value === "string") return value;
    try {
      return JSON.stringify(value ?? []);
    } catch {
      return JSON.stringify([]);
    }
  };
  // Phase B money: INTEGER cents in the DB. The client sends decimal
  // amounts (e.g. 24.33); convert to cents at the API boundary and do all
  // math in integer cents — never float math on money. `fallback` is
  // already in cents (same convention as the old toNumber helper).
  const toCents = (value: any, fallback = 0) => {
    const num = Number(value);
    return Number.isFinite(num) ? Math.round(num * 100) : fallback;
  };
  // Percents are INTEGER hundredths of a percent in the DB (750 = 7.50%).
  const toPctHundredths = (value: any, fallback = 0) => {
    const num = Number(value);
    return Number.isFinite(num) ? Math.round(num * 100) : fallback;
  };
  const normalizeItems = (items: any) => {
    if (Array.isArray(items)) return items;
    if (typeof items === "string") {
      try {
        const parsed = JSON.parse(items);
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return [];
      }
    }
    return [];
  };
  const toFiniteNumber = (value: any, fallback = 0) => {
    const num = Number(value);
    return Number.isFinite(num) ? num : fallback;
  };
  // Phase B (FK enforcement): a line item whose inventoryItemId does not
  // exist in inventory_items would violate the FK. Map such rows to a
  // per-clinic "Miscellaneous" inventory item, created on demand, so the
  // bill/invoice still records the line.
  const ensureMiscInventoryItemId = async (database: any, clinicId: string): Promise<string> => {
    const [existing] = await database
      .select({ id: inventoryItems.id })
      .from(inventoryItems)
      .where(and(eq(inventoryItems.clinicId, clinicId), eq(inventoryItems.name, "Miscellaneous")))
      .limit(1);
    if (existing) return existing.id;
    const [created] = await database
      .insert(inventoryItems)
      .values({ clinicId, type: "store", name: "Miscellaneous", price: 0, stockQty: 0 })
      .returning();
    return created.id;
  };
  const resolveInventoryItemIds = async (database: any, clinicId: string, rows: any[]): Promise<any[]> => {
    if (!rows.length) return rows;
    const ids = [...new Set(rows.map((r: any) => r.inventoryItemId).filter(Boolean))];
    if (!ids.length) return rows;
    const found = await database
      .select({ id: inventoryItems.id })
      .from(inventoryItems)
      .where(inArray(inventoryItems.id, ids));
    const foundIds = new Set(found.map((r: any) => r.id));
    if (foundIds.size === ids.length) return rows;
    const miscId = await ensureMiscInventoryItemId(database, clinicId);
    return rows.map((r: any) =>
      r.inventoryItemId && foundIds.has(r.inventoryItemId) ? r : { ...r, inventoryItemId: miscId },
    );
  };

  // Desktop (Phase A): single local database — the clinic id IS the key.
  // No `tenants` registry lookup; there is no other database.
  const resolveTenantKeyForClinic = async (clinicId: string): Promise<string> => {
    return clinicId;
  };

  const getTenantDbForClinic = async (clinicId: string) => {
    const tenantKey = await resolveTenantKeyForClinic(clinicId);
    const tenantDb = await getTenantDb(tenantKey);
    return { tenantDb, tenantKey };
  };
  // Phase B (SQLite): the insurance tables are declared in
  // shared/schema.ts and created by ensureSchema() on open, so this is a
  // backfill for database files that predate them. SQLite has no
  // gen_random_uuid() (raw INSERTs supply crypto.randomUUID()), no JSONB,
  // no NUMERIC — money is INTEGER cents, percents INTEGER hundredths,
  // booleans INTEGER 0/1, timestamps TEXT. One ALTER per column.
  const ensureInsuranceTables = async (_database: any) => {
    const sqlite = getSqlite();
    sqlite.exec(`
      CREATE TABLE IF NOT EXISTS pet_insurance (
        id TEXT PRIMARY KEY,
        clinic_id TEXT NOT NULL,
        pet_id TEXT NOT NULL,
        provider_name TEXT NOT NULL,
        policy_number TEXT NOT NULL,
        coverage_type TEXT,
        start_date TEXT,
        end_date TEXT,
        claim_contact_email TEXT,
        policy_document_url TEXT,
        notes TEXT,
        deductible_amount INTEGER,
        annual_limit INTEGER,
        co_pay_percentage INTEGER,
        active_status INTEGER DEFAULT 1,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        updated_at TEXT DEFAULT CURRENT_TIMESTAMP
      )
    `);
    const hasColumn = (table: string, column: string) =>
      (sqlite.prepare(`PRAGMA table_info("${table}")`).all() as Array<{ name: string }>)
        .some((c) => c.name === column);
    if (!hasColumn("pet_insurance", "attachments")) {
      sqlite.exec(`ALTER TABLE "pet_insurance" ADD COLUMN "attachments" TEXT`);
    }
    sqlite.exec(`
      CREATE TABLE IF NOT EXISTS insurance_documents (
        id TEXT PRIMARY KEY,
        clinic_id TEXT NOT NULL,
        insurance_id TEXT NOT NULL,
        file_name TEXT NOT NULL,
        mime_type TEXT,
        document_url TEXT NOT NULL,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      )
    `);
    sqlite.exec(`
      CREATE TABLE IF NOT EXISTS insurance_claims (
        id TEXT PRIMARY KEY,
        clinic_id TEXT NOT NULL,
        pet_id TEXT NOT NULL,
        visit_id TEXT,
        insurance_id TEXT,
        bill_id TEXT,
        claim_date TEXT DEFAULT CURRENT_TIMESTAMP,
        claim_amount INTEGER DEFAULT 0,
        claim_status TEXT DEFAULT 'Draft',
        claim_document_url TEXT,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      )
    `);
  };
  const ensureWalkinEstimateColumns = async (_database: any) => {
    // SQLite has no ADD COLUMN IF NOT EXISTS: check PRAGMA table_info.
    const sqlite = getSqlite();
    const cols = sqlite.prepare(`PRAGMA table_info("walkin_estimates")`).all() as Array<{ name: string }>;
    if (!cols.some((c) => c.name === "pdf_url")) {
      sqlite.exec(`ALTER TABLE "walkin_estimates" ADD COLUMN "pdf_url" TEXT`);
    }
  };
  const ensureBillingInsuranceColumns = async (_database: any) => {
    // SQLite allows one column per ALTER TABLE — split the old pg
    // multi-column ALTERs. (tenantDb.ts already backfills the bills /
    // archived_bills columns; this also covers walkin_invoices.)
    const sqlite = getSqlite();
    const colsFor = (table: string) =>
      (sqlite.prepare(`PRAGMA table_info("${table}")`).all() as Array<{ name: string }>)
        .map((c) => c.name);
    const addIfMissing = (table: string, column: string, ddl: string) => {
      if (!colsFor(table).includes(column)) {
        sqlite.exec(`ALTER TABLE "${table}" ADD COLUMN "${column}" ${ddl}`);
      }
    };
    for (const table of ["bills", "archived_bills", "walkin_invoices"]) {
      addIfMissing(table, "is_insurance_claim", "INTEGER DEFAULT 0");
      addIfMissing(table, "insurance_policy_id", "TEXT");
      addIfMissing(table, "insurance_provider_name", "TEXT");
      addIfMissing(table, "insurance_coverage_percent", "INTEGER");
      addIfMissing(table, "insurance_claim_amount", "INTEGER");
    }
  };
  const mapBillItemsRows = (rows: any[]) =>
    (rows || []).map((row: any) => ({
      id: row.id,
      description: row.description,
      category: row.category || "other",
      quantity: Number(row.qty ?? 1),
      unitPrice: toFiniteNumber(row.unitPrice, 0),
      discountPercent: toFiniteNumber(row.discountPercent, 0),
      discountAmount: toFiniteNumber(row.discountAmount, 0),
      lineTotal: toFiniteNumber(row.lineTotal, 0),
      inventoryItemId: row.inventoryItemId,
    }));
  const buildBillItemRows = (billId: string, items: any) => {
    const normalized = normalizeItems(items);
    return normalized
      .map((item: any, index: number) => {
        const quantity = getInventoryQty(item) || 1;
        const unitPrice = toCents(item?.unitPrice ?? item?.unit_price ?? item?.price ?? item?.rate, 0);
        const baseTotal = quantity * unitPrice;
        const discountPercent = toPctHundredths(item?.discountPercent, 0);
        const discountAmount = toCents(item?.discountAmount, 0);
        const percentDiscount = discountPercent > 0 ? Math.round((baseTotal * discountPercent) / 10000) : 0;
        const appliedDiscount = discountAmount > 0 ? discountAmount : percentDiscount;
        const lineTotal = toCents(item?.lineTotal ?? item?.line_total, Math.max(0, baseTotal - appliedDiscount));
        const inventoryItemId =
          getInventoryItemId(item) || item?.id || `misc-${billId}-${index}`;

        if (!inventoryItemId || !Number.isFinite(quantity) || quantity <= 0) return null;

        return {
          billId,
          inventoryItemId,
          description: item?.description ?? item?.name ?? "Item",
          category: item?.category ?? "other",
          qty: quantity,
          unitPrice,
          discountPercent,
          discountAmount,
          lineTotal,
        };
      })
      .filter(Boolean);
  };
  const isPaidStatus = (status: any) => String(status || "").toLowerCase() === "paid";
  const isStockDecrementStatus = (status: any) => {
    const normalized = String(status || "").toLowerCase();
    return normalized === "paid" || normalized === "partially_paid";
  };
  const getInventoryItemId = (item: any) => item?.inventoryItemId || item?.inventoryId || item?.inventory_id;
  const getInventoryQty = (item: any) => {
    const qty = Number(item?.quantity ?? item?.qty ?? 1);
    return Number.isFinite(qty) && qty > 0 ? qty : 0;
  };
  const decrementInventoryForBillItems = async (database: any, clinicId: string, items: any) => {
    if (!clinicId) return;
    const normalized = normalizeItems(items);
    for (const item of normalized) {
      const inventoryItemId = getInventoryItemId(item);
      const quantity = getInventoryQty(item);
      if (!inventoryItemId || !quantity) continue;
      await database
        .update(inventoryItems)
        .set({
          stockQty: sql`max(${inventoryItems.stockQty} - ${quantity}, 0)`,
          updatedAt: new Date().toISOString(),
        })
        .where(and(eq(inventoryItems.id, inventoryItemId), eq(inventoryItems.clinicId, clinicId)));
    }
  };

  /**
   * ===============================
   * TENANT DATABASE MIDDLEWARE
   * ===============================
   */
  // Middleware: attach the single local DB, and bind the request to the
  // clinic of the caller's session. The client-supplied clinicId is NEVER
  // trusted — a demo session can only ever see clinic-demo rows.
  // Mounted WITHOUT a path prefix on purpose: Express strips and then
  // restores req.url for path-mounted middleware, which would undo the
  // URL rewrite below. With no mount path, the rewrite survives to routing.
  app.use(async (req: Request, res: Response, next: Function) => {
    if (!req.path.startsWith("/api")) return next();
    // Public routes: login / demo / setup / health need no session.
    const skipRoutes = ['/auth/login', '/auth/demo', '/auth/logout', '/auth/setup', '/health', '/version', '/google-calendar/callback'];
    if (skipRoutes.some((route) => req.path === `/api${route}` || req.path.startsWith(`/api${route}/`))) {
      return next();
    }

    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Unauthorized — please sign in' });
    }
    const session = await validateLocalSession(authHeader.substring(7));
    if (!session) {
      return res.status(401).json({ error: 'Unauthorized — session expired, please sign in again' });
    }

    // The session decides the clinic. Override every client-supplied value.
    // NOTE: Express populates req.params only when the route matches, i.e.
    // AFTER this middleware runs — so rewriting req.params here does nothing.
    // Rewrite req.url itself (path segment + ?clinicId= query) so the route
    // parameters the handlers read resolve to the session clinic.
    const clinicId = session.clinicId;
    (req as any).sessionClinicId = clinicId;
    (req as any).sessionIsDemo = session.isDemo;
    // Phase B (§5): per-user sessions also bind the user id + current
    // role (re-read from users on every validation). NULL for demo and
    // legacy clinic-level sessions.
    (req as any).sessionUserId = session.userId ?? null;
    (req as any).sessionRole = session.role ?? null;
    (req as any).clinicId = clinicId;
    // Phase B (§5): route role gate — admin-only / role-restricted writes
    // and demo bars are enforced here, server-side, before any handler
    // runs. Rejects with 403; returns true when the request may proceed.
    if (!enforceRouteRole(req, res)) {
      return;
    }
    try {
      if (typeof req.url === "string") {
        // Rewrite ?clinicId= in the query string (Express parses req.query
        // from req.url, so a query rewrite is the only way to override it).
        req.url = req.url.replace(/([?&])clinicId=[^&]*/g, `$1clinicId=${encodeURIComponent(clinicId)}`);
      }
      if (req.body && typeof req.body === "object") (req.body as any).clinicId = clinicId;
    } catch { /* req.clinicId still binds */ }

    try {
      const tenantContext = await getTenantDbForClinic(clinicId);
      (req as any).tenantDb = tenantContext.tenantDb;
      (req as any).tenantKey = tenantContext.tenantKey;
    } catch (error) {
      console.error(`[Tenant] Error loading DB for clinic ${clinicId}:`, error);
      return res.status(400).json({ error: 'Invalid or unknown clinic ID' });
    }

    res.on('finish', () => {
      if ((req as any).tenantDb) {
        releaseTenantDb(clinicId);
      }
    });

    next();
  });

  // Path params named :clinicId (all 24 clinic routes use this name) are
  // populated by the router AFTER the middleware above runs, so they are
  // overridden here, in a param callback that runs after routing but before
  // the handler. The session clinic wins over whatever the URL said.
  app.param("clinicId", (req: any, _res: Response, next: Function, _value: string) => {
    const sessionClinicId = (req as any).sessionClinicId as string | undefined;
    if (sessionClinicId && (req as any).params) {
      (req as any).params.clinicId = sessionClinicId;
    }
    next();
  });

  /**
   * ===============================
   * AUTH ROUTES (MODULAR)
   * ===============================
   */
  app.use("/api/auth", authRoutes);

  // Phase B (§5): Users & Roles — admin-only (the router enforces
  // requireLocalAuth + requireRole('admin'); the route role gate above
  // enforces the same bar a second time).
  app.use("/api/users", usersRoutes);

  // Phase B Step 3 (§6): Export / import — admin-only, non-demo (the
  // router enforces requireLocalAuth + requireRole('admin'); the route
  // role gate above enforces the same bar a second time, and DEMO_BARRED
  // 403s demo sessions on these paths).
  app.use("/api", exportImportRoutes);

  // Phase B fix (Phase A gap), Step 2: the client validates its stored
  // identity every 6h via GET /api/doctors/:id (AuthContext) and retries
  // clinicId resolution the same way. Step 1 returned the session clinic
  // as the "doctor"; the identity is now the real users row. Accepts the
  // session user id AND the clinic id (older stored identities carry the
  // clinic id) — anything else 404s, and a session can never read
  // another clinic's row. Demo sessions get the demo clinic pseudo-
  // doctor, as before.
  app.get("/api/doctors/:id", async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const clinicId = (req as any).sessionClinicId as string | undefined;
      const userId = (req as any).sessionUserId as string | null | undefined;
      if (!clinicId) {
        return res.status(404).json({ error: "Doctor not found" });
      }
      if ((req as any).sessionIsDemo) {
        if (id !== clinicId) {
          return res.status(404).json({ error: "Doctor not found" });
        }
        const [clinic] = await db.select().from(clinics).where(eq(clinics.id, clinicId)).limit(1);
        if (!clinic) return res.status(404).json({ error: "Doctor not found" });
        const { password: _password, ...rest } = clinic as any;
        return res.json({ ...rest, clinicId: clinic.id });
      }
      if (!userId || (id !== userId && id !== clinicId)) {
        return res.status(404).json({ error: "Doctor not found" });
      }
      const [user] = await db
        .select()
        .from(users)
        .where(and(eq(users.id, userId), eq(users.clinicId, clinicId)))
        .limit(1);
      if (!user) return res.status(404).json({ error: "Doctor not found" });
      const [clinic] = await db.select().from(clinics).where(eq(clinics.id, clinicId)).limit(1);
      const { passwordHash: _hash, ...rest } = user as any;
      res.json({
        ...rest,
        name: user.displayName,
        displayName: user.displayName,
        clinicId,
        clinicName: clinic?.name ?? "",
        isDemo: false,
        mustChangePassword: user.mustChangePassword === true,
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  /**
   * ===============================
   * DEMO CLINIC (owner-only)
   * ===============================
   * Reset: delete every clinic-demo row across all tables that carry a
   * clinic_id, then re-load the cleaned demo seed file. Remove: delete the
   * demo clinic and all its rows. Demo sessions are barred (403).
   */
  const DEMO_CLINIC_ID = "clinic-demo";
  // Phase B (SQLite): delete every clinic-demo row, then re-seed from
  // server/demoSeed.ts. better-sqlite3 is synchronous — no pool, no
  // client.query, no RESET ALL, no information_schema. FK enforcement is
  // OFF during the delete (toggled outside the transaction — the pragma
  // is a no-op inside one), then back ON with a foreign_key_check.
  // Child rows in tables WITHOUT a clinic_id column (bill_items,
  // prescription_items, walk-in items, archived item tables) are deleted
  // first via their parent ids, so no orphans survive the sweep.
  const deleteDemoRows = (sqlite: ReturnType<typeof getSqlite>) => {
    const childDeletes: Array<[string, string, string]> = [
      ["bill_items", "bill_id", "bills"],
      ["prescription_items", "prescription_id", "prescriptions"],
      ["archived_bill_items", "bill_id", "archived_bills"],
      ["archived_prescription_items", "prescription_id", "archived_prescriptions"],
      ["walkin_invoice_items", "invoice_id", "walkin_invoices"],
      ["walkin_estimate_items", "estimate_id", "walkin_estimates"],
    ];
    for (const [child, fk, parent] of childDeletes) {
      sqlite
        .prepare(
          `DELETE FROM "${child}" WHERE "${fk}" IN (SELECT id FROM "${parent}" WHERE clinic_id = ?)`,
        )
        .run(DEMO_CLINIC_ID);
    }
    const tables = sqlite
      .prepare(`SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'`)
      .all() as Array<{ name: string }>;
    for (const { name } of tables) {
      const cols = sqlite.prepare(`PRAGMA table_info("${name}")`).all() as Array<{ name: string }>;
      if (cols.some((c) => c.name === "clinic_id")) {
        sqlite.prepare(`DELETE FROM "${name}" WHERE clinic_id = ?`).run(DEMO_CLINIC_ID);
      }
    }
    // The clinics row's key IS its id, and local_sessions references it —
    // delete sessions first, then the clinic row.
    sqlite.prepare(`DELETE FROM local_sessions WHERE clinic_id = ?`).run(DEMO_CLINIC_ID);
    sqlite.prepare(`DELETE FROM clinics WHERE id = ?`).run(DEMO_CLINIC_ID);
  };
  const runDemoDelete = () => {
    const sqlite = getSqlite();
    sqlite.pragma("foreign_keys = OFF");
    try {
      const run = sqlite.transaction(() => {
        deleteDemoRows(sqlite);
      });
      run();
    } finally {
      sqlite.pragma("foreign_keys = ON");
    }
    const violations = sqlite.prepare("PRAGMA foreign_key_check").all();
    if (violations.length > 0) {
      throw new Error(`Demo delete left FK violations: ${JSON.stringify(violations.slice(0, 5))}`);
    }
  };

  app.post("/api/demo/reset", requireLocalAuth, async (req: Request, res: Response) => {
    try {
      if ((req as any).sessionIsDemo) {
        return res.status(403).json({ error: "Demo sessions cannot reset the demo data" });
      }
      runDemoDelete();
      seedDemoClinic(getSqlite());
      res.json({ success: true });
    } catch (error) {
      console.error("Demo reset error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.post("/api/demo/remove", requireLocalAuth, async (req: Request, res: Response) => {
    try {
      if ((req as any).sessionIsDemo) {
        return res.status(403).json({ error: "Demo sessions cannot remove the demo data" });
      }
      runDemoDelete();
      res.json({ success: true });
    } catch (error) {
      console.error("Demo remove error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  /**
   * ===============================
   * GOOGLE CALENDAR
   * ===============================
   */
  app.get("/api/google-calendar/env", async (_req: Request, res: Response) => {
    const clientId = process.env.GOOGLE_CALENDAR_CLIENT_ID || "";
    const clientSecret = process.env.GOOGLE_CALENDAR_CLIENT_SECRET || "";
    const redirectUri = process.env.GOOGLE_CALENDAR_REDIRECT_URI || "";

    // In production, only return basic configuration status
    if (process.env.NODE_ENV === "production") {
      return res.json({
        configured: Boolean(clientId && clientSecret && redirectUri),
        clientIdPresent: Boolean(clientId),
        clientSecretPresent: Boolean(clientSecret),
      });
    }

    // In development, return detailed diagnostic info
    const tail = (value: string) => (value ? value.slice(-10) : "");
    res.json({
      configured: Boolean(clientId && clientSecret && redirectUri),
      clientIdPresent: Boolean(clientId),
      clientSecretPresent: Boolean(clientSecret),
      clientIdTail: tail(clientId),
      clientSecretTail: tail(clientSecret),
      redirectUri,
    });
  });

  app.get("/api/google-calendar/auth-url", async (req: Request, res: Response) => {
    try {
      const clinicId =
        (req.query.clinicId as string) ||
        (req as any).clinicId ||
        (req.body?.clinicId as string);
      if (!clinicId) return res.status(400).json({ error: "Missing clinicId" });
      const url = buildGoogleAuthUrl(clinicId);
      res.json({ url });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.get("/api/google-calendar/callback", async (req: Request, res: Response) => {
    try {
      const code = String(req.query.code || "");
      const state = req.query.state;
      if (!code) return res.status(400).send("Missing code");

      const parsedState = typeof state === "string" ? Buffer.from(state, "base64url").toString("utf-8") : "";
      const parsed = parsedState ? JSON.parse(parsedState) : {};
      const clinicId = parsed?.clinicId as string | undefined;
      if (!clinicId) return res.status(400).send("Missing clinicId");

      const database = await getTenantDb(clinicId);
      await handleGoogleCallback(database, code, state ?? "");
      await syncClinicCalendar(database, clinicId);
      releaseTenantDb(clinicId);

      res.status(200).send(`<!DOCTYPE html>
<html><head><title>Calendar Connected</title></head>
<body style="font-family: Arial, sans-serif; padding: 24px;">
<h2>Google Calendar connected</h2>
<p>You can close this window and return to the app.</p>
</body></html>`);
    } catch (error) {
      console.error(error);
      res.status(500).send("Failed to connect Google Calendar");
    }
  });

  app.get("/api/google-calendar/status/:clinicId", async (req: Request, res: Response) => {
    const clinicId = String(req.params.clinicId);
    const existingTenantDb = (req as any).tenantDb;
    let database = existingTenantDb || db;

    try {
      if (!database) {
        database = await getTenantDb(clinicId);
      }

      const tokens = await database
        .select()
        .from(googleCalendarTokens)
        .where(eq(googleCalendarTokens.clinicId, clinicId));
      res.json({ connected: Array.isArray(tokens) && tokens.length > 0 });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      if (!existingTenantDb && database) {
        releaseTenantDb(clinicId);
      }
    }
  });

  app.post("/api/google-calendar/sync", async (req: Request, res: Response) => {
    try {
      const clinicId =
        (req.query.clinicId as string) ||
        (req as any).clinicId ||
        (req.body?.clinicId as string);
      if (!clinicId) return res.status(400).json({ error: "Missing clinicId" });
      const database = await getTenantDb(clinicId);
      await syncClinicCalendar(database, clinicId);
      releaseTenantDb(clinicId);
      res.json({ success: true });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  /**
   * ===============================
   * CLINIC ROUTES
   * ===============================
   */

  // Update clinic profile
  app.put("/api/clinics/:clinicId", async (req: Request, res: Response) => {
    try {
      const clinicId = String(req.params.clinicId);
      const { name, email, phone, specialization } = req.body;

      // Update clinic name if provided
      if (name) {
        await db
          .update(clinics)
          .set({ name })
          .where(eq(clinics.id, clinicId));
      }

      // Update staff member (if this is the primary doctor)
      // Find the staff record for this clinic's primary doctor
      if (email || phone || specialization) {
        const [staffMember] = await db
          .select()
          .from(staff)
          .where(eq(staff.clinicId, clinicId))
          .limit(1);

        if (staffMember) {
          const updates: any = {};
          if (email) updates.email = email;
          if (phone) updates.phone = phone;
          if (specialization) updates.role = specialization;

          await db
            .update(staff)
            .set(updates)
            .where(eq(staff.id, staffMember.id));
        }
      }

      res.json({ success: true });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  /**
   * ===============================
   * APP CONFIGURATION
   * ===============================
   */

  // Get app config for a clinic
  app.get("/api/config/:clinicId", async (req: Request, res: Response) => {
    try {
      const clinicId = String(req.params.clinicId);

      const [config] = await db
        .select()
        .from(appConfig)
        .where(eq(appConfig.clinicId, clinicId))
        .limit(1);

      if (!config) {
        return res.status(404).json({ error: "Configuration not found" });
      }

      res.json(config);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Update app config (admin only)
  app.put("/api/config/:clinicId", async (req: Request, res: Response) => {
    try {
      const clinicId = String(req.params.clinicId);
      const updates = req.body;

      await db
        .update(appConfig)
        .set({ ...updates, updatedAt: new Date().toISOString() })
        .where(eq(appConfig.clinicId, clinicId));

      res.json({ success: true });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  /**
   * ===============================
   * HOME ANNOUNCEMENTS
   * ===============================
   */

  app.get("/api/announcements/:clinicId", async (req: Request, res: Response) => {
    try {
      const clinicId = String(req.params.clinicId);

      const announcements = await db
        .select()
        .from(homeAnnouncements)
        .where(
          and(
            eq(homeAnnouncements.clinicId, clinicId),
            eq(homeAnnouncements.isActive, true),
          ),
        )
        .orderBy(homeAnnouncements.priority);

      res.json(announcements);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.post("/api/announcements", async (req: Request, res: Response) => {
    try {
      const inserted = await db
        .insert(homeAnnouncements)
        .values(req.body)
        .returning();

      const announcement = Array.isArray(inserted) ? inserted[0] : (inserted as any)[0];
      res.json(announcement);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.put("/api/announcements/:id", async (req: Request, res: Response) => {
    try {
      const id = String(req.params.id);

      await db
        .update(homeAnnouncements)
        .set(req.body)
        .where(eq(homeAnnouncements.id, id));

      res.json({ success: true });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.delete("/api/announcements/:id", async (req: Request, res: Response) => {
    try {
      const { id } = req.params;

      await db
        .delete(homeAnnouncements)
        .where(eq(homeAnnouncements.id, id));

      res.json({ success: true });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  /**
   * ===============================
   * PETS
   * ===============================
   */

  app.get("/api/pets/by-id/:id", async (req: Request, res: Response) => {
    const { id } = req.params;
    const clinicId = (req.query.clinicId as string) || (req as any).clinicId || (req.body?.clinicId as string);
    const existingTenantDb = (req as any).tenantDb;
    let database = existingTenantDb;

    try {
      if (!database && clinicId) {
        database = await getTenantDb(clinicId);
      }

      if (!database) {
        return res.status(400).json({ error: "clinicId is required" });
      }

      const [pet] = await database.select().from(patients).where(eq(patients.id, id));
      if (!pet) return res.status(404).json({ error: "Patient not found" });

      res.json(redactPatientRow((req as any).sessionRole, pet));
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      if (!existingTenantDb && database && clinicId) {
        releaseTenantDb(clinicId);
      }
    }
  });

  app.get("/api/pets/:clinicId", async (req: Request, res: Response) => {
    const clinicId = String(req.params.clinicId);
    const existingTenantDb = (req as any).tenantDb;
    let database = existingTenantDb;

    try {
      if (!database) {
        database = await getTenantDb(clinicId);
      }

      const petsList = await database
        .select()
        .from(patients)
        .where(eq(patients.clinicId, clinicId));

      res.json(redactPatientRows((req as any).sessionRole, petsList));
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      if (!existingTenantDb && database) {
        releaseTenantDb(clinicId);
      }
    }
  });

  app.post("/api/pets", async (req: Request, res: Response) => {
    try {
      const database = (req as any).tenantDb ? (req as any).tenantDb : db;
      
      // Explicitly map only the fields we want to insert using CORRECT Drizzle field names
      const petData: any = {
        clinicId: req.body.clinicId || (req as any).clinicId,
        petName: req.body.petName || req.body.name,
        species: req.body.species,
        breed: req.body.breed,
        dob: req.body.dob || req.body.dateOfBirth,
        age: req.body.age,
        gender: req.body.gender || req.body.sex,
        weight: req.body.weight,
        weightUnit: req.body.weightUnit,
        color: req.body.color,
        microchipId: req.body.microchipId,
        neutered: req.body.neutered,
        ownerName: req.body.ownerName,
        ownerPhone: req.body.ownerPhone,
        ownerEmail: req.body.ownerEmail,
        ownerAddress: req.body.ownerAddress,
        ownerAddressStructured: req.body.ownerAddressStructured,
        emergencyContact: req.body.emergencyContact,
        assignedStaffId: req.body.assignedStaffId || 'default',
        registrationDate: req.body.registrationDate,
        clinic: req.body.clinic,
        photoUrl: req.body.photoUrl,
        medicalAlerts: req.body.medicalAlerts,
        allergies: req.body.allergies,
        chronicConditions: req.body.chronicConditions,
        behavioralWarnings: req.body.behavioralWarnings,
        vaccinated: req.body.vaccinated,
        dewormingLastDate: req.body.dewormingLastDate,
        dewormingNotes: req.body.dewormingNotes,
        insurance: req.body.insurance,
        isWalkIn: req.body.isWalkIn !== undefined ? req.body.isWalkIn : (req.body.is_walk_in !== undefined ? req.body.is_walk_in : false),
        status: req.body.status || 'active',
      };
      
      // If an ID is provided (e.g., for walk-in customers), use it
      if (req.body.id) {
        petData.id = req.body.id;
      }
      
      console.log('[POST /api/pets] Creating pet with data:', JSON.stringify(petData, null, 2));
      const inserted = await database.insert(patients).values(petData).returning();
      const pet = Array.isArray(inserted) ? inserted[0] : (inserted as any)[0];
      console.log('[POST /api/pets] Created pet:', JSON.stringify(pet, null, 2));
      
      // Log activity
      await logAdminActivity(
        petData.clinicId,
        'create',
        petData.clinicId || 'system',
        'patient',
        pet.id,
        `Created new patient: ${pet.petName} (${pet.species})`,
        req
      );
      
      res.json(pet);
    } catch (error) {
      console.error('[POST /api/pets] Error:', error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.put("/api/pets/:id", async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const database = (req as any).tenantDb ? (req as any).tenantDb : db;

      console.log('[PUT /api/pets/:id] Request body:', JSON.stringify(req.body, null, 2));
      console.log('[PUT /api/pets/:id] isWalkIn from body:', req.body.isWalkIn);
      console.log('[PUT /api/pets/:id] is_walk_in from body:', req.body.is_walk_in);

      // Explicitly map only the fields we want to update using CORRECT Drizzle field names
      const updateData: any = {
        petName: req.body.petName || req.body.name,
        species: req.body.species,
        breed: req.body.breed,
        dob: req.body.dob || req.body.dateOfBirth,
        age: req.body.age,
        gender: req.body.gender || req.body.sex,
        weight: req.body.weight,
        weightUnit: req.body.weightUnit,
        color: req.body.color,
        microchipId: req.body.microchipId,
        neutered: req.body.neutered,
        ownerName: req.body.ownerName,
        ownerPhone: req.body.ownerPhone,
        ownerEmail: req.body.ownerEmail,
        ownerAddress: req.body.ownerAddress,
        ownerAddressStructured: req.body.ownerAddressStructured,
        emergencyContact: req.body.emergencyContact,
        assignedStaffId: req.body.assignedStaffId,
        registrationDate: req.body.registrationDate,
        clinic: req.body.clinic,
        photoUrl: req.body.photoUrl,
        medicalAlerts: req.body.medicalAlerts,
        allergies: req.body.allergies,
        chronicConditions: req.body.chronicConditions,
        behavioralWarnings: req.body.behavioralWarnings,
        vaccinated: req.body.vaccinated,
        dewormingLastDate: req.body.dewormingLastDate,
        dewormingNotes: req.body.dewormingNotes,
        insurance: req.body.insurance,
        isWalkIn: req.body.isWalkIn !== undefined ? req.body.isWalkIn : (req.body.is_walk_in !== undefined ? req.body.is_walk_in : false),
        status: req.body.status || 'active',
        updatedAt: new Date().toISOString(),
      };

      console.log('[PUT /api/pets/:id] Final updateData:', JSON.stringify(updateData, null, 2));
      console.log('[PUT /api/pets/:id] updateData.isWalkIn:', updateData.isWalkIn);

      const result = await database
        .update(patients)
        .set(updateData)
        .where(eq(patients.id, id))
        .execute();

      console.log('[PUT /api/pets/:id] Update result:', result);
      console.log('[PUT /api/pets/:id] Update successful for patient:', id);

      // Log activity
      const clinicId = (req.query.clinicId as string) || (req as any).clinicId || (req.body?.clinicId as string);
      await logAdminActivity(
        clinicId,
        'update',
        clinicId || 'system',
        'patient',
        id,
        `Updated patient: ${updateData.petName}`,
        req
      );

      res.json({ success: true });
    } catch (error) {
      console.error('[PUT /api/pets/:id] Error:', error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.post("/api/pets/:id/archive", async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const clinicId = (req.query.clinicId as string) || (req as any).clinicId || (req.body?.clinicId as string);
      const existingTenantDb = (req as any).tenantDb;
      let database = existingTenantDb || db;

      if (!database && clinicId) {
        database = await getTenantDb(clinicId);
      }

      if (!clinicId) {
        return res.status(400).json({ error: "clinicId is required" });
      }

      const [patient] = await database.select().from(patients).where(eq(patients.id, id));
      if (!patient) return res.status(404).json({ error: "Patient not found" });

      const now = new Date().toISOString();

      const reminderIds: string[] = [];
      const appointmentIds: string[] = [];
      const vaccinationIds: string[] = [];
      const dewormingIds: string[] = [];
      const billIdsForCalendar: string[] = [];

      database.transaction((tx: any) => {
        // Phase B (FK enforcement): move every child row to its archived
        // table FIRST and delete the live patient LAST — the live children
        // still reference patients.id, so deleting the patient first
        // violates the FK. Within bills/prescriptions the archived parent
        // is inserted before its archived items (archived items reference
        // the archived parent) and live items are deleted before the
        // live parent.
        tx.insert(archivedPatients).values({ ...patient, status: "archived" }).run();

        const byPatient = (table: any) => and(eq(table.patientId, id), eq(table.clinicId, clinicId));

        const prescriptionsRows = tx.select().from(prescriptions).where(byPatient(prescriptions)).all();
        const prescriptionIds = prescriptionsRows.map((row: any) => row.id);
        if (prescriptionsRows.length) {
          tx.insert(archivedPrescriptions).values(prescriptionsRows.map((row: any) => ({ ...row, archivedAt: now }))).run();
        }
        if (prescriptionIds.length) {
          const items = tx.select().from(prescriptionItems).where(inArray(prescriptionItems.prescriptionId, prescriptionIds)).all();
          if (items.length) {
            tx.insert(archivedPrescriptionItems).values(items.map((row: any) => ({ ...row, archivedAt: now }))).run();
            tx.delete(prescriptionItems).where(inArray(prescriptionItems.prescriptionId, prescriptionIds)).run();
          }
        }
        if (prescriptionsRows.length) {
          tx.delete(prescriptions).where(byPatient(prescriptions)).run();
        }

        const appointmentsRows = tx.select().from(appointments).where(byPatient(appointments)).all();
        if (appointmentsRows.length) {
          appointmentIds.push(...appointmentsRows.map((row: any) => row.id));
          tx.insert(archivedAppointments).values(appointmentsRows.map((row: any) => ({ ...row, archivedAt: now }))).run();
          tx.delete(appointments).where(byPatient(appointments)).run();
        }

        const diagnosesRows = tx.select().from(diagnoses).where(byPatient(diagnoses)).all();
        if (diagnosesRows.length) {
          tx.insert(archivedDiagnoses).values(diagnosesRows.map((row: any) => ({ ...row, archivedAt: now }))).run();
          tx.delete(diagnoses).where(byPatient(diagnoses)).run();
        }

        const proceduresRows = tx.select().from(procedures).where(byPatient(procedures)).all();
        if (proceduresRows.length) {
          tx.insert(archivedProcedures).values(proceduresRows.map((row: any) => ({ ...row, archivedAt: now }))).run();
          tx.delete(procedures).where(byPatient(procedures)).run();
        }

        const vaccinationsRows = tx.select().from(vaccinations).where(byPatient(vaccinations)).all();
        if (vaccinationsRows.length) {
          vaccinationIds.push(...vaccinationsRows.map((row: any) => row.id));
          tx.insert(archivedVaccinations).values(vaccinationsRows.map((row: any) => ({ ...row, archivedAt: now }))).run();
          tx.delete(vaccinations).where(byPatient(vaccinations)).run();
        }

        const dewormingsRows = tx.select().from(dewormings).where(byPatient(dewormings)).all();
        if (dewormingsRows.length) {
          dewormingIds.push(...dewormingsRows.map((row: any) => row.id));
          tx.insert(archivedDewormings).values(dewormingsRows.map((row: any) => ({ ...row, archivedAt: now }))).run();
          tx.delete(dewormings).where(byPatient(dewormings)).run();
        }

        const billsRows = tx.select().from(bills).where(byPatient(bills)).all();
        const billIds = billsRows.map((row: any) => row.id);
        if (billsRows.length) {
          billIdsForCalendar.push(...billsRows.map((row: any) => row.id));
          tx.insert(archivedBills).values(billsRows.map((row: any) => ({ ...row, archivedAt: now }))).run();
        }
        if (billIds.length) {
          const items = tx.select().from(billItems).where(inArray(billItems.billId, billIds)).all();
          if (items.length) {
            tx.insert(archivedBillItems).values(items.map((row: any) => ({ ...row, archivedAt: now }))).run();
            tx.delete(billItems).where(inArray(billItems.billId, billIds)).run();
          }
        }
        if (billsRows.length) {
          tx.delete(bills).where(byPatient(bills)).run();
        }

        const estimatesRows = tx.select().from(estimates).where(byPatient(estimates)).all();
        if (estimatesRows.length) {
          tx.insert(archivedEstimates).values(estimatesRows.map((row: any) => ({ ...row, archivedAt: now }))).run();
          tx.delete(estimates).where(byPatient(estimates)).run();
        }

        const remindersRows = tx.select().from(reminders).where(byPatient(reminders)).all();
        if (remindersRows.length) {
          reminderIds.push(...remindersRows.map((row: any) => row.id));
          tx.delete(reminders).where(byPatient(reminders)).run();
        }

        tx.delete(archivedReminders).where(byPatient(archivedReminders)).run();

        // Live patient goes last (see note at the top of this transaction).
        tx.delete(patients).where(eq(patients.id, id)).run();
      });

      if (clinicId) {
        for (const reminderId of reminderIds) {
          try {
            await deleteReminderFromCalendar(database, clinicId, reminderId);
          } catch (error) {
            console.error("Failed to delete reminder from calendar:", error);
          }
        }
        for (const appointmentId of appointmentIds) {
          try {
            await deleteAppointmentFromCalendar(database, clinicId, appointmentId);
          } catch (error) {
            console.error("Failed to delete appointment from calendar:", error);
          }
        }
        for (const vaccinationId of vaccinationIds) {
          try {
            await deleteVaccinationFromCalendar(database, clinicId, vaccinationId);
          } catch (error) {
            console.error("Failed to delete vaccination from calendar:", error);
          }
        }
        for (const dewormingId of dewormingIds) {
          try {
            await deleteDewormingFromCalendar(database, clinicId, dewormingId);
          } catch (error) {
            console.error("Failed to delete deworming from calendar:", error);
          }
        }
        for (const billId of billIdsForCalendar) {
          try {
            await deleteBillFromCalendar(database, clinicId, billId);
          } catch (error) {
            console.error("Failed to delete bill from calendar:", error);
          }
        }
      }

      res.json({ success: true });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.get("/api/archived-pets/:clinicId", async (req: Request, res: Response) => {
    const clinicId = String(req.params.clinicId);
    const existingTenantDb = (req as any).tenantDb;
    let database = existingTenantDb;
    try {
      if (!database) database = await getTenantDb(clinicId);
      const list = await database.select().from(archivedPatients).where(eq(archivedPatients.clinicId, clinicId));
      res.json(redactPatientRows((req as any).sessionRole, list));
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      if (!existingTenantDb && database) releaseTenantDb(clinicId);
    }
  });

  app.post("/api/archived-pets/:id/restore", async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const clinicId = (req.query.clinicId as string) || (req as any).clinicId || (req.body?.clinicId as string);
      const existingTenantDb = (req as any).tenantDb;
      let database = existingTenantDb || db;

      if (!database && clinicId) {
        database = await getTenantDb(clinicId);
      }

      if (!clinicId) {
        return res.status(400).json({ error: "clinicId is required" });
      }

      const [archived] = await database.select().from(archivedPatients).where(eq(archivedPatients.id, id));
      if (!archived) return res.status(404).json({ error: "Archived patient not found" });

      const restoredAppointments: any[] = [];
      const restoredVaccinations: any[] = [];
      const restoredDewormings: any[] = [];
      const restoredBills: any[] = [];
      const restoredReminders: any[] = [];

      database.transaction((tx: any) => {
        tx.insert(patients).values({ ...archived, status: "active" }).run();

        const byPatient = (table: any) => and(eq(table.patientId, id), eq(table.clinicId, clinicId));

        const archivedPrescriptionsRows = tx.select().from(archivedPrescriptions).where(byPatient(archivedPrescriptions)).all();
        const prescriptionIds = archivedPrescriptionsRows.map((row: any) => row.id);
        if (archivedPrescriptionsRows.length) {
          tx.insert(prescriptions).values(archivedPrescriptionsRows.map(({ archivedAt, ...row }: any) => row)).run();
        }
        if (prescriptionIds.length) {
          const items = tx.select().from(archivedPrescriptionItems).where(inArray(archivedPrescriptionItems.prescriptionId, prescriptionIds)).all();
          if (items.length) {
            tx.insert(prescriptionItems).values(items.map(({ archivedAt, ...row }: any) => row)).run();
            tx.delete(archivedPrescriptionItems).where(inArray(archivedPrescriptionItems.prescriptionId, prescriptionIds)).run();
          }
        }
        if (archivedPrescriptionsRows.length) {
          tx.delete(archivedPrescriptions).where(byPatient(archivedPrescriptions)).run();
        }

        const archivedAppointmentsRows = tx.select().from(archivedAppointments).where(byPatient(archivedAppointments)).all();
        if (archivedAppointmentsRows.length) {
          const rows = archivedAppointmentsRows.map(({ archivedAt, ...row }: any) => row);
          restoredAppointments.push(...rows);
          tx.insert(appointments).values(rows).run();
          tx.delete(archivedAppointments).where(byPatient(archivedAppointments)).run();
        }

        const archivedDiagnosesRows = tx.select().from(archivedDiagnoses).where(byPatient(archivedDiagnoses)).all();
        if (archivedDiagnosesRows.length) {
          tx.insert(diagnoses).values(archivedDiagnosesRows.map(({ archivedAt, ...row }: any) => row)).run();
          tx.delete(archivedDiagnoses).where(byPatient(archivedDiagnoses)).run();
        }

        const archivedProceduresRows = tx.select().from(archivedProcedures).where(byPatient(archivedProcedures)).all();
        if (archivedProceduresRows.length) {
          tx.insert(procedures).values(archivedProceduresRows.map(({ archivedAt, ...row }: any) => row)).run();
          tx.delete(archivedProcedures).where(byPatient(archivedProcedures)).run();
        }

        const archivedVaccinationsRows = tx.select().from(archivedVaccinations).where(byPatient(archivedVaccinations)).all();
        if (archivedVaccinationsRows.length) {
          const rows = archivedVaccinationsRows.map(({ archivedAt, ...row }: any) => row);
          restoredVaccinations.push(...rows);
          tx.insert(vaccinations).values(rows).run();
          tx.delete(archivedVaccinations).where(byPatient(archivedVaccinations)).run();
        }

        const archivedDewormingsRows = tx.select().from(archivedDewormings).where(byPatient(archivedDewormings)).all();
        if (archivedDewormingsRows.length) {
          const rows = archivedDewormingsRows.map(({ archivedAt, ...row }: any) => row);
          restoredDewormings.push(...rows);
          tx.insert(dewormings).values(rows).run();
          tx.delete(archivedDewormings).where(byPatient(archivedDewormings)).run();
        }

        const archivedBillsRows = tx.select().from(archivedBills).where(byPatient(archivedBills)).all();
        const billIds = archivedBillsRows.map((row: any) => row.id);
        if (archivedBillsRows.length) {
          const rows = archivedBillsRows.map(({ archivedAt, ...row }: any) => row);
          restoredBills.push(...rows);
          tx.insert(bills).values(rows).run();
        }
        if (billIds.length) {
          const items = tx.select().from(archivedBillItems).where(inArray(archivedBillItems.billId, billIds)).all();
          if (items.length) {
            tx.insert(billItems).values(items.map(({ archivedAt, ...row }: any) => row)).run();
            tx.delete(archivedBillItems).where(inArray(archivedBillItems.billId, billIds)).run();
          }
        }
        if (archivedBillsRows.length) {
          tx.delete(archivedBills).where(byPatient(archivedBills)).run();
        }

        const archivedEstimatesRows = tx.select().from(archivedEstimates).where(byPatient(archivedEstimates)).all();
        if (archivedEstimatesRows.length) {
          tx.insert(estimates).values(archivedEstimatesRows.map(({ archivedAt, ...row }: any) => row)).run();
          tx.delete(archivedEstimates).where(byPatient(archivedEstimates)).run();
        }

        const archivedRemindersRows = tx.select().from(archivedReminders).where(byPatient(archivedReminders)).all();
        if (archivedRemindersRows.length) {
          const rows = archivedRemindersRows.map(({ archivedAt, ...row }: any) => row);
          restoredReminders.push(...rows);
          tx.insert(reminders).values(rows).run();
          tx.delete(archivedReminders).where(byPatient(archivedReminders)).run();
        }

        // Archived patient goes last: the archived bill/prescription
        // items still reference their archived parents until moved above.
        tx.delete(archivedPatients).where(eq(archivedPatients.id, id)).run();
      });

      if (clinicId) {
        for (const appointment of restoredAppointments) {
          try {
            await syncAppointmentToCalendar(database, clinicId, appointment);
          } catch (error) {
            console.error("Failed to sync appointment to calendar:", error);
          }
        }
        for (const vaccination of restoredVaccinations) {
          try {
            await syncVaccinationToCalendar(database, clinicId, vaccination);
          } catch (error) {
            console.error("Failed to sync vaccination to calendar:", error);
          }
        }
        for (const deworming of restoredDewormings) {
          try {
            await syncDewormingToCalendar(database, clinicId, deworming);
          } catch (error) {
            console.error("Failed to sync deworming to calendar:", error);
          }
        }
        for (const bill of restoredBills) {
          try {
            await syncBillToCalendar(database, clinicId, bill);
          } catch (error) {
            console.error("Failed to sync bill to calendar:", error);
          }
        }
        for (const reminder of restoredReminders) {
          try {
            await syncReminderToCalendar(database, clinicId, reminder);
          } catch (error) {
            console.error("Failed to sync reminder to calendar:", error);
          }
        }
      }

      res.json({ success: true });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  /**
   * ===============================
   * APPOINTMENTS
   * ===============================
   */

  app.get("/api/appointments/:clinicId", async (req: Request, res: Response) => {
    const clinicId = String(req.params.clinicId);
    const existingTenantDb = (req as any).tenantDb;
    let database = existingTenantDb;

    try {
      if (!database) {
        database = await getTenantDb(clinicId);
      }

      const appointmentsList = await database
        .select()
        .from(appointments)
        .where(eq(appointments.clinicId, clinicId));

      res.json(appointmentsList);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      if (!existingTenantDb && database) {
        releaseTenantDb(clinicId);
      }
    }
  });

  app.post("/api/appointments", async (req: Request, res: Response) => {
    try {
      const parseAppointmentDateTime = (value?: string | null) => {
        if (!value) return null;
        const raw = String(value).trim();
        const match = raw.match(/^(\d{4})-(\d{2})-(\d{2})[T\s](\d{2}):(\d{2})(?::(\d{2}))?/);
        if (!match) {
          const fallback = new Date(raw);
          return Number.isNaN(fallback.getTime()) ? null : fallback;
        }
        const [, y, m, d, hh, mm, ss] = match;
        return new Date(
          Number(y),
          Number(m) - 1,
          Number(d),
          Number(hh),
          Number(mm),
          Number(ss || "0")
        );
      };

      const body = req.body || {};
      const clinicId = body.clinicId || (req as any).clinicId;
      const patientId = body.patientId || body.petId;
      if (!clinicId || !patientId) {
        return res.status(400).json({ error: "Missing clinicId or patientId" });
      }

      const existingTenantDb = (req as any).tenantDb;
      let database = existingTenantDb;
      
      if (!database) {
        database = await getTenantDb(clinicId);
      }

      let scheduledAt: string | null = null;
      if (body.scheduledAt) {
        const parsed = parseAppointmentDateTime(body.scheduledAt);
        scheduledAt = parsed && !isNaN(parsed.getTime()) ? parsed.toISOString() : null;
      }
      const inserted = await database
        .insert(appointments)
        .values({
          clinicId,
          patientId,
          scheduledAt,
          type: body.type,
          assignedStaff: body.assignedStaff,
          notes: body.notes,
          status: body.status || "scheduled",
        })
        .returning();

      const appointment = Array.isArray(inserted) ? inserted[0] : (inserted as any)[0];
      try {
        await syncAppointmentToCalendar(database, clinicId, appointment);
      } catch (error) {
        console.error("Failed to sync appointment to calendar:", error);
      }
      
      // Log activity
      await logAdminActivity(
        clinicId,
        'create',
        clinicId || 'system',
        'appointment',
        appointment.id,
        `Created appointment for patient ${patientId} on ${scheduledAt || 'TBD'}`,
        req
      );
      
      res.json(appointment);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      const clinicId = req.body?.clinicId || (req as any).clinicId;
      const existingTenantDb = (req as any).tenantDb;
      if (clinicId && !existingTenantDb) {
        releaseTenantDb(clinicId);
      }
    }
  });

  app.delete("/api/appointments/:id", async (req: Request, res: Response) => {
    const { id } = req.params;
    const clinicId = (req.query.clinicId as string) || (req as any).clinicId || (req.body?.clinicId as string);
    const existingTenantDb = (req as any).tenantDb;
    let database = existingTenantDb;

    try {
      if (!database && clinicId) {
        database = await getTenantDb(clinicId);
      }

      if (clinicId) {
        await database.delete(appointments).where(and(eq(appointments.id, id), eq(appointments.clinicId, clinicId)));
      } else {
        await database.delete(appointments).where(eq(appointments.id, id));
      }

      if (clinicId) {
        try {
          await deleteAppointmentFromCalendar(database, clinicId, id);
        } catch (error) {
          console.error("Failed to delete appointment from calendar:", error);
        }
      }

      res.json({ success: true });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      if (!existingTenantDb && database && clinicId) {
        releaseTenantDb(clinicId);
      }
    }
  });

  app.put("/api/appointments/:id", async (req: Request, res: Response) => {
    const { id } = req.params;
    const body = req.body || {};
    const parseAppointmentDateTime = (value?: string | null) => {
      if (!value) return null;
      const raw = String(value).trim();
      const match = raw.match(/^(\d{4})-(\d{2})-(\d{2})[T\s](\d{2}):(\d{2})(?::(\d{2}))?/);
      if (!match) {
        const fallback = new Date(raw);
        return Number.isNaN(fallback.getTime()) ? null : fallback;
      }
      const [, y, m, d, hh, mm, ss] = match;
      return new Date(
        Number(y),
        Number(m) - 1,
        Number(d),
        Number(hh),
        Number(mm),
        Number(ss || "0")
      );
    };
    const clinicId = (req.query.clinicId as string) || (req as any).clinicId || (body.clinicId as string);
    const existingTenantDb = (req as any).tenantDb;
    let database = existingTenantDb;

    try {
      if (!database && clinicId) {
        database = await getTenantDb(clinicId);
      }

      const updates: any = {};
      if (body.patientId || body.petId) updates.patientId = body.patientId || body.petId;
      if (body.status) updates.status = body.status;
      if (body.type) updates.type = body.type;
      if (body.assignedStaff !== undefined) updates.assignedStaff = body.assignedStaff;
      if (body.notes !== undefined) updates.notes = body.notes;
      if (body.scheduledAt || (body.date && body.time)) {
        const raw = body.scheduledAt || `${body.date}T${body.time}:00`;
        const parsed = parseAppointmentDateTime(raw);
        updates.scheduledAt = parsed && !isNaN(parsed.getTime()) ? parsed.toISOString() : null;
      }

      if (clinicId) {
        await database.update(appointments).set(updates).where(and(eq(appointments.id, id), eq(appointments.clinicId, clinicId)));
      } else {
        await database.update(appointments).set(updates).where(eq(appointments.id, id));
      }

      if (clinicId) {
        const updated = await database
          .select()
          .from(appointments)
          .where(and(eq(appointments.id, id), eq(appointments.clinicId, clinicId)));
        const appointment = Array.isArray(updated) ? updated[0] : undefined;
        if (appointment) {
          try {
            await syncAppointmentToCalendar(database, clinicId, appointment);
          } catch (error) {
            console.error("Failed to sync appointment to calendar:", error);
          }
        }
      }

      res.json({ success: true });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      if (!existingTenantDb && database && clinicId) {
        releaseTenantDb(clinicId);
      }
    }
  });

  /**
   * ===============================
   * STAFF
   * ===============================
   */

  // Get all staff
  app.get("/api/staff", async (req: Request, res: Response) => {
    try {
      console.log("[API] GET /api/staff - Fetching all staff");
      
      // Use tenant DB if clinicId provided, otherwise use admin db
      const database = (req as any).tenantDb ? (req as any).tenantDb : db;
      const staffList = await database.select().from(staff);
      console.log(`[API] GET /api/staff - Success: ${staffList.length} staff found`);
      res.json(staffList);
    } catch (error) {
      console.error("[API] GET /api/staff - Error:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      
      // Return 500 with detailed error info (can be removed in production)
      res.status(500).json({ 
        error: "Internal server error", 
        message: errorMessage,
        type: "database_error"
      });
    }
  });

  // Get staff by clinic
  app.get("/api/staff/clinic/:clinicId", async (req: Request, res: Response) => {
    const { clinicId } = req.params;
    const existingTenantDb = (req as any).tenantDb;
    let database = existingTenantDb;

    try {
      if (!database) {
        database = await getTenantDb(clinicId);
      }

      const staffList = await database
        .select()
        .from(staff)
        .where(eq(staff.clinicId, clinicId));
      res.json(staffList);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      if (!existingTenantDb && database) {
        releaseTenantDb(clinicId);
      }
    }
  });

  // Create staff
  app.post("/api/staff", async (req: Request, res: Response) => {
    try {
      const clinicId =
        (req.body?.clinicId as string) ||
        (req as any).clinicId ||
        (req.query.clinicId as string);
      if (!clinicId) return res.status(400).json({ error: "Missing clinicId" });

      const existingTenantDb = (req as any).tenantDb;
      let database = existingTenantDb || db;
      if (!existingTenantDb) {
        database = await getTenantDb(clinicId);
      }

      const inserted = await database
        .insert(staff)
        .values(req.body)
        .returning();

      const newStaff = Array.isArray(inserted) ? inserted[0] : (inserted as any)[0];
      res.json(newStaff);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      const clinicId =
        (req.body?.clinicId as string) ||
        (req as any).clinicId ||
        (req.query.clinicId as string);
      const existingTenantDb = (req as any).tenantDb;
      if (clinicId && !existingTenantDb) {
        releaseTenantDb(clinicId);
      }
    }
  });

  // Update staff
  app.put("/api/staff/:id", async (req: Request, res: Response) => {
    const { id } = req.params;
    const clinicId =
      (req.body?.clinicId as string) ||
      (req as any).clinicId ||
      (req.query.clinicId as string);
    const existingTenantDb = (req as any).tenantDb;
    let database = existingTenantDb || db;

    try {
      if (!existingTenantDb) {
        if (!clinicId) return res.status(400).json({ error: "Missing clinicId" });
        database = await getTenantDb(clinicId);
      }

      const updates = { ...(req.body || {}) };
      delete (updates as any).clinicId;

      const whereClause = clinicId
        ? and(eq(staff.id, id), eq(staff.clinicId, clinicId))
        : eq(staff.id, id);

      const updated = await database.update(staff).set(updates).where(whereClause).returning();
      const staffMember = Array.isArray(updated) ? updated[0] : (updated as any)[0];
      if (!staffMember) return res.status(404).json({ error: "Staff not found" });
      res.json(staffMember);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      if (clinicId && !existingTenantDb) {
        releaseTenantDb(clinicId);
      }
    }
  });

  // Delete staff
  app.delete("/api/staff/:id", async (req: Request, res: Response) => {
    const { id } = req.params;
    const clinicId =
      (req.body?.clinicId as string) ||
      (req as any).clinicId ||
      (req.query.clinicId as string);
    const existingTenantDb = (req as any).tenantDb;
    let database = existingTenantDb || db;

    try {
      if (!existingTenantDb) {
        if (!clinicId) return res.status(400).json({ error: "Missing clinicId" });
        database = await getTenantDb(clinicId);
      }

      const whereClause = clinicId
        ? and(eq(staff.id, id), eq(staff.clinicId, clinicId))
        : eq(staff.id, id);

      const deleted = await database.delete(staff).where(whereClause).returning();
      const staffMember = Array.isArray(deleted) ? deleted[0] : (deleted as any)[0];
      if (!staffMember) return res.status(404).json({ error: "Staff not found" });
      res.json({ success: true, deleted: staffMember });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      if (clinicId && !existingTenantDb) {
        releaseTenantDb(clinicId);
      }
    }
  });

  /**
   * ===============================
   * INVENTORY ITEMS
   * ===============================
   */
  app.get("/api/inventory/:clinicId", async (req: Request, res: Response) => {
    const { clinicId } = req.params;
    const existingTenantDb = (req as any).tenantDb;
    let database = existingTenantDb;

    try {
      if (!database) {
        database = await getTenantDb(clinicId);
      }

      const items = await database
        .select()
        .from(inventoryItems)
        .where(eq(inventoryItems.clinicId, clinicId));
      res.json(items);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      if (!existingTenantDb && database) {
        releaseTenantDb(clinicId);
      }
    }
  });

  app.post("/api/inventory", async (req: Request, res: Response) => {
    try {
      const clinicId =
        (req.body?.clinicId as string) ||
        (req as any).clinicId ||
        (req.query.clinicId as string);
      if (!clinicId) return res.status(400).json({ error: "Missing clinicId" });

      const payload = { ...(req.body || {}), clinicId };
      const rawName = String(payload.name || "").trim();
      if (!rawName) return res.status(400).json({ error: "Missing item name" });

      const existingTenantDb = (req as any).tenantDb;
      let database = existingTenantDb || db;
      if (!existingTenantDb) {
        database = await getTenantDb(clinicId);
      }

      const existingItems = await database
        .select()
        .from(inventoryItems)
        .where(
          and(
            eq(inventoryItems.clinicId, clinicId),
            sql`lower(${inventoryItems.name}) = lower(${rawName})`,
          ),
        )
        .limit(1);

      const existingItem = existingItems[0];
      let item: any;

      if (existingItem) {
        const incomingQty = Number(payload.stockQty ?? payload.stock ?? 0);
        const existingQty = Number(existingItem.stockQty ?? 0);
        const nextQty = existingQty + (Number.isFinite(incomingQty) ? incomingQty : 0);
        const updated = await database
          .update(inventoryItems)
          .set({
            name: rawName,
            category: payload.category ?? existingItem.category,
            barcode: payload.barcode ?? existingItem.barcode,
            price: payload.price !== undefined ? toCents(payload.price, existingItem.price) : existingItem.price,
            stockQty: nextQty,
            minStock: payload.minStock ?? existingItem.minStock,
            type: payload.type ?? existingItem.type,
            isActive: payload.isActive ?? existingItem.isActive,
            updatedAt: new Date().toISOString(),
          })
          .where(and(eq(inventoryItems.id, existingItem.id), eq(inventoryItems.clinicId, clinicId)))
          .returning();

        item = Array.isArray(updated) ? updated[0] : (updated as any)[0];
      } else {
        const inserted = await database
          .insert(inventoryItems)
          .values({ ...payload, name: rawName, price: payload.price !== undefined ? toCents(payload.price, 0) : 0 })
          .returning();

        item = Array.isArray(inserted) ? inserted[0] : (inserted as any)[0];
      }
      if (clinicId) {
        try {
          await syncInventoryToCalendar(database, clinicId, item);
        } catch (error) {
          console.error("Failed to sync inventory to calendar:", error);
        }
      }
      res.json(item);
      if (!existingTenantDb) {
        releaseTenantDb(clinicId);
      }
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.put("/api/inventory/:id", async (req: Request, res: Response) => {
    try {
      const id = String(req.params.id);
      const clinicId =
        (req.body?.clinicId as string) ||
        (req as any).clinicId ||
        (req.query.clinicId as string);
      if (!clinicId) return res.status(400).json({ error: "Missing clinicId" });

      const existingTenantDb = (req as any).tenantDb;
      let database = existingTenantDb || db;
      if (!existingTenantDb) {
        database = await getTenantDb(clinicId);
      }

      const updated = await database
        .update(inventoryItems)
        .set({
          ...req.body,
          ...(req.body.price !== undefined ? { price: toCents(req.body.price, 0) } : {}),
          updatedAt: new Date().toISOString(),
        })
        .where(eq(inventoryItems.id, id))
        .returning();

      const item = Array.isArray(updated) ? updated[0] : (updated as any)[0];
      if (clinicId) {
        try {
          await syncInventoryToCalendar(database, clinicId, item);
        } catch (error) {
          console.error("Failed to sync inventory to calendar:", error);
        }
      }
      res.json(item);
      if (!existingTenantDb) {
        releaseTenantDb(clinicId);
      }
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.delete("/api/inventory/:id", async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const clinicId =
        (req.query.clinicId as string) ||
        (req as any).clinicId ||
        (req.body?.clinicId as string);
      if (!clinicId) return res.status(400).json({ error: "Missing clinicId" });

      const existingTenantDb = (req as any).tenantDb;
      let database = existingTenantDb || db;
      if (!existingTenantDb) {
        database = await getTenantDb(clinicId);
      }

      // Phase B (FK enforcement): bills, prescriptions, walk-in
      // documents, vaccinations and dewormings reference inventory items.
      // Refuse the delete instead of destroying history out from under
      // them (previously the delete silently succeeded under pg).
      const refs = (await database.all(sql`
        SELECT 'bill_items' AS src FROM bill_items WHERE inventory_item_id = ${id}
        UNION ALL SELECT 'prescription_items' FROM prescription_items WHERE inventory_item_id = ${id}
        UNION ALL SELECT 'archived_bill_items' FROM archived_bill_items WHERE inventory_item_id = ${id}
        UNION ALL SELECT 'archived_prescription_items' FROM archived_prescription_items WHERE inventory_item_id = ${id}
        UNION ALL SELECT 'walkin_invoice_items' FROM walkin_invoice_items WHERE inventory_item_id = ${id}
        UNION ALL SELECT 'walkin_estimate_items' FROM walkin_estimate_items WHERE inventory_item_id = ${id}
        UNION ALL SELECT 'vaccinations' FROM vaccinations WHERE vaccine_id = ${id}
        UNION ALL SELECT 'dewormings' FROM dewormings WHERE deworming_id = ${id}
        LIMIT 1
      `)) as any[];
      if (refs.length) {
        return res.status(409).json({ error: `Inventory item is used by ${refs[0].src} and cannot be deleted` });
      }
      const deleted = await database
        .delete(inventoryItems)
        .where(eq(inventoryItems.id, id))
        .returning();
      const item = Array.isArray(deleted) ? deleted[0] : (deleted as any)[0];
      if (!item) {
        if (!existingTenantDb) {
          releaseTenantDb(clinicId);
        }
        return res.status(404).json({ error: "Inventory item not found" });
      }
      if (clinicId) {
        try {
          await deleteInventoryFromCalendar(database, clinicId, id);
        } catch (error) {
          console.error("Failed to delete inventory from calendar:", error);
        }
      }
      if (!existingTenantDb) {
        releaseTenantDb(clinicId);
      }
      res.json({ success: true });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.post("/api/inventory/:id/decrement", async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const body = req.body || {};
      const clinicId = body.clinicId || (req as any).clinicId;
      const quantity = Number(body.quantity || 0);

      if (!clinicId) {
        return res.status(400).json({ error: "Missing clinicId" });
      }

      const existingTenantDb = (req as any).tenantDb;
      let database = existingTenantDb;
      if (!database) {
        database = await getTenantDb(clinicId);
      }

      const updated = await database
        .update(inventoryItems)
        .set({
          stockQty: sql`max(${inventoryItems.stockQty} - ${quantity}, 0)`,
          updatedAt: new Date().toISOString(),
        })
        .where(and(eq(inventoryItems.id, id), eq(inventoryItems.clinicId, clinicId)))
        .returning();

      const item = Array.isArray(updated) ? updated[0] : (updated as any)[0];
      if (!item) {
        return res.status(404).json({ error: "Inventory item not found" });
      }
      res.json(item);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  /**
   * ===============================
   * PRESCRIPTIONS
   * ===============================
   */
  app.get("/api/prescriptions/:clinicId", async (req: Request, res: Response) => {
    const clinicId = String(req.params.clinicId);
    const existingTenantDb = (req as any).tenantDb;
    let database = existingTenantDb;

    try {
      if (!database) {
        database = await getTenantDb(clinicId);
      }

      const list = await database
        .select()
        .from(prescriptions)
        .where(eq(prescriptions.clinicId, clinicId));
      res.json(redactClinicalRows((req as any).sessionRole, "prescriptions", list));
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      if (!existingTenantDb && database) {
        releaseTenantDb(clinicId);
      }
    }
  });

  app.post("/api/prescriptions", async (req: Request, res: Response) => {
    try {
      const body = req.body || {};
      const clinicId = body.clinicId || (req as any).clinicId;
      const patientId = body.patientId || body.petId;
      const staffId = body.staffId || body.prescribedBy;
      const meds = Array.isArray(body.medications) ? body.medications : [];
      const firstMed = meds[0] || {};
      const medicineName = body.medicineName || body.medicine || firstMed.name || "Prescription";
      const dosage = body.dosage || firstMed.dosage || firstMed.strength || null;
      const frequency = body.frequency || firstMed.frequency || null;
      const duration = body.duration || (firstMed.durationDays ? `${firstMed.durationDays} days` : null);
      const medications = Array.isArray(body.medications) ? body.medications : undefined;
      const prescriptionDate = body.date || body.prescriptionDate || null;
      const status = body.status || null;
      if (!clinicId || !patientId || !staffId) {
        return res.status(400).json({ error: "Missing clinicId, patientId, or staffId" });
      }

      const existingTenantDb = (req as any).tenantDb;
      let database = existingTenantDb || db;
      if (!existingTenantDb) {
        database = await getTenantDb(clinicId);
      }

      const inserted = await database
        .insert(prescriptions)
        .values({
          clinicId,
          patientId,
          medicineName,
          dosage,
          frequency,
          duration,
          staffId,
          date: prescriptionDate,
          status,
          medications,
          diagnosis: body.diagnosis || body.linkedDiagnosisId || null,
          notes: body.notes || body.instructions || null,
        })
        .returning();

      const prescription = Array.isArray(inserted) ? inserted[0] : (inserted as any)[0];
      res.json(prescription);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      const clinicId = String(req.body?.clinicId || (req as any).clinicId || "");
      const existingTenantDb = (req as any).tenantDb;
      if (clinicId && !existingTenantDb) {
        releaseTenantDb(clinicId);
      }
    }
  });

  app.put("/api/prescriptions/:id", async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const body = req.body || {};
      const clinicId = body.clinicId || (req as any).clinicId;
      const patientId = body.patientId || body.petId;
      const staffId = body.staffId || body.prescribedBy;
      const meds = Array.isArray(body.medications) ? body.medications : [];
      const firstMed = meds[0] || {};
      const medicineName = body.medicineName || body.medicine || firstMed.name || "Prescription";
      const dosage = body.dosage || firstMed.dosage || firstMed.strength || null;
      const frequency = body.frequency || firstMed.frequency || null;
      const duration = body.duration || (firstMed.durationDays ? `${firstMed.durationDays} days` : null);
      const medications = Array.isArray(body.medications) ? body.medications : undefined;
      const prescriptionDate = body.date || body.prescriptionDate || null;
      const status = body.status || null;

      if (!clinicId) {
        return res.status(400).json({ error: "Missing clinicId" });
      }

      const existingTenantDb = (req as any).tenantDb;
      let database = existingTenantDb;

      if (!database) {
        database = await getTenantDb(clinicId);
      }

      const updates: any = {
        clinicId,
        medicineName,
        dosage,
        frequency,
        duration,
        date: prescriptionDate,
        status,
        medications,
        diagnosis: body.diagnosis || body.linkedDiagnosisId || null,
        notes: body.notes || body.instructions || null,
      };

      if (patientId) updates.patientId = patientId;
      if (staffId) updates.staffId = staffId;

      const updated = await database
        .update(prescriptions)
        .set(updates)
        .where(eq(prescriptions.id, id))
        .returning();

      const prescription = Array.isArray(updated) ? updated[0] : (updated as any)[0];
      res.json(prescription || { success: true });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      const clinicId = String(req.body?.clinicId || (req as any).clinicId || "");
      const existingTenantDb = (req as any).tenantDb;
      if (clinicId && !existingTenantDb) {
        releaseTenantDb(clinicId);
      }
    }
  });

  app.delete("/api/prescriptions/:id", async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const clinicId = String(req.query.clinicId || (req as any).clinicId || "");
      if (!clinicId) {
        return res.status(400).json({ error: "Missing clinicId" });
      }

      const existingTenantDb = (req as any).tenantDb;
      let database = existingTenantDb;

      if (!database) {
        database = await getTenantDb(clinicId);
      }

      // Phase B (FK enforcement): prescription_items references this
      // prescription — delete the items first.
      await database.delete(prescriptionItems).where(eq(prescriptionItems.prescriptionId, id));
      await database
        .delete(prescriptions)
        .where(eq(prescriptions.id, id));
      res.json({ success: true });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      const clinicId = String(req.query.clinicId || (req as any).clinicId || "");
      const existingTenantDb = (req as any).tenantDb;
      if (clinicId && !existingTenantDb) {
        releaseTenantDb(clinicId);
      }
    }
  });

  /**
   * ===============================
   * BILLS
   * ===============================
   */
  app.get("/api/bills/:clinicId", async (req: Request, res: Response) => {
    const clinicId = String(req.params.clinicId);
    const existingTenantDb = (req as any).tenantDb;
    let database = existingTenantDb;

    try {
      if (!database) {
        database = await getTenantDb(clinicId);
      }


      const list = await database
        .select()
        .from(bills)
        .where(eq(bills.clinicId, clinicId));
      if (!list.length) {
        res.json(list);
        return;
      }

      const billIds = list.map((row: any) => row.id);
      const itemsRows = await database
        .select()
        .from(billItems)
        .where(inArray(billItems.billId, billIds));

      const itemsByBillId = new Map<string, any[]>();
      for (const row of itemsRows) {
        const mapped = mapBillItemsRows([row])[0];
        if (!itemsByBillId.has(row.billId)) itemsByBillId.set(row.billId, []);
        itemsByBillId.get(row.billId)!.push(mapped);
      }

      res.json(
        redactMoneyRows(
          (req as any).sessionRole,
          list.map((bill: any) => ({
            ...bill,
            items: itemsByBillId.get(bill.id) || [],
          })),
        ),
      );
    } catch (error: any) {
      console.error("[GET /api/bills] Error for clinicId:", clinicId);
      console.error("[GET /api/bills] Error message:", error?.message);
      console.error("[GET /api/bills] Error code:", error?.code);
      console.error("[GET /api/bills] Full error:", error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      if (!existingTenantDb && database) {
        releaseTenantDb(clinicId);
      }
    }
  });

  app.post("/api/bills", async (req: Request, res: Response) => {
    try {
      const body = req.body || {};
      const resolvedClinicId = body.clinicId || (req as any).clinicId;
      if (!resolvedClinicId) {
        return res.status(400).json({ error: "Missing clinicId" });
      }

      const existingTenantDb = (req as any).tenantDb;
      let database = existingTenantDb || db;
      if (!existingTenantDb) {
        database = await getTenantDb(resolvedClinicId);
      }
      await ensureBillingInsuranceColumns(database);

      const resolvedPatientId =
        body.patientId ||
        body.petId ||
        body.patient?.id ||
        body.pet?.id ||
        body.patient_id ||
        body.pet_id ||
        "unknown";
      // Phase B: money is INTEGER cents — the client sends decimals, so
      // convert at this boundary and compute in integer cents.
      const subtotal = toCents(body.subtotal, toCents(body.total, 0));
      const discount = toCents(body.discount, toCents(body.discountAmount, 0));
      const discountPercent = toPctHundredths(body.discountPercent, 0);
      const taxPercent = toPctHundredths(body.taxPercent, 0);
      const tax = toCents(body.tax, Math.max(0, Math.round(((subtotal - discount) * taxPercent) / 10000)));
      const total = toCents(body.total, Math.max(0, subtotal - discount + tax));
      const incomingStatus = body.status || body.paymentStatus;


      const normalizedBill = {
        clinicId: resolvedClinicId,
        patientId: resolvedPatientId,
        // Desktop fix: the clinic-001 raw-SQL path defaults staffId to
        // "unknown", but this generic path (used by every other clinic id,
        // including the desktop owner's UUID and clinic-demo) passed
        // undefined and violated the bills.staff_id NOT NULL constraint.
        staffId: body.staffId || body.responsibleStaffId || body.responsible || body.staff || "unknown",
        subtotal,
        discount,
        discountPercent,
        tax,
        taxPercent,
        total,
        billable: body.billable ?? true,
        pdfUrl: body.pdfUrl,
        status: body.status || body.paymentStatus || (toCents(body.paidAmount, 0) > 0 ? "paid" : undefined),
        paidAmount: body.paidAmount !== undefined ? toCents(body.paidAmount, 0) : undefined,
        balanceAmount: body.balanceAmount !== undefined ? toCents(body.balanceAmount, 0) : undefined,
        ref: body.ref,
        date: body.date,
        time: body.time,
        notes: body.notes,
        paymentMode: body.paymentMode,
        isInsuranceClaim: Boolean(body.isInsuranceClaim),
        insurancePolicyId: body.insurancePolicyId,
        insuranceProviderName: body.insuranceProviderName,
        insuranceCoveragePercent: body.insuranceCoveragePercent !== undefined ? toPctHundredths(body.insuranceCoveragePercent, 0) : undefined,
        insuranceClaimAmount: body.insuranceClaimAmount !== undefined ? toCents(body.insuranceClaimAmount, 0) : undefined,
      };

      const inserted = await database
        .insert(bills)
        .values(normalizedBill)
        .returning();

      const bill = Array.isArray(inserted) ? inserted[0] : (inserted as any)[0];
      const items = normalizeItems(body.items);
      const billItemRows = bill?.id ? buildBillItemRows(bill.id, items) : [];
      const resolvedBillItemRows = bill?.id
        ? await resolveInventoryItemIds(database, resolvedClinicId, billItemRows as any)
        : [];
      if (bill?.id && resolvedBillItemRows.length) {
        await database.insert(billItems).values(resolvedBillItemRows as any);
      }
      if (bill) {
        bill.items = items;
      }
      try {
        await syncBillToCalendar(database, resolvedClinicId, bill);
      } catch (error) {
        console.error("Failed to sync bill to calendar:", error);
      }
      if (isStockDecrementStatus(incomingStatus)) {
        try {
          await decrementInventoryForBillItems(database, resolvedClinicId, body.items);
        } catch (error) {
          console.error("Failed to decrement inventory for paid bill:", error);
        }
      }
      res.json(redactMoneyRow((req as any).sessionRole, bill));
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      const clinicId = String(req.body?.clinicId || (req as any).clinicId || "");
      const existingTenantDb = (req as any).tenantDb;
      if (clinicId && !existingTenantDb) {
        releaseTenantDb(clinicId);
      }
    }
  });

  app.put("/api/bills/:id", async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const body = req.body || {};
      const resolvedClinicId = body.clinicId || (req as any).clinicId;
      if (!resolvedClinicId) {
        return res.status(400).json({ error: "Missing clinicId" });
      }

      const existingTenantDb = (req as any).tenantDb;
      let database = existingTenantDb || db;
      if (!existingTenantDb) {
        database = await getTenantDb(resolvedClinicId);
      }
      await ensureBillingInsuranceColumns(database);

      const resolvedPatientId =
        body.patientId ||
        body.petId ||
        body.patient?.id ||
        body.pet?.id ||
        body.patient_id ||
        body.pet_id;
      // Phase B: money is INTEGER cents — see POST /api/bills.
      const subtotal = toCents(body.subtotal, undefined as any);
      const discount = toCents(body.discount, toCents(body.discountAmount, undefined as any));
      const discountPercent = toPctHundredths(body.discountPercent, undefined as any);
      const taxPercent = toPctHundredths(body.taxPercent, 0);
      const tax = body.tax !== undefined
        ? toCents(body.tax, 0)
        : (subtotal !== undefined && discount !== undefined
          ? Math.max(0, Math.round(((subtotal - discount) * taxPercent) / 10000))
          : undefined);
      const total = toCents(body.total, undefined as any);
      const incomingStatus = body.status || body.paymentStatus;
      let priorStatus: any = undefined;

      if (isStockDecrementStatus(incomingStatus)) {
        try {
          const priorRows = await database
            .select({ status: bills.status })
            .from(bills)
            .where(eq(bills.id, id));
          priorStatus = Array.isArray(priorRows) ? priorRows[0]?.status : (priorRows as any)?.status;
        } catch (error) {
          console.error("Failed to load existing bill status:", error);
        }
      }
      const shouldDecrement = isStockDecrementStatus(incomingStatus) && !isStockDecrementStatus(priorStatus);


      const updates: any = {
        clinicId: resolvedClinicId,
        patientId: resolvedPatientId,
        staffId: body.staffId || body.responsibleStaffId || body.responsible || body.staff,
        subtotal,
        discount,
        discountPercent,
        tax,
        taxPercent: body.taxPercent !== undefined ? taxPercent : undefined,
        total,
        billable: body.billable,
        pdfUrl: body.pdfUrl,
        status: body.status || body.paymentStatus,
        paidAmount: body.paidAmount !== undefined ? toCents(body.paidAmount, 0) : undefined,
        balanceAmount: body.balanceAmount !== undefined ? toCents(body.balanceAmount, 0) : undefined,
        ref: body.ref,
        date: body.date,
        time: body.time,
        notes: body.notes,
        paymentMode: body.paymentMode,
        isInsuranceClaim: body.isInsuranceClaim,
        insurancePolicyId: body.insurancePolicyId,
        insuranceProviderName: body.insuranceProviderName,
        insuranceCoveragePercent: body.insuranceCoveragePercent !== undefined ? toPctHundredths(body.insuranceCoveragePercent, 0) : undefined,
        insuranceClaimAmount: body.insuranceClaimAmount !== undefined ? toCents(body.insuranceClaimAmount, 0) : undefined,
      };

      Object.keys(updates).forEach((key) => updates[key] === undefined && delete updates[key]);

      const updated = await database
        .update(bills)
        .set(updates)
        .where(eq(bills.id, id))
        .returning();

      const bill = Array.isArray(updated) ? updated[0] : (updated as any)[0];
      if (!bill) {
        return res.status(404).json({ error: "Bill not found" });
      }
      let itemsForResponse: any[] | undefined;

      if (body.items !== undefined && bill?.id) {
        const normalizedItems = normalizeItems(body.items);
        await database.delete(billItems).where(eq(billItems.billId, bill.id));
        const billItemRows = buildBillItemRows(bill.id, normalizedItems);
        const resolvedBillItemRows = await resolveInventoryItemIds(database, resolvedClinicId, billItemRows as any);
        if (resolvedBillItemRows.length) {
          await database.insert(billItems).values(resolvedBillItemRows as any);
        }
        itemsForResponse = normalizedItems;
      } else if (bill?.id) {
        const rows = await database
          .select()
          .from(billItems)
          .where(eq(billItems.billId, bill.id));
        itemsForResponse = mapBillItemsRows(rows);
      }

      if (bill && itemsForResponse) {
        bill.items = itemsForResponse;
      }
      try {
        await syncBillToCalendar(database, resolvedClinicId, bill);
      } catch (error) {
        console.error("Failed to sync bill to calendar:", error);
      }
      if (shouldDecrement) {
        try {
          await decrementInventoryForBillItems(database, resolvedClinicId, body.items);
        } catch (error) {
          console.error("Failed to decrement inventory for paid bill:", error);
        }
      }
      res.json(redactMoneyRow((req as any).sessionRole, bill));
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      const clinicId = String(req.body?.clinicId || (req as any).clinicId || "");
      const existingTenantDb = (req as any).tenantDb;
      if (clinicId && !existingTenantDb) {
        releaseTenantDb(clinicId);
      }
    }
  });

  app.post("/api/bills/:id/archive", async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const clinicId = (req.query.clinicId as string) || (req as any).clinicId || (req.body?.clinicId as string);
      const existingTenantDb = (req as any).tenantDb;
      let database = existingTenantDb || db;

      if (!database && clinicId) {
        database = await getTenantDb(clinicId);
      }

      const [bill] = await database.select().from(bills).where(eq(bills.id, id));
      if (!bill) return res.status(404).json({ error: "Bill not found" });

      // Phase B (FK enforcement): move the bill's items to
      // archived_bill_items BEFORE deleting the live bill — bill_items
      // references bills.id, and archived_bill_items references
      // archived_bills.id.
      database.transaction((tx: any) => {
        tx.insert(archivedBills).values({ ...bill, archivedAt: new Date().toISOString() }).run();
        const items = tx.select().from(billItems).where(eq(billItems.billId, id)).all();
        if (items.length) {
          tx.insert(archivedBillItems).values(items.map((row: any) => ({ ...row, archivedAt: new Date().toISOString() }))).run();
          tx.delete(billItems).where(eq(billItems.billId, id)).run();
        }
        tx.delete(bills).where(eq(bills.id, id)).run();
      });

      if (clinicId) {
        try {
          await deleteBillFromCalendar(database, clinicId, id);
        } catch (error) {
          console.error("Failed to delete bill from calendar:", error);
        }
      }

      res.json({ success: true });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.delete("/api/bills/:id", async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const clinicId = (req.query.clinicId as string) || (req as any).clinicId || (req.body?.clinicId as string);
      const existingTenantDb = (req as any).tenantDb;
      let database = existingTenantDb;

      if (!database && clinicId) {
        database = await getTenantDb(clinicId);
      }

      const [bill] = await database.select().from(bills).where(eq(bills.id, id));
      if (!bill) return res.status(404).json({ error: "Bill not found" });

      // Phase B (FK enforcement): move the bill's items to
      // archived_bill_items BEFORE deleting the live bill — bill_items
      // references bills.id, and archived_bill_items references
      // archived_bills.id.
      database.transaction((tx: any) => {
        tx.insert(archivedBills).values({ ...bill, archivedAt: new Date().toISOString() }).run();
        const items = tx.select().from(billItems).where(eq(billItems.billId, id)).all();
        if (items.length) {
          tx.insert(archivedBillItems).values(items.map((row: any) => ({ ...row, archivedAt: new Date().toISOString() }))).run();
          tx.delete(billItems).where(eq(billItems.billId, id)).run();
        }
        tx.delete(bills).where(eq(bills.id, id)).run();
      });

      if (clinicId) {
        try {
          await deleteBillFromCalendar(database, clinicId, id);
        } catch (error) {
          console.error("Failed to delete bill from calendar:", error);
        }
      }

      res.json({ success: true });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.get("/api/archived-bills/:clinicId", async (req: Request, res: Response) => {
    const clinicId = String(req.params.clinicId);
    const existingTenantDb = (req as any).tenantDb;
    let database = existingTenantDb;

    try {
      if (!database) {
        database = await getTenantDb(clinicId);
      }

      const list = await database
        .select()
        .from(archivedBills)
        .where(eq(archivedBills.clinicId, clinicId));
      res.json(redactMoneyRows((req as any).sessionRole, list));
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      if (!existingTenantDb && database) {
        releaseTenantDb(clinicId);
      }
    }
  });

  app.post("/api/archived-bills/:id/restore", async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const clinicId = (req.query.clinicId as string) || (req as any).clinicId || (req.body?.clinicId as string);
      const existingTenantDb = (req as any).tenantDb;
      let database = existingTenantDb;

      if (!database && clinicId) {
        database = await getTenantDb(clinicId);
      }

      const [archived] = await database.select().from(archivedBills).where(eq(archivedBills.id, id));
      if (!archived) return res.status(404).json({ error: "Archived bill not found" });

      // Phase B (FK enforcement): move archived items to bill_items
      // BEFORE deleting the archived bill (archived_bill_items references
      // it), and strip archivedAt (bills has no such column).
      const { archivedAt: _archivedAt, ...liveBill } = archived as any;
      database.transaction((tx: any) => {
        tx.insert(bills).values(liveBill).run();
        const items = tx.select().from(archivedBillItems).where(eq(archivedBillItems.billId, id)).all();
        if (items.length) {
          tx.insert(billItems).values(items.map(({ archivedAt: _a, ...row }: any) => row)).run();
          tx.delete(archivedBillItems).where(eq(archivedBillItems.billId, id)).run();
        }
        tx.delete(archivedBills).where(eq(archivedBills.id, id)).run();
      });

      res.json({ success: true });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  /**
   * ===============================
   * VACCINATIONS
   * ===============================
   */
  app.get("/api/vaccinations/:clinicId", async (req: Request, res: Response) => {
    const clinicId = String(req.params.clinicId);
    const existingTenantDb = (req as any).tenantDb;
    let database = existingTenantDb;

    try {
      if (!database) {
        database = await getTenantDb(clinicId);
      }

      const list = await database
        .select()
        .from(vaccinations)
        .where(eq(vaccinations.clinicId, clinicId));
      res.json(redactClinicalRows((req as any).sessionRole, "vaccinations", list));
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      if (!existingTenantDb && database) {
        releaseTenantDb(clinicId);
      }
    }
  });

  app.post("/api/vaccinations", async (req: Request, res: Response) => {
    try {
      const body = req.body || {};
      const resolvedClinicId = body.clinicId || (req as any).clinicId;
      if (!resolvedClinicId) {
        return res.status(400).json({ error: "Missing clinicId" });
      }

      const existingTenantDb = (req as any).tenantDb;
      let database = existingTenantDb || db;
      if (!existingTenantDb) {
        database = await getTenantDb(resolvedClinicId);
      }

      const resolvedPatientId =
        body.patientId ||
        body.petId ||
        body.patient?.id ||
        body.pet?.id ||
        body.patient_id ||
        body.pet_id ||
        "unknown";

      const firstItem = Array.isArray(body.items) ? body.items[0] : undefined;
      const vaccineName =
        body.vaccineName ||
        body.vaccine?.name ||
        firstItem?.vaccineName ||
        firstItem?.name ||
        "Vaccine";

      const toNumber = (value: any, fallback = 0) => {
        const num = Number(value);
        return Number.isFinite(num) ? num : fallback;
      };

      const normalizedVaccination = {
        clinicId: resolvedClinicId,
        patientId: resolvedPatientId,
        staffId: body.staffId || body.adminBy || body.administeredBy || body.staff,
        vaccineId: body.vaccineId || firstItem?.vaccineId || firstItem?.id,
        vaccineName,
        category: body.category,
        adminDate: body.adminDate || body.administeredDate || body.date,
        batch: body.batch || body.batchNumber,
        expiryDate: body.expiryDate,
        injectionSite: body.injectionSite,
        notes: body.notes,
        nextDueDate: body.nextDueDate,
        reminderEnabled: body.reminderEnabled,
        reminderInterval: body.reminderInterval || body.interval,
        customInterval: body.customInterval || body.custom_interval,
        billable: body.billable,
        cost: toCents(body.cost, toCents(firstItem?.cost, 0)),
        adminFee: toCents(body.adminFee, 0),
        total: toCents(body.total, 0),
        quantity: toNumber(body.quantity, 0),
        billRef: body.billRef || body.bill_ref,
        status: body.status || body.paymentStatus,
        items: Array.isArray(body.items) ? body.items : undefined,
      };

      const inserted = await database
        .insert(vaccinations)
        .values(normalizedVaccination)
        .returning();

      const vax = Array.isArray(inserted) ? inserted[0] : (inserted as any)[0];
      try {
        await syncVaccinationToCalendar(database, resolvedClinicId, vax);
      } catch (error) {
        console.error("Failed to sync vaccination to calendar:", error);
      }
      res.json(vax);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      const clinicId = String(req.body?.clinicId || (req as any).clinicId || "");
      const existingTenantDb = (req as any).tenantDb;
      if (clinicId && !existingTenantDb) {
        releaseTenantDb(clinicId);
      }
    }
  });

  app.put("/api/vaccinations/:id", async (req: Request, res: Response) => {
    try {
      const id = String(req.params.id);
      const body = req.body || {};
      const resolvedClinicId = body.clinicId || (req as any).clinicId;
      if (!resolvedClinicId) {
        return res.status(400).json({ error: "Missing clinicId" });
      }

      const existingTenantDb = (req as any).tenantDb;
      let database = existingTenantDb || db;
      if (!existingTenantDb) {
        database = await getTenantDb(resolvedClinicId);
      }

      const resolvedPatientId =
        body.patientId ||
        body.petId ||
        body.patient?.id ||
        body.pet?.id ||
        body.patient_id ||
        body.pet_id;

      const firstItem = Array.isArray(body.items) ? body.items[0] : undefined;
      const vaccineName =
        body.vaccineName ||
        body.vaccine?.name ||
        firstItem?.vaccineName ||
        firstItem?.name;

      const toNumber = (value: any, fallback = 0) => {
        const num = Number(value);
        return Number.isFinite(num) ? num : fallback;
      };

      const updates: any = {
        clinicId: resolvedClinicId,
        patientId: resolvedPatientId,
        staffId: body.staffId || body.adminBy || body.administeredBy || body.staff,
        vaccineId: body.vaccineId || firstItem?.vaccineId || firstItem?.id,
        vaccineName,
        category: body.category,
        adminDate: body.adminDate || body.administeredDate || body.date,
        batch: body.batch || body.batchNumber,
        expiryDate: body.expiryDate,
        injectionSite: body.injectionSite,
        notes: body.notes,
        nextDueDate: body.nextDueDate,
        reminderEnabled: body.reminderEnabled,
        reminderInterval: body.reminderInterval || body.interval,
        customInterval: body.customInterval || body.custom_interval,
        billable: body.billable,
        cost: body.cost !== undefined ? toCents(body.cost, 0) : undefined,
        adminFee: body.adminFee !== undefined ? toCents(body.adminFee, 0) : undefined,
        total: body.total !== undefined ? toCents(body.total, 0) : undefined,
        quantity: body.quantity !== undefined ? toNumber(body.quantity, 0) : undefined,
        billRef: body.billRef || body.bill_ref,
        status: body.status,
        items: Array.isArray(body.items) ? body.items : undefined,
      };

      Object.keys(updates).forEach((key) => updates[key] === undefined && delete updates[key]);

      const updated = await database
        .update(vaccinations)
        .set(updates)
        .where(eq(vaccinations.id, id))
        .returning();

      const vax = Array.isArray(updated) ? updated[0] : (updated as any)[0];
      try {
        await syncVaccinationToCalendar(database, resolvedClinicId, vax);
      } catch (error) {
        console.error("Failed to sync vaccination to calendar:", error);
      }
      res.json(vax);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      const clinicId = String(req.body?.clinicId || (req as any).clinicId || "");
      const existingTenantDb = (req as any).tenantDb;
      if (clinicId && !existingTenantDb) {
        releaseTenantDb(clinicId);
      }
    }
  });

  app.delete("/api/vaccinations/:id", async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const clinicId =
        (req.query.clinicId as string) ||
        (req as any).clinicId ||
        (req.body?.clinicId as string);
      if (!clinicId) {
        return res.status(400).json({ error: "Missing clinicId" });
      }

      const existingTenantDb = (req as any).tenantDb;
      let database = existingTenantDb || db;
      if (!existingTenantDb) {
        database = await getTenantDb(clinicId);
      }

      await database.delete(vaccinations).where(eq(vaccinations.id, id));
      if (clinicId) {
        try {
          await deleteVaccinationFromCalendar(database, clinicId, id);
        } catch (error) {
          console.error("Failed to delete vaccination from calendar:", error);
        }
      }
      res.json({ success: true });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      const clinicId = String(req.query?.clinicId || (req as any).clinicId || (req.body?.clinicId as string) || "");
      const existingTenantDb = (req as any).tenantDb;
      if (clinicId && !existingTenantDb) {
        releaseTenantDb(clinicId);
      }
    }
  });

  /**
   * ===============================
   * DEWORMINGS
   * ===============================
   */
  app.get("/api/dewormings/:clinicId", async (req: Request, res: Response) => {
    const { clinicId } = req.params;
    const existingTenantDb = (req as any).tenantDb;
    let database = existingTenantDb;

    try {
      if (!database) {
        database = await getTenantDb(clinicId);
      }

      const list = await database
        .select()
        .from(dewormings)
        .where(eq(dewormings.clinicId, clinicId));
      res.json(redactClinicalRows((req as any).sessionRole, "dewormings", list));
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      if (!existingTenantDb && database) {
        releaseTenantDb(clinicId);
      }
    }
  });

  app.post("/api/dewormings", async (req: Request, res: Response) => {
    try {
      const body = req.body || {};
      const resolvedClinicId = body.clinicId || (req as any).clinicId;
      if (!resolvedClinicId) {
        return res.status(400).json({ error: "Missing clinicId" });
      }

      const existingTenantDb = (req as any).tenantDb;
      let database = existingTenantDb || db;
      if (!existingTenantDb) {
        database = await getTenantDb(resolvedClinicId);
      }

      const resolvedPatientId =
        body.patientId ||
        body.petId ||
        body.patient?.id ||
        body.pet?.id ||
        body.patient_id ||
        body.pet_id;

      const firstItem = Array.isArray(body.items) ? body.items[0] : undefined;
      const dewormingName =
        body.dewormingName ||
        body.deworming?.name ||
        body.productName ||
        firstItem?.productName ||
        firstItem?.dewormingName ||
        "Deworming";
      const productName =
        body.productName ||
        body.dewormingName ||
        body.deworming?.name ||
        firstItem?.productName ||
        firstItem?.dewormingName ||
        dewormingName;

      const toNumber = (value: any, fallback = 0) => {
        const num = Number(value);
        return Number.isFinite(num) ? num : fallback;
      };

      const totalCost = Array.isArray(body.items)
        ? body.items.reduce((sum: number, item: any) => {
            const qty = Math.max(1, Number(item?.quantity || 1));
            return sum + toCents(item?.cost, 0) * qty;
          }, 0)
        : undefined;

      const normalizedDeworming = {
        clinicId: resolvedClinicId,
        patientId: resolvedPatientId,
        staffId: body.staffId || body.adminBy || body.administeredBy || body.staff,
        dewormingId: body.dewormingId || body.productId || firstItem?.productId || firstItem?.id,
        productName,
        dewormingName,
        type: body.type,
        adminDate: body.adminDate || body.administeredDate || body.date,
        batch: body.batch || body.batchNumber,
        expiryDate: body.expiryDate,
        notes: body.notes,
        nextDueDate: body.nextDueDate,
        reminderEnabled: body.reminderEnabled,
        reminderInterval: body.reminderInterval || body.interval,
        billable: body.billable,
        cost: toCents(body.cost, totalCost !== undefined ? totalCost : toCents(firstItem?.cost, 0)),
        adminFee: toCents(body.adminFee, 0),
        items: Array.isArray(body.items) ? body.items : undefined,
      };

      const inserted = await database
        .insert(dewormings)
        .values(normalizedDeworming)
        .returning();

      const deworming = Array.isArray(inserted) ? inserted[0] : (inserted as any)[0];
      try {
        await syncDewormingToCalendar(database, resolvedClinicId, deworming);
      } catch (error) {
        console.error("Failed to sync deworming to calendar:", error);
      }
      res.json(deworming);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      const clinicId = String(req.body?.clinicId || (req as any).clinicId || "");
      const existingTenantDb = (req as any).tenantDb;
      if (clinicId && !existingTenantDb) {
        releaseTenantDb(clinicId);
      }
    }
  });

  app.put("/api/dewormings/:id", async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const body = req.body || {};
      const resolvedClinicId = body.clinicId || (req as any).clinicId;
      if (!resolvedClinicId) {
        return res.status(400).json({ error: "Missing clinicId" });
      }

      const existingTenantDb = (req as any).tenantDb;
      let database = existingTenantDb || db;
      if (!existingTenantDb) {
        database = await getTenantDb(resolvedClinicId);
      }

      const resolvedPatientId =
        body.patientId ||
        body.petId ||
        body.patient?.id ||
        body.pet?.id ||
        body.patient_id ||
        body.pet_id;

      const firstItem = Array.isArray(body.items) ? body.items[0] : undefined;
      const dewormingName =
        body.dewormingName ||
        body.deworming?.name ||
        body.productName ||
        firstItem?.productName ||
        firstItem?.dewormingName;
      const productName =
        body.productName ||
        body.dewormingName ||
        body.deworming?.name ||
        firstItem?.productName ||
        firstItem?.dewormingName ||
        dewormingName;

      const toNumber = (value: any, fallback = 0) => {
        const num = Number(value);
        return Number.isFinite(num) ? num : fallback;
      };

      const totalCost = Array.isArray(body.items)
        ? body.items.reduce((sum: number, item: any) => {
            const qty = Math.max(1, Number(item?.quantity || 1));
            return sum + toCents(item?.cost, 0) * qty;
          }, 0)
        : undefined;

      const updates: any = {
        clinicId: resolvedClinicId,
        patientId: resolvedPatientId,
        staffId: body.staffId || body.adminBy || body.administeredBy || body.staff,
        dewormingId: body.dewormingId || body.productId || firstItem?.productId || firstItem?.id,
        productName,
        dewormingName,
        type: body.type,
        adminDate: body.adminDate || body.administeredDate || body.date,
        batch: body.batch || body.batchNumber,
        expiryDate: body.expiryDate,
        notes: body.notes,
        nextDueDate: body.nextDueDate,
        reminderEnabled: body.reminderEnabled,
        reminderInterval: body.reminderInterval || body.interval,
        billable: body.billable,
        cost: body.cost !== undefined ? toCents(body.cost, 0) : (totalCost !== undefined ? totalCost : undefined),
        adminFee: body.adminFee !== undefined ? toCents(body.adminFee, 0) : undefined,
        items: Array.isArray(body.items) ? body.items : undefined,
      };

      Object.keys(updates).forEach((key) => updates[key] === undefined && delete updates[key]);

      const updated = await database
        .update(dewormings)
        .set(updates)
        .where(eq(dewormings.id, id))
        .returning();

      const deworming = Array.isArray(updated) ? updated[0] : (updated as any)[0];
      try {
        await syncDewormingToCalendar(database, resolvedClinicId, deworming);
      } catch (error) {
        console.error("Failed to sync deworming to calendar:", error);
      }
      res.json(deworming);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      const clinicId = String(req.body?.clinicId || (req as any).clinicId || "");
      const existingTenantDb = (req as any).tenantDb;
      if (clinicId && !existingTenantDb) {
        releaseTenantDb(clinicId);
      }
    }
  });

  app.delete("/api/dewormings/:id", async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const clinicId =
        (req.query.clinicId as string) ||
        (req as any).clinicId ||
        (req.body?.clinicId as string);
      if (!clinicId) {
        return res.status(400).json({ error: "Missing clinicId" });
      }

      const existingTenantDb = (req as any).tenantDb;
      let database = existingTenantDb || db;
      if (!existingTenantDb) {
        database = await getTenantDb(clinicId);
      }

      await database.delete(dewormings).where(eq(dewormings.id, id));
      if (clinicId) {
        try {
          await deleteDewormingFromCalendar(database, clinicId, id);
        } catch (error) {
          console.error("Failed to delete deworming from calendar:", error);
        }
      }
      res.json({ success: true });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      const clinicId = String(req.query?.clinicId || (req as any).clinicId || (req.body?.clinicId as string) || "");
      const existingTenantDb = (req as any).tenantDb;
      if (clinicId && !existingTenantDb) {
        releaseTenantDb(clinicId);
      }
    }
  });

  /**
   * ===============================
   * DIAGNOSES
   * ===============================
   */
  app.get("/api/diagnoses/:clinicId", async (req: Request, res: Response) => {
    const clinicId = String(req.params.clinicId);
    const existingTenantDb = (req as any).tenantDb;
    let database = existingTenantDb;

    try {
      if (!database) {
        database = await getTenantDb(clinicId);
      }

      const list = await database
        .select()
        .from(diagnoses)
        .where(eq(diagnoses.clinicId, clinicId));

      const normalized = list.map((d: any) => {
        const date = d.date || (d.diagnosedAt ? new Date(d.diagnosedAt).toISOString().split('T')[0] : undefined);
        const time = d.time || (d.diagnosedAt ? new Date(d.diagnosedAt).toISOString().split('T')[1]?.slice(0, 5) : undefined);
        return {
          ...d,
          diagnosis: d.diagnosis || d.diagnosisName,
          date,
          time,
        };
      });

      res.json(redactClinicalRows((req as any).sessionRole, "diagnoses", normalized));
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      if (!existingTenantDb && database) {
        releaseTenantDb(clinicId);
      }
    }
  });

  app.post("/api/diagnoses", async (req: Request, res: Response) => {
    try {
      const database = (req as any).tenantDb ? (req as any).tenantDb : db;
      const body = req.body || {};
      await ensureBillingInsuranceColumns(database);
      const clinicId = body.clinicId || (req as any).clinicId;
      const patientId = body.patientId || body.petId;
      const diagnosisName = body.diagnosisName || body.diagnosis;
      const diagnosisText = body.diagnosis || body.diagnosisName;
      const dateText = body.date || body.diagnosisDate;
      const timeText = body.time || body.diagnosisTime;
      let diagnosedAt = body.diagnosedAt ? new Date(body.diagnosedAt) : undefined;
      if (!diagnosedAt && dateText) {
        const timePart = timeText ? `${timeText}:00` : '00:00:00';
        diagnosedAt = new Date(`${dateText}T${timePart}`);
      }
      if (!clinicId || !patientId || !diagnosisName) {
        return res.status(400).json({ error: "Missing clinicId, patientId, or diagnosisName" });
      }

      const inserted = await database
        .insert(diagnoses)
        .values({
          clinicId,
          patientId,
          diagnosisName,
          diagnosis: diagnosisText || null,
          date: dateText || null,
          time: timeText || null,
          issueType: body.issueType || null,
          diagnosedBy: body.diagnosedBy || null,
          visitType: body.visitType || null,
          reasonForVisit: body.reasonForVisit || null,
          subjective: body.subjective || null,
          objective: body.objective || null,
          differentials: body.differentials || null,
          diagnosticCertainty: body.diagnosticCertainty || null,
          attachments: body.attachments || null,
          notes: body.notes || null,
          diagnosedAt: diagnosedAt && !isNaN(diagnosedAt.getTime()) ? diagnosedAt.toISOString() : undefined,
        })
        .returning();

      const diagnosis = Array.isArray(inserted) ? inserted[0] : (inserted as any)[0];
      res.json(diagnosis);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.put("/api/diagnoses/:id", async (req: Request, res: Response) => {
    try {
      const id = String(req.params.id);
      const database = (req as any).tenantDb ? (req as any).tenantDb : db;
      const body = req.body || {};
      const dateText = body.date || body.diagnosisDate;
      const timeText = body.time || body.diagnosisTime;
      let diagnosedAt = body.diagnosedAt ? new Date(body.diagnosedAt) : undefined;
      if (!diagnosedAt && dateText) {
        const timePart = timeText ? `${timeText}:00` : '00:00:00';
        diagnosedAt = new Date(`${dateText}T${timePart}`);
      }

      const updates: any = {
        clinicId: body.clinicId,
        patientId: body.patientId || body.petId,
        diagnosis: body.diagnosis || body.diagnosisName,
        diagnosisName: body.diagnosisName || body.diagnosis,
        date: dateText,
        time: timeText,
        issueType: body.issueType,
        diagnosedBy: body.diagnosedBy,
        visitType: body.visitType,
        reasonForVisit: body.reasonForVisit,
        subjective: body.subjective,
        objective: body.objective,
        differentials: body.differentials,
        diagnosticCertainty: body.diagnosticCertainty,
        attachments: body.attachments,
        notes: body.notes,
        diagnosedAt: diagnosedAt && !isNaN(diagnosedAt.getTime()) ? diagnosedAt.toISOString() : undefined,
      };

      Object.keys(updates).forEach((key) => updates[key] === undefined && delete updates[key]);

      const updated = await database
        .update(diagnoses)
        .set(updates)
        .where(eq(diagnoses.id, id))
        .returning();

      const diagnosis = Array.isArray(updated) ? updated[0] : (updated as any)[0];
      res.json(diagnosis);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.delete("/api/diagnoses/:id", async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const database = (req as any).tenantDb ? (req as any).tenantDb : db;
      await database.delete(diagnoses).where(eq(diagnoses.id, id));
      res.json({ success: true });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  /**
   * ===============================
   * PROCEDURES
   * ===============================
   */
  app.get("/api/procedures/:clinicId", async (req: Request, res: Response) => {
    const clinicId = String(req.params.clinicId);
    const existingTenantDb = (req as any).tenantDb;
    let database = existingTenantDb;

    try {
      if (!database) {
        database = await getTenantDb(clinicId);
      }

      const list = await database
        .select()
        .from(procedures)
        .where(eq(procedures.clinicId, clinicId));
      res.json(redactClinicalRows((req as any).sessionRole, "procedures", list));
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      if (!existingTenantDb && database) {
        releaseTenantDb(clinicId);
      }
    }
  });

  app.post("/api/procedures", async (req: Request, res: Response) => {
    try {
      const body = req.body || {};
      const clinicId = body.clinicId || (req as any).clinicId;
      const patientId = body.patientId || body.petId;
      const procedureName = body.procedureName || body.name || body.procedure || "";
      const notes = body.notes || body.description || null;
      const scheduledAt = body.scheduledAt || body.date || null;
      const status = body.status || "scheduled";
      const procedureItems = body.procedureItems || body.selectedProcedures || null;
      const usedInventoryIds = body.usedInventoryIds || null;
      const durationMinutes = body.durationMinutes ?? null;
      const outcome = body.outcome ?? null;
      const performedBy = body.performedBy || null;
      const category = body.category || null;
      const description = body.description || null;
      const followUpNotes = body.followUpNotes || null;
      const clinicalNotes = body.clinicalNotes || null;

      if (!clinicId || !patientId || !procedureName) {
        return res.status(400).json({ error: "Missing clinicId, patientId, or procedureName" });
      }

      const database = (req as any).tenantDb ? (req as any).tenantDb : await getTenantDb(clinicId);
      const inserted = await database
        .insert(procedures)
        .values({
          clinicId,
          patientId,
          procedureName,
          performedBy,
          category,
          description,
          followUpNotes,
          clinicalNotes,
          procedureItems,
          usedInventoryIds,
          durationMinutes,
          outcome,
          notes,
          scheduledAt: scheduledAt ? new Date(scheduledAt).toISOString() : null,
          status,
        })
        .returning();

      const procedure = Array.isArray(inserted) ? inserted[0] : (inserted as any)[0];
      res.json(procedure);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      const clinicId = String(req.body?.clinicId || (req as any).clinicId || "");
      const existingTenantDb = (req as any).tenantDb;
      if (clinicId && !existingTenantDb) {
        releaseTenantDb(clinicId);
      }
    }
  });

  app.put("/api/procedures/:id", async (req: Request, res: Response) => {
    try {
      const id = String(req.params.id);
      const body = req.body || {};
      const clinicId = body.clinicId || (req as any).clinicId;
      if (!clinicId) {
        return res.status(400).json({ error: "Missing clinicId" });
      }

      const existingTenantDb = (req as any).tenantDb;
      let database = existingTenantDb;

      if (!database) {
        database = await getTenantDb(clinicId);
      }

      const procedureName = body.procedureName || body.name || body.procedure || null;
      const scheduledAt = body.scheduledAt || body.date || null;

      const updates: any = {
        clinicId,
        procedureName,
        performedBy: body.performedBy ?? null,
        category: body.category ?? null,
        description: body.description ?? null,
        followUpNotes: body.followUpNotes ?? null,
        clinicalNotes: body.clinicalNotes ?? null,
        procedureItems: body.procedureItems || body.selectedProcedures || null,
        usedInventoryIds: body.usedInventoryIds ?? null,
        durationMinutes: body.durationMinutes ?? null,
        outcome: body.outcome ?? null,
        notes: body.notes || body.description || null,
        scheduledAt: scheduledAt ? new Date(scheduledAt).toISOString() : null,
        status: body.status ?? null,
      };

      if (body.patientId || body.petId) {
        updates.patientId = body.patientId || body.petId;
      }

      const updated = await database
        .update(procedures)
        .set(updates)
        .where(and(eq(procedures.id, id), eq(procedures.clinicId, clinicId)))
        .returning();

      const procedure = Array.isArray(updated) ? updated[0] : (updated as any)[0];
      res.json(procedure);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      const clinicId = String(req.body?.clinicId || (req as any).clinicId || "");
      const existingTenantDb = (req as any).tenantDb;
      if (clinicId && !existingTenantDb) {
        releaseTenantDb(clinicId);
      }
    }
  });

  app.delete("/api/procedures/:id", async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const clinicId = String(req.query.clinicId || (req as any).clinicId || "");
      if (!clinicId) {
        return res.status(400).json({ error: "Missing clinicId" });
      }

      const existingTenantDb = (req as any).tenantDb;
      let database = existingTenantDb;

      if (!database) {
        database = await getTenantDb(clinicId);
      }

      await database
        .delete(procedures)
        .where(and(eq(procedures.id, id), eq(procedures.clinicId, clinicId)));
      res.json({ success: true });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      const clinicId = String(req.query.clinicId || (req as any).clinicId || "");
      const existingTenantDb = (req as any).tenantDb;
      if (clinicId && !existingTenantDb) {
        releaseTenantDb(clinicId);
      }
    }
  });

  /**
   * ===============================
   * PET INSURANCE
   * ===============================
   */
  app.get("/api/insurance/:clinicId/:petId", async (req: Request, res: Response) => {
    const clinicId = String(req.params.clinicId);
    const petId = String(req.params.petId);
    const existingTenantDb = (req as any).tenantDb;
    let database = existingTenantDb;

    try {
      if (!database) {
        database = await getTenantDb(clinicId);
      }
      await ensureInsuranceTables(database);
      const rows = (await database.all(sql`
        SELECT *
        FROM pet_insurance
        WHERE clinic_id = ${clinicId}
          AND pet_id = ${petId}
        ORDER BY created_at DESC
      `)) as any[];
      res.json(rows);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      if (!existingTenantDb && database) {
        releaseTenantDb(clinicId);
      }
    }
  });

  app.get("/api/insurance/active/:clinicId/:petId", async (req: Request, res: Response) => {
    const clinicId = String(req.params.clinicId);
    const petId = String(req.params.petId);
    const existingTenantDb = (req as any).tenantDb;
    let database = existingTenantDb;

    try {
      if (!database) {
        database = await getTenantDb(clinicId);
      }
      await ensureInsuranceTables(database);
      const rows = (await database.all(sql`
        SELECT *
        FROM pet_insurance
        WHERE clinic_id = ${clinicId}
          AND pet_id = ${petId}
          AND COALESCE(active_status, 0) = 1
        ORDER BY updated_at DESC, created_at DESC
        LIMIT 1
      `)) as any[];
      const active = rows[0] || null;
      res.json(active);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      if (!existingTenantDb && database) {
        releaseTenantDb(clinicId);
      }
    }
  });

  app.post("/api/insurance", async (req: Request, res: Response) => {
    const body = req.body || {};
    const clinicId = body.clinicId || (req as any).clinicId;
    const existingTenantDb = (req as any).tenantDb;
    let database = existingTenantDb;

    try {
      if (!clinicId || !body.petId || !body.providerName || !body.policyNumber) {
        return res.status(400).json({ error: "Missing clinicId, petId, providerName, or policyNumber" });
      }

      if (!database) {
        database = await getTenantDb(clinicId);
      }
      await ensureInsuranceTables(database);

      if (body.activeStatus) {
        await database.run(sql`
          UPDATE pet_insurance
          SET active_status = 0,
              updated_at = CURRENT_TIMESTAMP
          WHERE clinic_id = ${clinicId}
            AND pet_id = ${body.petId}
        `);
      }

      // Phase B: raw INSERT must supply the id (no gen_random_uuid()),
      // attachments as a JSON string, money in INTEGER cents, percents in
      // hundredths, booleans as 1/0 (better-sqlite3 cannot bind booleans).
      const rows = (await database.all(sql`
        INSERT INTO pet_insurance (
          id, clinic_id, pet_id, provider_name, policy_number, coverage_type,
          start_date, end_date, claim_contact_email, policy_document_url, attachments,
          notes, deductible_amount, annual_limit, co_pay_percentage, active_status,
          created_at, updated_at
        ) VALUES (
          ${crypto.randomUUID()}, ${clinicId}, ${body.petId}, ${body.providerName}, ${body.policyNumber}, ${toNullable(body.coverageType)},
          ${toNullable(body.startDate)}, ${toNullable(body.endDate)}, ${toNullable(body.claimContactEmail)}, ${toNullable(body.policyDocumentUrl)}, ${toJson(body.attachments)},
          ${toNullable(body.notes)}, ${body.deductibleAmount !== undefined ? toCents(body.deductibleAmount, 0) : null}, ${body.annualLimit !== undefined ? toCents(body.annualLimit, 0) : null}, ${body.coPayPercentage !== undefined ? toPctHundredths(body.coPayPercentage, 0) : null}, ${body.activeStatus !== false ? 1 : 0},
          CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
        )
        RETURNING *
      `)) as any[];

      res.json(rows[0] || null);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      if (clinicId && !existingTenantDb && database) {
        releaseTenantDb(clinicId);
      }
    }
  });

  app.put("/api/insurance/:id", async (req: Request, res: Response) => {
    const id = String(req.params.id);
    const body = req.body || {};
    const clinicId = body.clinicId || (req as any).clinicId;
    const existingTenantDb = (req as any).tenantDb;
    let database = existingTenantDb;

    try {
      if (!clinicId || !body.petId) {
        return res.status(400).json({ error: "Missing clinicId or petId" });
      }

      if (!database) {
        database = await getTenantDb(clinicId);
      }
      await ensureInsuranceTables(database);

      if (body.activeStatus) {
        await database.run(sql`
          UPDATE pet_insurance
          SET active_status = 0,
              updated_at = CURRENT_TIMESTAMP
          WHERE clinic_id = ${clinicId}
            AND pet_id = ${body.petId}
            AND id <> ${id}
        `);
      }

      const rows = (await database.all(sql`
        UPDATE pet_insurance
        SET provider_name = ${body.providerName},
            policy_number = ${body.policyNumber},
            coverage_type = ${toNullable(body.coverageType)},
            start_date = ${toNullable(body.startDate)},
            end_date = ${toNullable(body.endDate)},
            claim_contact_email = ${toNullable(body.claimContactEmail)},
            policy_document_url = ${toNullable(body.policyDocumentUrl)},
          attachments = ${toJson(body.attachments)},
            notes = ${toNullable(body.notes)},
            deductible_amount = ${body.deductibleAmount !== undefined ? toCents(body.deductibleAmount, 0) : null},
            annual_limit = ${body.annualLimit !== undefined ? toCents(body.annualLimit, 0) : null},
            co_pay_percentage = ${body.coPayPercentage !== undefined ? toPctHundredths(body.coPayPercentage, 0) : null},
            active_status = ${body.activeStatus !== false ? 1 : 0},
            updated_at = CURRENT_TIMESTAMP
        WHERE id = ${id}
          AND clinic_id = ${clinicId}
        RETURNING *
      `)) as any[];

      res.json(rows[0] || null);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      if (clinicId && !existingTenantDb && database) {
        releaseTenantDb(clinicId);
      }
    }
  });

  app.post("/api/insurance/:id/upload-document", async (req: Request, res: Response) => {
    const insuranceId = String(req.params.id);
    const body = req.body || {};
    const clinicId = body.clinicId || (req as any).clinicId;
    const existingTenantDb = (req as any).tenantDb;
    let database = existingTenantDb;

    try {
      const fileData = String(body.fileData || "");
      if (!clinicId || !fileData) {
        return res.status(400).json({ error: "Missing clinicId or fileData" });
      }
      if (!database) {
        database = await getTenantDb(clinicId);
      }
      await ensureInsuranceTables(database);

      const fileName = String(body.fileName || `policy-${insuranceId}.txt`).replace(/[^a-zA-Z0-9._-]/g, "_");
      const mimeType = String(body.mimeType || "application/octet-stream");
      const extension = fileName.includes(".") ? fileName.split(".").pop() : "bin";
      const uploadDir = process.env.PETOPS_DATA_DIR
      ? path.resolve(process.env.PETOPS_DATA_DIR, "uploads", "insurance")
      : path.resolve(process.cwd(), "public", "uploads", "insurance");
      await fs.mkdir(uploadDir, { recursive: true });

      const safeBase = `${insuranceId}-${Date.now()}`;
      const serverFileName = `${safeBase}.${extension}`;
      const serverPath = path.join(uploadDir, serverFileName);

      const base64Body = fileData.includes(",") ? fileData.split(",")[1] : fileData;
      const buffer = Buffer.from(base64Body, "base64");
      await fs.writeFile(serverPath, buffer);

      const documentUrl = `/uploads/insurance/${serverFileName}`;

      const insertedRows = (await database.all(sql`
        INSERT INTO insurance_documents (
          id,
          clinic_id,
          insurance_id,
          file_name,
          mime_type,
          document_url,
          created_at
        ) VALUES (
          ${crypto.randomUUID()},
          ${clinicId},
          ${insuranceId},
          ${fileName},
          ${toNullable(mimeType)},
          ${documentUrl},
          CURRENT_TIMESTAMP
        )
        RETURNING *
      `)) as any[];

      await database.run(sql`
        UPDATE pet_insurance
        SET policy_document_url = ${documentUrl},
            updated_at = CURRENT_TIMESTAMP
        WHERE id = ${insuranceId}
          AND clinic_id = ${clinicId}
      `);

      res.json({
        id: insertedRows[0]?.id,
        documentUrl,
        mimeType,
        fileName,
        createdAt: insertedRows[0]?.created_at || new Date().toISOString(),
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      if (clinicId && !existingTenantDb && database) {
        releaseTenantDb(clinicId);
      }
    }
  });

  app.get("/api/insurance/:id/documents", async (req: Request, res: Response) => {
    const insuranceId = String(req.params.id);
    const clinicId = (req as any).clinicId || req.query?.clinicId;
    const existingTenantDb = (req as any).tenantDb;
    let database = existingTenantDb;

    try {
      if (!clinicId || !insuranceId) {
        return res.status(400).json({ error: "Missing clinicId or insuranceId" });
      }
      if (!database) {
        database = await getTenantDb(String(clinicId));
      }
      await ensureInsuranceTables(database);

      const rows = (await database.all(sql`
        SELECT *
        FROM insurance_documents
        WHERE clinic_id = ${String(clinicId)}
          AND insurance_id = ${insuranceId}
        ORDER BY created_at DESC
      `)) as any[];

      res.json(rows);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      if (clinicId && !existingTenantDb && database) {
        releaseTenantDb(String(clinicId));
      }
    }
  });

  app.delete("/api/insurance/:id/documents/:documentId", async (req: Request, res: Response) => {
    const insuranceId = String(req.params.id);
    const documentId = String(req.params.documentId);
    const clinicId = (req as any).clinicId || req.query?.clinicId;
    const existingTenantDb = (req as any).tenantDb;
    let database = existingTenantDb;

    try {
      if (!clinicId || !insuranceId || !documentId) {
        return res.status(400).json({ error: "Missing clinicId, insuranceId or documentId" });
      }
      if (!database) {
        database = await getTenantDb(String(clinicId));
      }
      await ensureInsuranceTables(database);

      const existingRows = (await database.all(sql`
        SELECT *
        FROM insurance_documents
        WHERE id = ${documentId}
          AND insurance_id = ${insuranceId}
          AND clinic_id = ${String(clinicId)}
        LIMIT 1
      `)) as any[];

      const row = existingRows[0] as any;
      if (!row) {
        return res.status(404).json({ error: "Document not found" });
      }

      await database.run(sql`
        DELETE FROM insurance_documents
        WHERE id = ${documentId}
          AND insurance_id = ${insuranceId}
          AND clinic_id = ${String(clinicId)}
      `);

      const nextLatestRows = (await database.all(sql`
        SELECT document_url
        FROM insurance_documents
        WHERE insurance_id = ${insuranceId}
          AND clinic_id = ${String(clinicId)}
        ORDER BY created_at DESC
        LIMIT 1
      `)) as any[];

      const latestUrl = nextLatestRows[0]?.document_url || null;
      await database.run(sql`
        UPDATE pet_insurance
        SET policy_document_url = ${toNullable(latestUrl)},
            updated_at = CURRENT_TIMESTAMP
        WHERE id = ${insuranceId}
          AND clinic_id = ${String(clinicId)}
      `);

      const rawUrl = String(row.document_url || '');
      if (rawUrl.startsWith('/uploads/insurance/')) {
        const serverPath = path.resolve(process.cwd(), 'public', rawUrl.replace(/^\//, ''));
        try {
          await fs.unlink(serverPath);
        } catch {
          // ignore missing file on disk
        }
      }

      res.json({ success: true });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      if (clinicId && !existingTenantDb && database) {
        releaseTenantDb(String(clinicId));
      }
    }
  });

  app.get("/api/insurance-claims/:clinicId/:petId", async (req: Request, res: Response) => {
    const clinicId = String(req.params.clinicId);
    const petId = String(req.params.petId);
    const existingTenantDb = (req as any).tenantDb;
    let database = existingTenantDb;

    try {
      if (!database) {
        database = await getTenantDb(clinicId);
      }
      await ensureInsuranceTables(database);
      const rows = (await database.all(sql`
        SELECT *
        FROM insurance_claims
        WHERE clinic_id = ${clinicId}
          AND pet_id = ${petId}
        ORDER BY created_at DESC
      `)) as any[];
      res.json(rows);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      if (!existingTenantDb && database) {
        releaseTenantDb(clinicId);
      }
    }
  });

  app.post("/api/insurance-claims/generate-from-bill", async (req: Request, res: Response) => {
    const body = req.body || {};
    const clinicId = body.clinicId || (req as any).clinicId;
    const petId = body.petId;
    const billId = body.billId;
    const existingTenantDb = (req as any).tenantDb;
    let database = existingTenantDb;

    try {
      if (!clinicId || !petId || !billId) {
        return res.status(400).json({ error: "Missing clinicId, petId, or billId" });
      }
      if (!database) {
        database = await getTenantDb(clinicId);
      }
      await ensureInsuranceTables(database);

      const insuranceRows = (await database.all(sql`
        SELECT *
        FROM pet_insurance
        WHERE clinic_id = ${clinicId}
          AND pet_id = ${petId}
          AND COALESCE(active_status, 0) = 1
        ORDER BY updated_at DESC, created_at DESC
        LIMIT 1
      `)) as any[];
      const insurance = insuranceRows[0] as any;
      if (!insurance) {
        return res.status(400).json({ error: "No active insurance policy for this pet" });
      }

      const petRows = (await database.all(sql`
        SELECT *
        FROM patients
        WHERE clinic_id = ${clinicId}
          AND id = ${petId}
        LIMIT 1
      `)) as any[];
      const pet = petRows[0] as any;
      if (!pet) {
        return res.status(404).json({ error: "Pet not found" });
      }

      const clinicRows = (await database.all(sql`
        SELECT *
        FROM clinics
        WHERE id = ${clinicId}
        LIMIT 1
      `)) as any[];
      const clinic = clinicRows[0] as any;

      const billRows = (await database.all(sql`
        SELECT *
        FROM bills
        WHERE clinic_id = ${clinicId}
          AND id = ${billId}
          AND patient_id = ${petId}
        LIMIT 1
      `)) as any[];
      const bill = billRows[0] as any;
      if (!bill) {
        return res.status(404).json({ error: "Bill not found for this pet" });
      }

      const items = (await database.all(sql`
        SELECT *
        FROM bill_items
        WHERE bill_id = ${billId}
      `)) as any[];

      const diagnosisRows = (await database.all(sql`
        SELECT *
        FROM diagnoses
        WHERE clinic_id = ${clinicId}
          AND patient_id = ${petId}
        ORDER BY diagnosed_at DESC, created_at DESC
        LIMIT 1
      `)) as any[];
      const latestDiagnosis = diagnosisRows[0] as any;

      const latestProcedures = (await database.all(sql`
        SELECT *
        FROM procedures
        WHERE clinic_id = ${clinicId}
          AND patient_id = ${petId}
          AND (CAST(scheduled_at AS TEXT) LIKE ${`${bill.date || ""}%`} OR status = 'completed')
        ORDER BY created_at DESC
        LIMIT 5
      `)) as any[];

      const latestPrescriptions = (await database.all(sql`
        SELECT *
        FROM prescriptions
        WHERE clinic_id = ${clinicId}
          AND patient_id = ${petId}
        ORDER BY created_at DESC
        LIMIT 5
      `)) as any[];

      // bill.total is INTEGER cents in the DB — the claim amount is cents too.
      const amount = Number(bill.total || 0);
      const claimRows = (await database.all(sql`
        INSERT INTO insurance_claims (
          id, clinic_id, pet_id, visit_id, insurance_id, bill_id,
          claim_date, claim_amount, claim_status, claim_document_url, created_at
        ) VALUES (
          ${crypto.randomUUID()}, ${clinicId}, ${petId}, ${toNullable(latestDiagnosis?.id || null)}, ${insurance.id}, ${billId},
          CURRENT_TIMESTAMP, ${amount}, 'Draft', NULL, CURRENT_TIMESTAMP
        )
        RETURNING *
      `)) as any[];
      const claim = claimRows[0] || null;

      const payload = {
        clinic: {
          name: clinic?.name || pet?.clinic || "Clinic",
          address: clinic?.address || pet?.clinic || "",
          contact: clinic?.phone || "",
          vetName: bill?.staff_id || "",
        },
        owner: {
          name: pet.owner_name || "",
          phone: pet.owner_phone || "",
          email: pet.owner_email || "",
        },
        pet: {
          name: pet.pet_name || "",
          species: pet.species || "",
          breed: pet.breed || "",
          age: pet.age || "",
          microchip: pet.microchip_id || "",
        },
        insurance: {
          providerName: insurance.provider_name,
          policyNumber: insurance.policy_number,
          coverageType: insurance.coverage_type || "",
        },
        visit: {
          date: bill.date || latestDiagnosis?.date || "",
          symptoms: latestDiagnosis?.reason_for_visit || "",
          diagnosis: latestDiagnosis?.diagnosis || latestDiagnosis?.diagnosis_name || "",
          treatments: latestProcedures.map((p: any) => p.procedure_name).filter(Boolean),
          medications: latestPrescriptions.map((p: any) => p.medicine_name).filter(Boolean),
        },
        invoice: {
          number: bill.ref || bill.id,
          treatmentCost: Number(bill.subtotal || 0),
          medicationCost: items
            .filter((item: any) => String(item.category || "").toLowerCase().includes("med"))
            .reduce((sum: number, item: any) => sum + Number(item.line_total || 0), 0),
          totalCost: amount,
        },
        declaration: {
          vetName: bill?.staff_id || "",
        },
      };

      res.json({ claim, payload });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      if (clinicId && !existingTenantDb && database) {
        releaseTenantDb(clinicId);
      }
    }
  });

  /**
   * ===============================
   * BROADCASTS
   * ===============================
   */
  app.get("/api/broadcasts/:clinicId", async (req: Request, res: Response) => {
    const clinicId = String(req.params.clinicId);
    const existingTenantDb = (req as any).tenantDb;
    let database = existingTenantDb;

    try {
      if (!database) {
        database = await getTenantDb(clinicId);
      }

      const list = await database
        .select()
        .from(broadcasts)
        .where(eq(broadcasts.clinicId, clinicId));
      res.json(list);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      if (!existingTenantDb && database) {
        releaseTenantDb(clinicId);
      }
    }
  });

  app.post("/api/broadcasts", async (req: Request, res: Response) => {
    const existingTenantDb = (req as any).tenantDb;
    let database = existingTenantDb || db;

    try {
      const clinicId = (req.body?.clinicId as string) || (req as any).clinicId;
      if (!clinicId) {
        return res.status(400).json({ error: "clinicId is required" });
      }

      if (!existingTenantDb) {
        database = await getTenantDb(clinicId);
      }

      const body = req.body || {};
      const normalized = {
        ...body,
        clinicId,
        startDate: body.startDate ? new Date(body.startDate).toISOString() : new Date().toISOString(),
        endDate: body.endDate ? new Date(body.endDate).toISOString() : null,
        active: body.active !== false,
      };

      const inserted = await database
        .insert(broadcasts)
        .values(normalized)
        .returning();

      res.json(Array.isArray(inserted) ? inserted[0] : (inserted as any)[0]);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      if (!existingTenantDb && database && database !== db && req.body?.clinicId) {
        releaseTenantDb(req.body.clinicId);
      }
    }
  });

  /**
   * ===============================
   * REMINDERS
   * ===============================
   */
  app.get("/api/reminders/:clinicId", async (req: Request, res: Response) => {
    const clinicId = String(req.params.clinicId);
    const existingTenantDb = (req as any).tenantDb;
    let database = existingTenantDb;

    try {
      if (!database) {
        database = await getTenantDb(clinicId);
      }

      const list = await database
        .select()
        .from(reminders)
        .where(eq(reminders.clinicId, clinicId));
      res.json(list);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      if (!existingTenantDb && database) {
        releaseTenantDb(clinicId);
      }
    }
  });

  app.post("/api/reminders", async (req: Request, res: Response) => {
    const existingTenantDb = (req as any).tenantDb;
    let database = existingTenantDb || db;
    try {
      const clinicId = (req.body?.clinicId as string) || (req as any).clinicId;
      if (!existingTenantDb && clinicId) {
        database = await getTenantDb(clinicId);
      }
      const body = req.body || {};
      const normalized = {
        ...body,
        reminderDate: body.reminderDate ? new Date(body.reminderDate).toISOString() : body.reminderDate,
      };
      const inserted = await database
        .insert(reminders)
        .values(normalized)
        .returning();

      const reminder = Array.isArray(inserted) ? inserted[0] : (inserted as any)[0];
      if (clinicId) {
        try {
          await syncReminderToCalendar(database, clinicId, reminder);
        } catch (error) {
          console.error("Failed to sync reminder to calendar:", error);
        }
      }
      res.json(reminder);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      if (!existingTenantDb && database && database !== db && req.body?.clinicId) {
        releaseTenantDb(req.body.clinicId);
      }
    }
  });

  app.put("/api/reminders/:id", async (req: Request, res: Response) => {
    const existingTenantDb = (req as any).tenantDb;
    let database = existingTenantDb || db;
    try {
      const id = String(req.params.id);
      const clinicId = (req.body?.clinicId as string) || (req as any).clinicId;
      if (!existingTenantDb && clinicId) {
        database = await getTenantDb(clinicId);
      }
      const body = req.body || {};
      const normalized = {
        ...body,
        reminderDate: body.reminderDate ? new Date(body.reminderDate).toISOString() : body.reminderDate,
      };
      const updated = await database
        .update(reminders)
        .set(normalized)
        .where(eq(reminders.id, id))
        .returning();

      const reminder = Array.isArray(updated) ? updated[0] : (updated as any)[0];
      if (clinicId) {
        try {
          await syncReminderToCalendar(database, clinicId, reminder);
        } catch (error) {
          console.error("Failed to sync reminder to calendar:", error);
        }
      }
      res.json(reminder);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      if (!existingTenantDb && database && database !== db && req.body?.clinicId) {
        releaseTenantDb(req.body.clinicId);
      }
    }
  });

  app.delete("/api/reminders/:id", async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const clinicId = (req.query.clinicId as string) || (req as any).clinicId || (req.body?.clinicId as string);
      const existingTenantDb = (req as any).tenantDb;
      let database = existingTenantDb || db;

      if (!existingTenantDb && clinicId) {
        database = await getTenantDb(clinicId);
      }

      const [reminder] = await database.select().from(reminders).where(eq(reminders.id, id));
      if (!reminder) return res.status(404).json({ error: "Reminder not found" });

      await database.insert(archivedReminders).values({ ...reminder, archivedAt: new Date().toISOString() });
      await database.delete(reminders).where(eq(reminders.id, id));

      if (clinicId) {
        try {
          await deleteReminderFromCalendar(database, clinicId, id);
        } catch (error) {
          console.error("Failed to delete reminder from calendar:", error);
        }
      }

      res.json({ success: true });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.get("/api/archived-reminders/:clinicId", async (req: Request, res: Response) => {
    const clinicId = String(req.params.clinicId);
    const existingTenantDb = (req as any).tenantDb;
    let database = existingTenantDb || db;

    try {
      if (!database) {
        database = await getTenantDb(clinicId);
      }

      const list = await database
        .select()
        .from(archivedReminders)
        .where(eq(archivedReminders.clinicId, clinicId));
      res.json(list);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      if (!existingTenantDb && database) {
        releaseTenantDb(clinicId);
      }
    }
  });

  app.post("/api/archived-reminders/:id/restore", async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const clinicId = (req.query.clinicId as string) || (req as any).clinicId || (req.body?.clinicId as string);
      const existingTenantDb = (req as any).tenantDb;
      let database = existingTenantDb || db;

      if (!existingTenantDb && clinicId) {
        database = await getTenantDb(clinicId);
      }

      const [archived] = await database.select().from(archivedReminders).where(eq(archivedReminders.id, id));
      if (!archived) return res.status(404).json({ error: "Archived reminder not found" });

      const { archivedAt: _archivedAt, ...liveReminder } = archived as any;
      await database.insert(reminders).values(liveReminder);
      await database.delete(archivedReminders).where(eq(archivedReminders.id, id));

      res.json({ success: true });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  /**
   * ===============================
   * ESTIMATES
   * ===============================
   */
  app.get("/api/estimates/:clinicId", async (req: Request, res: Response) => {
    const clinicId = String(req.params.clinicId);
    const existingTenantDb = (req as any).tenantDb;
    let database = existingTenantDb;

    try {
      if (!database) {
        database = await getTenantDb(clinicId);
      }


      const list = await database
        .select()
        .from(estimates)
        .where(eq(estimates.clinicId, clinicId));
      res.json(redactMoneyRows((req as any).sessionRole, list));
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      if (!existingTenantDb && database) {
        releaseTenantDb(clinicId);
      }
    }
  });

  app.post("/api/estimates", async (req: Request, res: Response) => {
    try {
      const database = (req as any).tenantDb ? (req as any).tenantDb : db;
      const body = req.body || {};
      const resolvedClinicId = body.clinicId || (req as any).clinicId;
      const resolvedPatientId =
        body.patientId ||
        body.petId ||
        body.patient?.id ||
        body.pet?.id ||
        body.patient_id ||
        body.pet_id ||
        "unknown";


      const inserted = await database
        .insert(estimates)
        .values({ ...req.body, total: toCents(req.body.total, 0) })
        .returning();

      const estimate = Array.isArray(inserted) ? inserted[0] : (inserted as any)[0];
      res.json(redactMoneyRow((req as any).sessionRole, estimate));
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.put("/api/estimates/:id", async (req: Request, res: Response) => {
    try {
      const id = String(req.params.id);
      const database = (req as any).tenantDb ? (req as any).tenantDb : db;
      const body = req.body || {};
      const resolvedClinicId = body.clinicId || (req as any).clinicId;


      const updated = await database
        .update(estimates)
        .set({ ...req.body, ...(req.body.total !== undefined ? { total: toCents(req.body.total, 0) } : {}) })
        .where(eq(estimates.id, id))
        .returning();

      const estimate = Array.isArray(updated) ? updated[0] : (updated as any)[0];
      res.json(redactMoneyRow((req as any).sessionRole, estimate));
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.delete("/api/estimates/:id", async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const database = (req as any).tenantDb ? (req as any).tenantDb : db;
      await database.delete(estimates).where(eq(estimates.id, id));
      res.json({ success: true });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  /**
   * ===============================
   * WALK-IN INVOICES
   * ===============================
   */

  // GET all walk-in invoices
  app.get("/api/walkin-invoices", async (req: Request, res: Response) => {
    try {
      const database = (req as any).tenantDb ? (req as any).tenantDb : db;
      const clinicId = req.query.clinicId as string | undefined;
      
      let query = database.select().from(walkinInvoices);
      if (clinicId) {
        query = query.where(eq(walkinInvoices.clinicId, clinicId));
      }
      
      const invoices = await query;
      
      // Get items for all invoices
      if (invoices.length > 0) {
        const invoiceIds = invoices.map((inv: any) => inv.id);
        const items = await database
          .select()
         .from(walkinInvoiceItems)
          .where(inArray(walkinInvoiceItems.invoiceId, invoiceIds));
        
        // Map items to invoices
        const invoicesWithItems = invoices.map((inv: any) => ({
          ...inv,
          items: items.filter((item: any) => item.invoiceId === inv.id),
        }));
        
        res.json(redactMoneyRows((req as any).sessionRole, invoicesWithItems));
      } else {
        res.json(redactMoneyRows((req as any).sessionRole, invoices));
      }
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // GET single walk-in invoice
  app.get("/api/walkin-invoices/:id", async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const database = (req as any).tenantDb ? (req as any).tenantDb : db;
      const invoice = await database
        .select()
        .from(walkinInvoices)
        .where(eq(walkinInvoices.id, id))
        .limit(1);
      
      if (Array.isArray(invoice) && invoice.length > 0) {
        const inv = invoice[0];
        const items = await database
          .select()
          .from(walkinInvoiceItems)
          .where(eq(walkinInvoiceItems.invoiceId, id));
        res.json(redactMoneyRow((req as any).sessionRole, { ...inv, items }));
      } else {
        res.json(redactMoneyRow((req as any).sessionRole, Array.isArray(invoice) ? invoice[0] : invoice));
      }
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // POST create walk-in invoice
  app.post("/api/walkin-invoices", async (req: Request, res: Response) => {
    console.log("============ WALKIN-INVOICES POST ============");
    console.log("[WALKIN] Incoming request body - RAW:", JSON.stringify(req.body, null, 2));
    console.log("[WALKIN] REQUEST PROPERTIES:", {
      hasDiscountPercent: 'discountPercent' in req.body,
      discountPercentValue: req.body?.discountPercent,
      discountPercentType: typeof req.body?.discountPercent,
      hasTaxPercent: 'taxPercent' in req.body,
      taxPercentValue: req.body?.taxPercent,
      taxPercentType: typeof req.body?.taxPercent,
    });
    try {
      const database = (req as any).tenantDb ? (req as any).tenantDb : db;
      const body = req.body || {};

      const subtotal = toCents(body.subtotal, 0);
      const discountAmount = toCents(body.discountAmount ?? body.discount, 0);
      const discountPercent = toPctHundredths(body.discountPercent, 0);
      const taxPercent = toPctHundredths(body.taxPercent, 0);
      const preTax = Math.max(0, subtotal - discountAmount);
      const computedTax = Math.max(0, Math.round((preTax * taxPercent) / 10000));
      const taxAmount = toCents(body.tax ?? body.taxAmount, computedTax);
      const totalAmount = toCents(body.total, Math.max(0, preTax + taxAmount));
      const paymentStatus = body.paymentStatus || body.status || "issued";
      const paymentMode = body.paymentMode || null;
      const paidAmount = toCents(body.paidAmount, 0);
      const balanceAmount = toCents(body.balanceAmount, Math.max(0, totalAmount - paidAmount));

      console.log('[WALKIN-INVOICE] 💰 PAYMENT FIELDS RECEIVED:', {
        'body.paymentStatus': body.paymentStatus,
        'body.status': body.status,
        'body.paymentMode': body.paymentMode,
        'body.paidAmount': body.paidAmount,
        'body.balanceAmount': body.balanceAmount,
      });
      
      console.log('[WALKIN-INVOICE] 💾 PAYMENT VALUES TO SAVE:', {
        'status (to save)': paymentStatus,
        'paymentMode (to save)': paymentMode,
        'paidAmount (to save)': paidAmount,
        'balanceAmount (to save)': balanceAmount,
      });

      console.log('[WALKIN-INVOICE] PROCESSED VALUES:', {
        discountAmount,
        discountPercent,
        taxAmount,
        taxPercent,
        subtotal,
        total: totalAmount,
        paymentStatus
      });
      console.log('[WALKIN-INVOICE] ABOUT TO INSERT with values:', {
        discountPercent,
        taxPercent
      });

      const inserted = await database
        .insert(walkinInvoices)
        .values({
          clientName: body.clientName,
          staffId: body.staffId || (req as any).staffId,
          clinicId: body.clinicId || (req as any).clinicId,
          subtotal,
          discount: discountAmount,
          discountPercent,
          tax: taxAmount,
          taxPercent,
          total: totalAmount,
          ref: body.ref || null,
          date: body.date || new Date().toISOString(),
          time: body.time || null,
          notes: body.notes || null,
          paymentMode: paymentMode,  // Use extracted variable
          isInsuranceClaim: Boolean(body.isInsuranceClaim),
          insurancePolicyId: body.insurancePolicyId || null,
          insuranceProviderName: body.insuranceProviderName || null,
          insuranceCoveragePercent: body.insuranceCoveragePercent !== undefined && body.insuranceCoveragePercent !== null ? toPctHundredths(body.insuranceCoveragePercent, 0) : null,
          insuranceClaimAmount: body.insuranceClaimAmount !== undefined && body.insuranceClaimAmount !== null ? toCents(body.insuranceClaimAmount, 0) : null,
          paidAmount,
          balanceAmount,
          registeredPatientId: body.registeredPatientId || null,
          status: paymentStatus,     // Use extracted variable
        })
        .returning();

      const invoice = Array.isArray(inserted) ? inserted[0] : (inserted as any)[0];
      
      console.log('[WALKIN-INVOICE] ✅ INVOICE CREATED:', {
        id: invoice.id,
        ref: invoice.ref,
        clientName: invoice.clientName,
        total: invoice.total,
        status: invoice.status,
        paymentMode: invoice.paymentMode,
        paidAmount: invoice.paidAmount,
        balanceAmount: invoice.balanceAmount,
      });

      // Add items if provided
      if (Array.isArray(body.items) && body.items.length > 0) {
        const itemRows = body.items.map((item: any, index: number) => {
            const quantity = getInventoryQty(item) || 1;
            const unitPrice = toCents(item?.unitPrice ?? item?.unit_price ?? item?.price ?? item?.rate, 0);
            const baseTotal = quantity * unitPrice;
            const itemDiscountPercent = toPctHundredths(item?.discountPercent, 0);
            const itemDiscountAmount = toCents(item?.discountAmount, 0);
            const percentDiscount = itemDiscountPercent > 0 ? Math.round((baseTotal * itemDiscountPercent) / 10000) : 0;
            const appliedDiscount = itemDiscountAmount > 0 ? itemDiscountAmount : percentDiscount;
            const lineTotal = toCents(item?.lineTotal ?? item?.line_total, Math.max(0, baseTotal - appliedDiscount));
            const inventoryItemId =
              getInventoryItemId(item) || item?.id || `misc-${invoice.id}-${index}`;

            return {
              invoiceId: invoice.id,
              inventoryItemId,
              description: item.description,
              category: item.category,
              quantity,
              unitPrice,
              discountPercent: itemDiscountPercent,
              discountAmount: itemDiscountAmount,
              lineTotal,
            };
          });
        const resolvedItemRows = await resolveInventoryItemIds(database, body.clinicId || (req as any).clinicId, itemRows);
        await database.insert(walkinInvoiceItems).values(resolvedItemRows);
      }

      res.json(redactMoneyRow((req as any).sessionRole, invoice));
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // PUT update walk-in invoice
  app.put("/api/walkin-invoices/:id", async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const database = (req as any).tenantDb ? (req as any).tenantDb : db;
      const body = req.body || {};
      await ensureBillingInsuranceColumns(database);

      const subtotal = toCents(body.subtotal, undefined as any);
      const discountAmount = toCents(body.discountAmount ?? body.discount, undefined as any);
      const taxPercent = toPctHundredths(body.taxPercent, undefined as any);
      const preTax =
        typeof subtotal === "number" && typeof discountAmount === "number"
          ? Math.max(0, subtotal - discountAmount)
          : undefined;
      const computedTax =
        typeof preTax === "number" && typeof taxPercent === "number"
          ? Math.max(0, Math.round((preTax * taxPercent) / 10000))
          : undefined;
      const taxAmount = toCents(body.tax ?? body.taxAmount, computedTax as any);
      const totalAmount = toCents(body.total, undefined as any);
      const paymentStatus = body.paymentStatus || body.status;

      const updates: any = {};
      if ("clientName" in body) updates.clientName = body.clientName;
      if ("staffId" in body) updates.staffId = body.staffId;
      if ("clinicId" in body) updates.clinicId = body.clinicId;
      if ("subtotal" in body) updates.subtotal = subtotal;
      if ("discount" in body || "discountAmount" in body) updates.discount = discountAmount;
      if ("discountPercent" in body) updates.discountPercent = toPctHundredths(body.discountPercent, undefined as any);
      if ("tax" in body || "taxAmount" in body || "taxPercent" in body) updates.tax = taxAmount;
      if ("taxPercent" in body) updates.taxPercent = toPctHundredths(body.taxPercent, undefined as any);
      if ("total" in body) updates.total = totalAmount;
      if ("ref" in body) updates.ref = body.ref;
      if ("date" in body) updates.date = body.date;
      if ("time" in body) updates.time = body.time;
      if ("notes" in body) updates.notes = body.notes;
      if ("paymentMode" in body) updates.paymentMode = body.paymentMode;
      if ("isInsuranceClaim" in body) updates.isInsuranceClaim = body.isInsuranceClaim;
      if ("insurancePolicyId" in body) updates.insurancePolicyId = body.insurancePolicyId;
      if ("insuranceProviderName" in body) updates.insuranceProviderName = body.insuranceProviderName;
      if ("insuranceCoveragePercent" in body) updates.insuranceCoveragePercent = toPctHundredths(body.insuranceCoveragePercent, undefined as any);
      if ("insuranceClaimAmount" in body) updates.insuranceClaimAmount = toCents(body.insuranceClaimAmount, undefined as any);
      if ("registeredPatientId" in body) updates.registeredPatientId = body.registeredPatientId;
      if ("paidAmount" in body) updates.paidAmount = toCents(body.paidAmount, 0);
      if ("balanceAmount" in body) updates.balanceAmount = toCents(body.balanceAmount, 0);
      if ("paymentStatus" in body || "status" in body) updates.status = paymentStatus;

      const updated = await database
        .update(walkinInvoices)
        .set(updates)
        .where(eq(walkinInvoices.id, id))
        .returning();

      const invoice = Array.isArray(updated) ? updated[0] : (updated as any)[0];
      if (!invoice) {
        return res.status(404).json({ error: "Invoice not found" });
      }

      let itemsForResponse: any[] | undefined;
      if (Array.isArray(body.items)) {
        await database.delete(walkinInvoiceItems).where(eq(walkinInvoiceItems.invoiceId, invoice.id));
        if (body.items.length > 0) {
          const itemRows = body.items.map((item: any, index: number) => {
            const quantity = getInventoryQty(item) || 1;
            const unitPrice = toCents(item?.unitPrice ?? item?.unit_price ?? item?.price ?? item?.rate, 0);
            const baseTotal = quantity * unitPrice;
            const itemDiscountPercent = toPctHundredths(item?.discountPercent, 0);
            const itemDiscountAmount = toCents(item?.discountAmount, 0);
            const percentDiscount = itemDiscountPercent > 0 ? Math.round((baseTotal * itemDiscountPercent) / 10000) : 0;
            const appliedDiscount = itemDiscountAmount > 0 ? itemDiscountAmount : percentDiscount;
            const lineTotal = toCents(item?.lineTotal ?? item?.line_total, Math.max(0, baseTotal - appliedDiscount));
            const inventoryItemId =
              getInventoryItemId(item) || item?.id || `misc-${invoice.id}-${index}`;

            return {
              invoiceId: invoice.id,
              inventoryItemId,
              description: item.description,
              category: item.category,
              quantity,
              unitPrice,
              discountPercent: itemDiscountPercent,
              discountAmount: itemDiscountAmount,
              lineTotal,
            };
          });
          const resolvedItemRows = await resolveInventoryItemIds(database, body.clinicId || (req as any).clinicId, itemRows);
          await database.insert(walkinInvoiceItems).values(resolvedItemRows);
          itemsForResponse = itemRows;
        } else {
          itemsForResponse = [];
        }
      } else {
        const rows = await database
          .select()
          .from(walkinInvoiceItems)
          .where(eq(walkinInvoiceItems.invoiceId, invoice.id));
        itemsForResponse = rows;
      }

      if (itemsForResponse) {
        invoice.items = itemsForResponse;
      }

      res.json(redactMoneyRow((req as any).sessionRole, invoice));
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // DELETE walk-in invoice
  app.delete("/api/walkin-invoices/:id", async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const database = (req as any).tenantDb ? (req as any).tenantDb : db;

      // Delete items first
      await database.delete(walkinInvoiceItems).where(eq(walkinInvoiceItems.invoiceId, id));

      // Delete invoice
      await database.delete(walkinInvoices).where(eq(walkinInvoices.id, id));

      res.json({ success: true });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // ============================
  // WALK-IN ESTIMATES
  // ============================

  // GET all walk-in estimates
  app.get("/api/walkin-estimates", async (req: Request, res: Response) => {
    try {
      const database = (req as any).tenantDb ? (req as any).tenantDb : db;
      const clinicId = req.query.clinicId as string | undefined;
      await ensureWalkinEstimateColumns(database);
      
      let query = database.select().from(walkinEstimates);
      if (clinicId) {
        query = query.where(eq(walkinEstimates.clinicId, clinicId));
      }
      
      const estimates = await query;
      
      // Get items for all estimates
      if (estimates.length > 0) {
        const estimateIds = estimates.map((est: any) => est.id);
        const items = await database
          .select()
          .from(walkinEstimateItems)
          .where(inArray(walkinEstimateItems.estimateId, estimateIds));
        
        // Map items to estimates
        const estimatesWithItems = estimates.map((est: any) => ({
          ...est,
          items: items.filter((item: any) => item.estimateId === est.id),
        }));
        
        res.json(redactMoneyRows((req as any).sessionRole, estimatesWithItems));
      } else {
        res.json(redactMoneyRows((req as any).sessionRole, estimates));
      }
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // GET single walk-in estimate
  app.get("/api/walkin-estimates/:id", async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const database = (req as any).tenantDb ? (req as any).tenantDb : db;
      await ensureWalkinEstimateColumns(database);
      const estimate = await database
        .select()
        .from(walkinEstimates)
        .where(eq(walkinEstimates.id, id))
        .limit(1);
      
      if (Array.isArray(estimate) && estimate.length > 0) {
        const est = estimate[0];
        const items = await database
          .select()
          .from(walkinEstimateItems)
          .where(eq(walkinEstimateItems.estimateId, id));
        res.json(redactMoneyRow((req as any).sessionRole, { ...est, items }));
      } else {
        res.json(redactMoneyRow((req as any).sessionRole, Array.isArray(estimate) ? estimate[0] : estimate));
      }
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // POST create walk-in estimate
  app.post("/api/walkin-estimates", async (req: Request, res: Response) => {
    console.log("============ WALKIN-ESTIMATES POST ============");
    console.log("[WALKIN] POST /api/walkin-estimates - body:", req.body, "tenantDb:", !!(req as any).tenantDb);
    try {
      const database = (req as any).tenantDb ? (req as any).tenantDb : db;
      await ensureWalkinEstimateColumns(database);
      const body = req.body || {};

      const subtotal = toCents(body.subtotal, 0);
      const discountAmount = toCents(body.discountAmount ?? body.discount, 0);
      const discountPercent = toPctHundredths(body.discountPercent, 0);
      const taxPercent = toPctHundredths(body.taxPercent, 0);
      const preTax = Math.max(0, subtotal - discountAmount);
      const computedTax = Math.max(0, Math.round((preTax * taxPercent) / 10000));
      const taxAmount = toCents(body.tax ?? body.taxAmount, computedTax);
      const totalAmount = toCents(body.total, Math.max(0, preTax + taxAmount));

      const inserted = await database
        .insert(walkinEstimates)
        .values({
          clientName: body.clientName,
          staffId: body.staffId || (req as any).staffId,
          clinicId: body.clinicId || (req as any).clinicId,
          subtotal,
          discount: discountAmount,
          discountPercent,
          tax: taxAmount,
          taxPercent,
          total: totalAmount,
          ref: body.ref || null,
          date: body.date || new Date().toISOString(),
          time: body.time || null,
          notes: body.notes || null,
          registeredPatientId: body.registeredPatientId || null,
          status: body.status || "draft",
        })
        .returning();

      const estimate = Array.isArray(inserted) ? inserted[0] : (inserted as any)[0];

      // Add items if provided
      if (Array.isArray(body.items) && body.items.length > 0) {
        const itemRows = body.items.map((item: any, index: number) => {
            const quantity = getInventoryQty(item) || 1;
            const unitPrice = toCents(item?.unitPrice ?? item?.unit_price ?? item?.price ?? item?.rate, 0);
            const baseTotal = quantity * unitPrice;
            const itemDiscountPercent = toPctHundredths(item?.discountPercent, 0);
            const itemDiscountAmount = toCents(item?.discountAmount, 0);
            const percentDiscount = itemDiscountPercent > 0 ? Math.round((baseTotal * itemDiscountPercent) / 10000) : 0;
            const appliedDiscount = itemDiscountAmount > 0 ? itemDiscountAmount : percentDiscount;
            const lineTotal = toCents(item?.lineTotal ?? item?.line_total, Math.max(0, baseTotal - appliedDiscount));
            const inventoryItemId =
              getInventoryItemId(item) || item?.id || `misc-${estimate.id}-${index}`;

            return {
              estimateId: estimate.id,
              inventoryItemId,
              description: item.description,
              category: item.category,
              quantity,
              unitPrice,
              discountPercent: itemDiscountPercent,
              discountAmount: itemDiscountAmount,
              lineTotal,
            };
          });
        const resolvedItemRows = await resolveInventoryItemIds(database, body.clinicId || (req as any).clinicId, itemRows);
        await database.insert(walkinEstimateItems).values(resolvedItemRows);
      }

      res.json(redactMoneyRow((req as any).sessionRole, estimate));
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // PUT update walk-in estimate
  app.put("/api/walkin-estimates/:id", async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const database = (req as any).tenantDb ? (req as any).tenantDb : db;
      await ensureWalkinEstimateColumns(database);
      const body = req.body || {};

      const subtotal = toCents(body.subtotal, undefined as any);
      const discountAmount = toCents(body.discountAmount ?? body.discount, undefined as any);
      const taxPercent = toPctHundredths(body.taxPercent, undefined as any);
      const preTax =
        typeof subtotal === "number" && typeof discountAmount === "number"
          ? Math.max(0, subtotal - discountAmount)
          : undefined;
      const computedTax =
        typeof preTax === "number" && typeof taxPercent === "number"
          ? Math.max(0, Math.round((preTax * taxPercent) / 10000))
          : undefined;
      const taxAmount = toCents(body.tax ?? body.taxAmount, computedTax as any);
      const totalAmount = toCents(body.total, undefined as any);

      const updates: any = {};
      if ("clientName" in body) updates.clientName = body.clientName;
      if ("staffId" in body) updates.staffId = body.staffId;
      if ("clinicId" in body) updates.clinicId = body.clinicId;
      if ("subtotal" in body) updates.subtotal = subtotal;
      if ("discount" in body || "discountAmount" in body) updates.discount = discountAmount;
      if ("discountPercent" in body) updates.discountPercent = toPctHundredths(body.discountPercent, undefined as any);
      if ("tax" in body || "taxAmount" in body || "taxPercent" in body) updates.tax = taxAmount;
      if ("taxPercent" in body) updates.taxPercent = toPctHundredths(body.taxPercent, undefined as any);
      if ("total" in body) updates.total = totalAmount;
      if ("ref" in body) updates.ref = body.ref;
      if ("date" in body) updates.date = body.date;
      if ("time" in body) updates.time = body.time;
      if ("notes" in body) updates.notes = body.notes;
      if ("registeredPatientId" in body) updates.registeredPatientId = body.registeredPatientId;
      if ("status" in body) updates.status = body.status || "draft";

      const updated = await database
        .update(walkinEstimates)
        .set(updates)
        .where(eq(walkinEstimates.id, id))
        .returning();

      const estimate = Array.isArray(updated) ? updated[0] : (updated as any)[0];
      if (!estimate) {
        return res.status(404).json({ error: "Estimate not found" });
      }

      let itemsForResponse: any[] | undefined;
      if (Array.isArray(body.items)) {
        await database.delete(walkinEstimateItems).where(eq(walkinEstimateItems.estimateId, estimate.id));
        if (body.items.length > 0) {
          const itemRows = body.items.map((item: any, index: number) => {
            const quantity = getInventoryQty(item) || 1;
            const unitPrice = toCents(item?.unitPrice ?? item?.unit_price ?? item?.price ?? item?.rate, 0);
            const baseTotal = quantity * unitPrice;
            const itemDiscountPercent = toPctHundredths(item?.discountPercent, 0);
            const itemDiscountAmount = toCents(item?.discountAmount, 0);
            const percentDiscount = itemDiscountPercent > 0 ? Math.round((baseTotal * itemDiscountPercent) / 10000) : 0;
            const appliedDiscount = itemDiscountAmount > 0 ? itemDiscountAmount : percentDiscount;
            const lineTotal = toCents(item?.lineTotal ?? item?.line_total, Math.max(0, baseTotal - appliedDiscount));
            const inventoryItemId =
              getInventoryItemId(item) || item?.id || `misc-${estimate.id}-${index}`;

            return {
              estimateId: estimate.id,
              inventoryItemId,
              description: item.description,
              category: item.category,
              quantity,
              unitPrice,
              discountPercent: itemDiscountPercent,
              discountAmount: itemDiscountAmount,
              lineTotal,
            };
          });
          const resolvedItemRows = await resolveInventoryItemIds(database, body.clinicId || (req as any).clinicId, itemRows);
          await database.insert(walkinEstimateItems).values(resolvedItemRows);
          itemsForResponse = itemRows;
        } else {
          itemsForResponse = [];
        }
      } else {
        const rows = await database
          .select()
          .from(walkinEstimateItems)
          .where(eq(walkinEstimateItems.estimateId, estimate.id));
        itemsForResponse = rows;
      }

      if (itemsForResponse) {
        estimate.items = itemsForResponse;
      }

      res.json(redactMoneyRow((req as any).sessionRole, estimate));
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // DELETE walk-in estimate
  app.delete("/api/walkin-estimates/:id", async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const database = (req as any).tenantDb ? (req as any).tenantDb : db;
      await ensureWalkinEstimateColumns(database);

      // Delete items first
      await database.delete(walkinEstimateItems).where(eq(walkinEstimateItems.estimateId, id));

      // Delete estimate
      await database.delete(walkinEstimates).where(eq(walkinEstimates.id, id));

      res.json({ success: true });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  /**
   * ===============================
   * FINALIZE SERVER
   * ===============================
   */
  console.log("============ CREATING HTTP SERVER ============");
  const httpServer = createServer(app);
  console.log("============ REGISTER ROUTES END ============");
  return httpServer;
}
