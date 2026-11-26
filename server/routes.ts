import type { Express, Request as ExpressRequest, Response } from "express";
import { createServer, type Server } from "node:http";
import { promises as fs } from "node:fs";
import * as path from "node:path";
import { db } from "./db";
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
} from "../shared/schema";
import { eq, and, inArray, sql, desc } from "drizzle-orm";
import authRoutes from "./auth/auth.routes";
import { getTenantDb, releaseTenantDb } from "./tenantDb";
import {
  authenticateAdminUser,
  adminDb,
  validateAdminSession,
  logoutAdminSession,
  logClinicActivity,
  getClinicActivitySummary,
} from "./adminDb";
import {
  syncClinicData,
  syncAllClinics,
  syncPatientsFrom,
  syncBillingSummary,
} from "./dataSyncService";
import {
  getPlatformDashboardMetrics,
  getAllClinicsWithMetrics,
  getClinicMetrics,
} from "./adminMetrics";
import {
  logAdminActivity,
  getActivityLogs,
  getClinicActivitySummary as getClinicActivitySummaryFromLogs,
  getPlatformActivitySummary,
} from "./adminActivityLogger";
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
  const CLINIC_001 = "clinic-001";
  const toNullable = (value: any) => (value === undefined ? null : value);
  const toJsonb = (value: any) => {
    if (value === undefined) return null;
    try {
      return JSON.stringify(value ?? []);
    } catch {
      return JSON.stringify([]);
    }
  };
  const toJsonbSql = (value: any) => {
    if (value === null || value === undefined) {
      return sql`null`;
    }
    const json = toJsonb(value);
    return sql`cast(${json} as jsonb)`;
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

  const resolveTenantKeyForClinic = async (clinicId: string): Promise<string> => {
    // Primary mapping: direct clinic_id -> tenant row.
    const directMatch = await db.execute(
      sql`SELECT clinic_id FROM tenants WHERE clinic_id = ${clinicId} LIMIT 1`
    );

    if (directMatch.rows && directMatch.rows.length > 0) {
      return (directMatch.rows[0] as any).clinic_id;
    }

    // Fallback mapping: infer db_name from canonical clinic id (clinic-003 -> clinic_db_clinic_003).
    const normalizedDbName = `clinic_db_${clinicId.replace(/-/g, "_")}`;
    const byDbName = await db.execute(
      sql`SELECT clinic_id FROM tenants WHERE db_name = ${normalizedDbName} LIMIT 1`
    );

    if (byDbName.rows && byDbName.rows.length > 0) {
      return (byDbName.rows[0] as any).clinic_id;
    }

    // Keep existing behavior if no fallback could be resolved.
    return clinicId;
  };

  const getTenantDbForClinic = async (clinicId: string) => {
    const tenantKey = await resolveTenantKeyForClinic(clinicId);
    const tenantDb = await getTenantDb(tenantKey);
    return { tenantDb, tenantKey };
  };
  const ensureInsuranceTables = async (database: any) => {
    await database.execute(sql`
      CREATE TABLE IF NOT EXISTS pet_insurance (
        id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
        clinic_id VARCHAR NOT NULL,
        pet_id VARCHAR NOT NULL,
        provider_name TEXT NOT NULL,
        policy_number TEXT NOT NULL,
        coverage_type TEXT,
        start_date TEXT,
        end_date TEXT,
        claim_contact_email TEXT,
        policy_document_url TEXT,
        notes TEXT,
        deductible_amount NUMERIC(10,2),
        annual_limit NUMERIC(10,2),
        co_pay_percentage NUMERIC(5,2),
        active_status BOOLEAN DEFAULT true,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    await database.execute(sql`
      ALTER TABLE pet_insurance
      ADD COLUMN IF NOT EXISTS attachments JSONB
    `);
    await database.execute(sql`
      CREATE TABLE IF NOT EXISTS insurance_documents (
        id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
        clinic_id VARCHAR NOT NULL,
        insurance_id VARCHAR NOT NULL,
        file_name TEXT NOT NULL,
        mime_type TEXT,
        document_url TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    await database.execute(sql`
      CREATE TABLE IF NOT EXISTS insurance_claims (
        id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
        clinic_id VARCHAR NOT NULL,
        pet_id VARCHAR NOT NULL,
        visit_id VARCHAR,
        insurance_id VARCHAR,
        bill_id VARCHAR,
        claim_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        claim_amount NUMERIC(10,2) DEFAULT 0,
        claim_status TEXT DEFAULT 'Draft',
        claim_document_url TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
  };
  const ensureWalkinEstimateColumns = async (database: any) => {
    await database.execute(sql`
      ALTER TABLE walkin_estimates
      ADD COLUMN IF NOT EXISTS pdf_url TEXT
    `);
  };
  const ensureBillingInsuranceColumns = async (database: any) => {
    await database.execute(sql`
      ALTER TABLE bills
      ADD COLUMN IF NOT EXISTS is_insurance_claim BOOLEAN DEFAULT false,
      ADD COLUMN IF NOT EXISTS insurance_policy_id VARCHAR,
      ADD COLUMN IF NOT EXISTS insurance_provider_name TEXT,
      ADD COLUMN IF NOT EXISTS insurance_coverage_percent NUMERIC(5,2),
      ADD COLUMN IF NOT EXISTS insurance_claim_amount NUMERIC(10,2)
    `);
    await database.execute(sql`
      ALTER TABLE archived_bills
      ADD COLUMN IF NOT EXISTS is_insurance_claim BOOLEAN DEFAULT false,
      ADD COLUMN IF NOT EXISTS insurance_policy_id VARCHAR,
      ADD COLUMN IF NOT EXISTS insurance_provider_name TEXT,
      ADD COLUMN IF NOT EXISTS insurance_coverage_percent NUMERIC(5,2),
      ADD COLUMN IF NOT EXISTS insurance_claim_amount NUMERIC(10,2)
    `);
    await database.execute(sql`
      ALTER TABLE walkin_invoices
      ADD COLUMN IF NOT EXISTS is_insurance_claim BOOLEAN DEFAULT false,
      ADD COLUMN IF NOT EXISTS insurance_policy_id VARCHAR,
      ADD COLUMN IF NOT EXISTS insurance_provider_name TEXT,
      ADD COLUMN IF NOT EXISTS insurance_coverage_percent NUMERIC(5,2),
      ADD COLUMN IF NOT EXISTS insurance_claim_amount NUMERIC(10,2)
    `);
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
        const unitPrice = toFiniteNumber(item?.unitPrice ?? item?.unit_price ?? item?.price ?? item?.rate, 0);
        const baseTotal = quantity * unitPrice;
        const discountPercent = toFiniteNumber(item?.discountPercent, 0);
        const discountAmount = toFiniteNumber(item?.discountAmount, 0);
        const percentDiscount = discountPercent > 0 ? baseTotal * (discountPercent / 100) : 0;
        const appliedDiscount = discountAmount > 0 ? discountAmount : percentDiscount;
        const lineTotal = toFiniteNumber(item?.lineTotal ?? item?.line_total, Math.max(0, baseTotal - appliedDiscount));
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
          stockQty: sql`GREATEST(${inventoryItems.stockQty} - ${quantity}, 0)`,
          updatedAt: new Date(),
        })
        .where(and(eq(inventoryItems.id, inventoryItemId), eq(inventoryItems.clinicId, clinicId)));
    }
  };
  /**
   * ===============================
   * ADMIN AUTH MIDDLEWARE
   * ===============================
   */
  const adminAuthMiddleware = async (req: Request, res: Response, next: Function) => {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Unauthorized - No token provided' });
      }

      const token = authHeader.substring(7); // Remove 'Bearer ' prefix
      const session = await validateAdminSession(token);

      if (!session.valid) {
        return res.status(401).json({ error: 'Unauthorized - Invalid or expired session' });
      }

      // Attach admin user to request
      (req as any).adminUser = session.user;
      next();
    } catch (error) {
      console.error('[Admin Auth Middleware] Error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  /**
   * ===============================
   * TENANT DATABASE MIDDLEWARE
   * ===============================
   */
  // Middleware to attach tenant DB to requests when clinicId is provided
  app.use('/api', async (req: Request, res: Response, next: Function) => {
    // Skip tenant DB loading for routes that handle clinicId extraction internally
    const skipTenantDbRoutes = ['/auth/login', '/auth/register', '/auth/forgot-password'];
    if (skipTenantDbRoutes.some(route => req.path.includes(route))) {
      console.log("[TENANT-MIDDLEWARE] Skipping clinicId extraction for", req.method, req.path);
      return next();
    }

    // Extract clinicId from URL path (e.g., /api/pets/clinic-001)
    const urlToCheck = req.originalUrl || req.url;
    const urlMatch = urlToCheck.match(/\/(clinic-[^\/\?]+)/i);
    const clinicId = urlMatch ? urlMatch[1] :
      (req.query.clinicId as string) ||
      (req.body?.clinicId as string);

    console.log("[TENANT-MIDDLEWARE]", req.method, req.path, "clinicId:", clinicId, "urlMatch:", urlMatch);

    let tenantKeyForRequest: string | null = null;

    // If clinicId provided, attach tenant DB to request
    if (clinicId) {
      try {
        const tenantContext = await getTenantDbForClinic(clinicId);
        tenantKeyForRequest = tenantContext.tenantKey;
        (req as any).tenantDb = tenantContext.tenantDb;
        (req as any).clinicId = clinicId;
        (req as any).tenantKey = tenantContext.tenantKey;
        console.log("[TENANT-MIDDLEWARE] Attached tenantDb for", clinicId, "tenantKey:", tenantContext.tenantKey);
      } catch (error) {
        console.error(`[Tenant] Error loading DB for clinic ${clinicId}:`, error);
        return res.status(400).json({ error: 'Invalid or unknown clinic ID' });
      }
    }

    // Clean up tenant DB connection when response finishes
    res.on('finish', () => {
      if (clinicId && (req as any).tenantDb) {
        releaseTenantDb(tenantKeyForRequest || clinicId);
      }
    });

    next();
  });

  /**
   * ===============================
   * AUTH ROUTES (MODULAR)
   * ===============================
   */
  app.use("/api/auth", authRoutes);

  /**
   * ===============================
   * SUPER ADMIN ROUTES
   * ===============================
   */

  // Super Admin Login - Updated to use database
  app.post("/api/admin/auth/login", async (req: Request, res: Response) => {
    try {
      const { username, password } = req.body;
      if (!username || !password) {
        return res
          .status(400)
          .json({ error: "Username and password are required" });
      }

      const result = await authenticateAdminUser(username, password);
      if (!result.success) {
        return res.status(401).json({ error: result.error });
      }

      res.json({
        success: true,
        token: result.token,
        username: result.user?.username,
      });
    } catch (error) {
      console.error("Admin login error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Super Admin Logout - Updated to use database
  app.post(
    "/api/admin/auth/logout",
    adminAuthMiddleware,
    async (req: Request, res: Response) => {
      try {
        const authHeader = req.headers.authorization;
        if (authHeader) {
          const token = authHeader.substring(7);
          await logoutAdminSession(token);
        }
        res.json({ success: true });
      } catch (error) {
        console.error("Admin logout error:", error);
        res.status(500).json({ error: "Internal server error" });
      }
    }
  );

  // Platform Dashboard (Aggregated Metrics)
  app.get(
    "/api/admin/dashboard",
    adminAuthMiddleware,
    async (req: Request, res: Response) => {
      try {
        // Get all clinics from PetOps
        const clinicsData = await db
          .select()
          .from(clinics)
          .execute();

        // Get metrics for each clinic
        let aggregatedMetrics = {
          totalClinics: clinicsData.length,
          activeClinics: 0,
          totalPatients: 0,
          totalAppointments: 0,
          totalVaccinations: 0,
          totalDewormings: 0,
          totalBills: 0,
          totalRevenue: 0,
          timestamp: new Date().toISOString(),
        };

        for (const clinic of clinicsData) {
          try {
            const { tenantDb: clinicDb, tenantKey } = await getTenantDbForClinic(clinic.id);
            aggregatedMetrics.activeClinics++;

            const patientCount = await clinicDb
              .select({ count: sql`count(*)` })
              .from(patients)
              .execute();
            aggregatedMetrics.totalPatients += toFiniteNumber(patientCount[0]?.count, 0);

            const appointmentCount = await clinicDb
              .select({ count: sql`count(*)` })
              .from(appointments)
              .execute();
            aggregatedMetrics.totalAppointments += toFiniteNumber(appointmentCount[0]?.count, 0);

            const vaccinationCount = await clinicDb
              .select({ count: sql`count(*)` })
              .from(vaccinations)
              .execute();
            aggregatedMetrics.totalVaccinations += toFiniteNumber(vaccinationCount[0]?.count, 0);

            const dewormingCount = await clinicDb
              .select({ count: sql`count(*)` })
              .from(dewormings)
              .execute();
            aggregatedMetrics.totalDewormings += toFiniteNumber(dewormingCount[0]?.count, 0);

            const billsData = await clinicDb
              .select({
                count: sql`count(*)`,
                totalAmount: sql`coalesce(sum("total"), 0)`,
              })
              .from(bills)
              .where(sql`status != 'cancelled'`)
              .execute();
            aggregatedMetrics.totalBills += toFiniteNumber(billsData[0]?.count, 0);
            aggregatedMetrics.totalRevenue += parseFloat(
              (billsData[0]?.totalAmount || 0).toString()
            );

            releaseTenantDb(tenantKey);
          } catch (error) {
            console.error(
              `Failed to get metrics for clinic ${clinic.id}:`,
              error
            );
          }
        }

        res.json({
          success: true,
          data: {
            ...aggregatedMetrics,
            totalRevenue: parseFloat(
              aggregatedMetrics.totalRevenue.toFixed(2)
            ),
          },
        });
      } catch (error) {
        console.error("Dashboard error:", error);
        res.status(500).json({ error: "Internal server error" });
      }
    }
  );

  // Get All Clinics with Metrics
  app.get(
    "/api/admin/clinics",
    adminAuthMiddleware,
    async (req: Request, res: Response) => {
      try {
        const clinicsData = await db
          .select()
          .from(clinics)
          .execute();

        const clinicsWithMetrics = await Promise.all(
          clinicsData.map(async (clinic: any) => {
            try {
              const { tenantDb: clinicDb, tenantKey } = await getTenantDbForClinic(clinic.id);

              const patientCount = await clinicDb
                .select({ count: sql`count(*)` })
                .from(patients)
                .execute();

              // Patients added today
              const patientsAddedTodayResult = await clinicDb
                .select({ count: sql`count(*)` })
                .from(patients)
                .where(sql`DATE(created_at) = CURRENT_DATE`)
                .execute();

              const appointmentCount = await clinicDb
                .select({ count: sql`count(*)` })
                .from(appointments)
                .execute();

              // Appointments added today
              const appointmentsAddedTodayResult = await clinicDb
                .select({ count: sql`count(*)` })
                .from(appointments)
                .where(sql`DATE(created_at) = CURRENT_DATE`)
                .execute();

              const vaccinationCount = await clinicDb
                .select({ count: sql`count(*)` })
                .from(vaccinations)
                .execute();

              const billsData = await clinicDb
                .select({
                  count: sql`count(*)`,
                  totalAmount: sql`coalesce(sum("total"), 0)`,
                })
                .from(bills)
                .where(sql`status != 'cancelled'`)
                .execute();

              // Bills added today
              const billsAddedTodayResult = await clinicDb
                .select({ count: sql`count(*)` })
                .from(bills)
                .where(sql`DATE(created_at) = CURRENT_DATE AND status != 'cancelled'`)
                .execute();

              releaseTenantDb(tenantKey);

              return {
                id: clinic.id,
                name: clinic.name,
                username: clinic.username,
                isActive: clinic.isActive,
                createdAt: clinic.createdAt,
                lastLoginAt: clinic.lastLoginAt,
                totalPatients: toFiniteNumber(patientCount[0]?.count, 0),
                patientsAddedToday: toFiniteNumber(patientsAddedTodayResult[0]?.count, 0),
                totalAppointments: toFiniteNumber(appointmentCount[0]?.count, 0),
                appointmentsAddedToday: toFiniteNumber(appointmentsAddedTodayResult[0]?.count, 0),
                totalVaccinations: toFiniteNumber(vaccinationCount[0]?.count, 0),
                totalBills: toFiniteNumber(billsData[0]?.count, 0),
                billsAddedToday: toFiniteNumber(billsAddedTodayResult[0]?.count, 0),
                totalRevenue: parseFloat(
                  (billsData[0]?.totalAmount || 0).toString()
                ),
              };
            } catch (error) {
              console.error(
                `Failed to get metrics for clinic ${clinic.id}:`,
                error
              );
              return {
                id: clinic.id,
                name: clinic.name,
                username: clinic.username,
                isActive: clinic.isActive,
                createdAt: clinic.createdAt,
                lastLoginAt: clinic.lastLoginAt,
                totalPatients: 0,
                patientsAddedToday: 0,
                totalAppointments: 0,
                appointmentsAddedToday: 0,
                totalVaccinations: 0,
                totalBills: 0,
                billsAddedToday: 0,
                totalRevenue: 0,
              };
            }
          })
        );

        res.json({
          success: true,
          data: clinicsWithMetrics,
        });
      } catch (error) {
        console.error("Clinics list error:", error);
        res.status(500).json({ error: "Internal server error" });
      }
    }
  );

  // Get Clinic Detail
  app.get(
    "/api/admin/clinics/:clinicId",
    adminAuthMiddleware,
    async (req: Request, res: Response) => {
      try {
        const { clinicId } = req.params;

        const clinicData = await db
          .select()
          .from(clinics)
          .where(eq(clinics.id, clinicId))
          .execute();

        if (!clinicData || clinicData.length === 0) {
          return res.status(404).json({ error: "Clinic not found" });
        }

        const clinic = clinicData[0];
        const { tenantDb: clinicDb, tenantKey } = await getTenantDbForClinic(clinicId);

        const patientCount = await clinicDb
          .select({ count: sql`count(*)` })
          .from(patients)
          .execute();

        const appointmentCount = await clinicDb
          .select({ count: sql`count(*)` })
          .from(appointments)
          .execute();

        const vaccinationCount = await clinicDb
          .select({ count: sql`count(*)` })
          .from(vaccinations)
          .execute();

        const dewormingCount = await clinicDb
          .select({ count: sql`count(*)` })
          .from(dewormings)
          .execute();

        const billsData = await clinicDb
          .select({
            count: sql`count(*)`,
            totalAmount: sql`coalesce(sum("total"), 0)`,
          })
          .from(bills)
          .where(sql`status != 'cancelled'`)
          .execute();

        const staffData = await clinicDb
          .select({ count: sql`count(*)` })
          .from(staff)
          .execute();

        releaseTenantDb(tenantKey);

        res.json({
          success: true,
          data: {
            id: clinic.id,
            name: clinic.name,
            username: clinic.username,
            isActive: clinic.isActive,
            createdAt: clinic.createdAt,
            lastLoginAt: clinic.lastLoginAt,
            metrics: {
              totalPatients: toFiniteNumber(patientCount[0]?.count, 0),
              totalAppointments: toFiniteNumber(appointmentCount[0]?.count, 0),
              totalVaccinations: toFiniteNumber(vaccinationCount[0]?.count, 0),
              totalDewormings: toFiniteNumber(dewormingCount[0]?.count, 0),
              totalStaff: toFiniteNumber(staffData[0]?.count, 0),
              totalBills: toFiniteNumber(billsData[0]?.count, 0),
              totalRevenue: parseFloat(
                (billsData[0]?.totalAmount || 0).toString()
              ),
            },
          },
        });
      } catch (error) {
        console.error("Clinic detail error:", error);
        res.status(500).json({ error: "Internal server error" });
      }
    }
  );

  // Get recent broadcast history (across clinics or filtered by clinicId)
  app.get(
    "/api/admin/broadcasts",
    adminAuthMiddleware,
    async (req: Request, res: Response) => {
      try {
        const clinicIdFilter = typeof req.query.clinicId === "string" ? req.query.clinicId : undefined;
        const limit = Math.min(Math.max(parseInt(String(req.query.limit || "20"), 10) || 20, 1), 100);

        const clinicsData = clinicIdFilter
          ? await db.select().from(clinics).where(eq(clinics.id, clinicIdFilter)).execute()
          : await db.select().from(clinics).execute();

        const allBroadcasts: any[] = [];

        for (const clinic of clinicsData) {
          let tenantContext: Awaited<ReturnType<typeof getTenantDbForClinic>> | null = null;
          try {
            tenantContext = await getTenantDbForClinic(clinic.id);
            const rows = await tenantContext.tenantDb
              .select()
              .from(broadcasts)
              .orderBy(desc(broadcasts.createdAt))
              .limit(limit)
              .execute();

            for (const row of rows) {
              allBroadcasts.push({
                ...row,
                clinicName: clinic.name,
              });
            }
          } catch (error) {
            console.error(`[Admin API] Failed to load broadcasts for clinic ${clinic.id}:`, error);
          } finally {
            if (tenantContext?.tenantKey) {
              releaseTenantDb(tenantContext.tenantKey);
            }
          }
        }

        const sorted = allBroadcasts
          .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime())
          .slice(0, limit);

        res.json({ success: true, data: sorted });
      } catch (error) {
        console.error("[Admin API] Broadcast history error:", error);
        res.status(500).json({ success: false, error: "Internal server error" });
      }
    }
  );

  // Send broadcast message to a specific clinic tenant
  app.post(
    "/api/admin/broadcasts",
    adminAuthMiddleware,
    async (req: Request, res: Response) => {
      let tenantContext: Awaited<ReturnType<typeof getTenantDbForClinic>> | null = null;
      try {
        const {
          clinicId,
          title,
          description,
          imageUrl,
          type,
          startDate,
          endDate,
          active,
        } = req.body || {};

        if (!clinicId || !title) {
          return res.status(400).json({
            success: false,
            error: "clinicId and title are required",
          });
        }

        tenantContext = await getTenantDbForClinic(String(clinicId));
        const database = tenantContext.tenantDb;

        const inserted = await database
          .insert(broadcasts)
          .values({
            clinicId: String(clinicId),
            title: String(title),
            description: description ? String(description) : null,
            imageUrl: imageUrl ? String(imageUrl) : null,
            type: type ? String(type) : "announcement",
            startDate: startDate ? new Date(startDate) : new Date(),
            endDate: endDate ? new Date(endDate) : null,
            active: active !== false,
          })
          .returning();

        res.json({
          success: true,
          data: Array.isArray(inserted) ? inserted[0] : (inserted as any)[0],
        });
      } catch (error) {
        console.error("[Admin API] Send broadcast error:", error);
        res.status(500).json({ success: false, error: "Internal server error" });
      } finally {
        if (tenantContext?.tenantKey) {
          releaseTenantDb(tenantContext.tenantKey);
        }
      }
    }
  );

  // Get All Patients Across All Clinics (with filtering)
  app.get(
    "/api/admin/patients",
    adminAuthMiddleware,
    async (req: Request, res: Response) => {
      try {
        const {
          species,
          breed,
          gender,
          clinicId,
          search,
          limit = "50",
          offset = "0",
        } = req.query;

        console.log('[GET /api/admin/patients] Params:', { species, breed, gender, clinicId, search, limit, offset });

        const limitNum = parseInt(limit as string);
        const offsetNum = parseInt(offset as string);

        // Get all clinics or specific clinic
        const clinicsData = clinicId
          ? await db.select().from(clinics).where(eq(clinics.id, clinicId as string)).execute()
          : await db.select().from(clinics).execute();

        console.log(`[GET /api/admin/patients] Found ${clinicsData.length} clinics to query`);

        let allPatients: any[] = [];

        // Query each clinic database
        for (const clinic of clinicsData) {
          let clinicDb: any = null;
          let tenantKey: string | null = null;
          try {
            console.log(`[GET /api/admin/patients] Querying clinic: ${clinic.id}`);
            const tenantContext = await getTenantDbForClinic(clinic.id);
            clinicDb = tenantContext.tenantDb;
            tenantKey = tenantContext.tenantKey;

            // Query raw rows to support tenant schema drift (some clinics may not
            // have all columns like is_walk_in).
            const patientsResult = await clinicDb.execute(sql`SELECT * FROM patients`);
            const patientsRows = (patientsResult?.rows || []) as any[];

            const normalizedPatients = patientsRows.map((p: any) => ({
              id: p.id,
              petName: p.pet_name ?? p.petName ?? p.name ?? '',
              species: p.species ?? '',
              breed: p.breed ?? '',
              gender: p.gender ?? '',
              age: Number(p.age ?? 0),
              ownerName: p.owner_name ?? p.ownerName ?? p.owner ?? '',
              ownerPhone: p.owner_phone ?? p.ownerPhone ?? '',
              ownerAddress: p.owner_address ?? p.ownerAddress ?? '',
              createdAt: p.created_at ?? p.createdAt ?? null,
            }));

            const loweredSearch = String(search || '').toLowerCase();
            const loweredSpecies = String(species || '').toLowerCase();
            const loweredBreed = String(breed || '').toLowerCase();
            const loweredGender = String(gender || '').toLowerCase();

            const patientsData = normalizedPatients.filter((p: any) => {
              if (loweredSpecies && String(p.species || '').toLowerCase() !== loweredSpecies) {
                return false;
              }

              if (loweredBreed && !String(p.breed || '').toLowerCase().includes(loweredBreed)) {
                return false;
              }

              if (loweredGender && String(p.gender || '').toLowerCase() !== loweredGender) {
                return false;
              }

              if (loweredSearch) {
                const haystack = [p.petName, p.ownerName, p.ownerPhone]
                  .map((v) => String(v || '').toLowerCase())
                  .join(' ');
                if (!haystack.includes(loweredSearch)) {
                  return false;
                }
              }

              return true;
            });
            console.log(`[GET /api/admin/patients] Clinic ${clinic.id}: Found ${patientsData.length} patients`);

            // Add clinic info to each patient
            const patientsWithClinic = patientsData.map((p: any) => ({
              ...p,
              clinicId: clinic.id,
              clinicName: clinic.name,
            }));

            allPatients.push(...patientsWithClinic);
          } catch (error) {
            console.error(`[GET /api/admin/patients] Error querying clinic ${clinic.id}:`, error);
          } finally {
            if (clinicDb && tenantKey) {
              try {
                releaseTenantDb(tenantKey);
              } catch (e) {
                console.warn(`[GET /api/admin/patients] Error releasing clinic ${clinic.id}:`, e);
              }
            }
          }
        }

        console.log(`[GET /api/admin/patients] Total patients collected: ${allPatients.length}`);

        // Sort by creation date (newest first)
        allPatients.sort((a, b) => {
          const dateA = new Date(a.createdAt || 0).getTime();
          const dateB = new Date(b.createdAt || 0).getTime();
          return dateB - dateA;
        });

        // Apply pagination
        const total = allPatients.length;
        const paginatedPatients = allPatients.slice(offsetNum, offsetNum + limitNum);

        console.log(`[GET /api/admin/patients] Returning ${paginatedPatients.length} of ${total} patients`);

        res.json({
          success: true,
          data: {
            patients: paginatedPatients,
            total,
            limit: limitNum,
            offset: offsetNum,
            hasMore: offsetNum + limitNum < total,
          },
        });
      } catch (error) {
        console.error("[GET /api/admin/patients] Patients list error:", error);
        res.status(500).json({ error: "Internal server error" });
      }
    }
  );

  /**
   * ===============================
   * ADMIN DATA SYNC & CENTRALIZED REGISTRY
   * ===============================
   */

  // Trigger data sync for a specific clinic
  app.post(
    "/api/admin/sync/clinic/:clinicId",
    adminAuthMiddleware,
    async (req: Request, res: Response) => {
      try {
        const { clinicId } = req.params;
        
        // Get tenant DB name from PetOps database
        const tenantResult = await db.execute(
          sql`SELECT db_name FROM tenants WHERE clinic_id = ${clinicId}`
        );

        if (!tenantResult.rows || tenantResult.rows.length === 0) {
          return res.status(404).json({ error: "Clinic not found" });
        }

        const dbName = (tenantResult.rows[0] as any).db_name;
        const result = await syncClinicData(clinicId, dbName);

        res.json({
          success: result.success,
          message: `Data sync ${result.success ? "completed" : "failed"} for clinic ${clinicId}`,
          results: result.results,
        });
      } catch (error) {
        console.error("[Admin API] Sync clinic error:", error);
        res.status(500).json({ error: "Internal server error" });
      }
    }
  );

  // Trigger data sync for all clinics
  app.post(
    "/api/admin/sync/all",
    adminAuthMiddleware,
    async (req: Request, res: Response) => {
      try {
        // Run sync in background
        syncAllClinics().catch(error => {
          console.error("[Admin API] Background sync error:", error);
        });

        res.json({
          success: true,
          message: "Data synchronization started for all clinics",
        });
      } catch (error) {
        console.error("[Admin API] Sync all error:", error);
        res.status(500).json({ error: "Internal server error" });
      }
    }
  );

  // Get centralized patient registry with filtering
  app.get(
    "/api/admin/registry/patients",
    adminAuthMiddleware,
    async (req: Request, res: Response) => {
      try {
        const {
          species,
          breed,
          gender,
          clinicId,
          search,
          limit = '20',
          offset = '0',
        } = req.query;

        let query = `
          SELECT 
            id,
            clinic_id,
            clinic_name,
            patient_id,
            pet_name,
            pet_species,
            pet_breed,
            pet_gender,
            pet_age_years,
            pet_age_months,
            owner_name,
            owner_phone,
            owner_email,
            owner_location,
            created_at,
            updated_at
          FROM patient_registry
          WHERE is_active = true
        `;

        const params: any[] = [];
        let paramIndex = 1;

        // Add filters
        if (clinicId) {
          query += ` AND clinic_id = $${paramIndex}`;
          params.push(clinicId);
          paramIndex++;
        }

        if (species) {
          query += ` AND LOWER(pet_species) = LOWER($${paramIndex})`;
          params.push(species);
          paramIndex++;
        }

        if (breed) {
          query += ` AND LOWER(pet_breed) LIKE LOWER($${paramIndex})`;
          params.push(`%${breed}%`);
          paramIndex++;
        }

        if (gender) {
          query += ` AND LOWER(pet_gender) = LOWER($${paramIndex})`;
          params.push(gender);
          paramIndex++;
        }

        if (search) {
          query += ` AND (
            LOWER(pet_name) LIKE LOWER($${paramIndex}) OR
            LOWER(owner_name) LIKE LOWER($${paramIndex}) OR
            LOWER(owner_phone) LIKE LOWER($${paramIndex}) OR
            LOWER(owner_email) LIKE LOWER($${paramIndex})
          )`;
          params.push(`%${search}%`);
          paramIndex++;
        }

        // Add sorting and pagination
        query += ` ORDER BY updated_at DESC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
        params.push(parseInt(limit as string), parseInt(offset as string));

        // Get total count
        let countQuery = `SELECT COUNT(*) as total FROM patient_registry WHERE is_active = true`;
        const countParams = params.slice(0, -2);
        if (countParams.length > 0) {
          const whereClauses = query.match(/AND[^L]+/g);
          if (whereClauses) {
            countQuery += ' ' + whereClauses.join(' ');
          }
        }

        const countResult = await adminDb.query(countQuery, countParams);
        const total = parseInt(countResult.rows[0]?.total || '0');

        // Get paginated results
        const result = await adminDb.query(query, params);

        res.json({
          success: true,
          data: result.rows,
          pagination: {
            total,
            limit: parseInt(limit as string),
            offset: parseInt(offset as string),
            hasMore: parseInt(offset as string) + result.rows.length < total,
          },
        });
      } catch (error) {
        console.error("[GET /api/admin/registry/patients] Error:", error);
        res.status(500).json({ error: "Internal server error" });
      }
    }
  );

  // Get billing summary
  app.get(
    "/api/admin/billing/summary",
    adminAuthMiddleware,
    async (req: Request, res: Response) => {
      try {
        const { clinicId, startDate, endDate } = req.query;

        let query = `
          SELECT 
            clinic_id,
            clinic_name,
            summary_date,
            total_bills_generated,
            total_amount,
            total_paid,
            total_pending
          FROM billing_summary
          WHERE 1=1
        `;

        const params: any[] = [];
        let paramIndex = 1;

        if (clinicId) {
          query += ` AND clinic_id = $${paramIndex}`;
          params.push(clinicId);
          paramIndex++;
        }

        if (startDate) {
          query += ` AND summary_date >= $${paramIndex}`;
          params.push(startDate);
          paramIndex++;
        }

        if (endDate) {
          query += ` AND summary_date <= $${paramIndex}`;
          params.push(endDate);
          paramIndex++;
        }

        query += ` ORDER BY summary_date DESC LIMIT 90`;

        const result = await adminDb.query(query, params);

        // Calculate totals
        const totals = result.rows.reduce((acc, row) => ({
          totalBills: acc.totalBills + parseInt(row.total_bills_generated),
          totalAmount: acc.totalAmount + parseFloat(row.total_amount),
          totalPaid: acc.totalPaid + parseFloat(row.total_paid),
          totalPending: acc.totalPending + parseFloat(row.total_pending),
        }), { totalBills: 0, totalAmount: 0, totalPaid: 0, totalPending: 0 });

        res.json({
          success: true,
          data: result.rows,
          summary: totals,
        });
      } catch (error) {
        console.error("[Admin API] Billing summary error:", error);
        res.status(500).json({ error: "Internal server error" });
      }
    }
  );

  // Get clinic overview
  app.get(
    "/api/admin/clinics/overview",
    adminAuthMiddleware,
    async (req: Request, res: Response) => {
      try {
        const result = await adminDb.query(`
          SELECT * FROM clinic_overview
          ORDER BY clinic_id
        `);

        res.json({
          success: true,
          data: result.rows,
        });
      } catch (error) {
        console.error("[Admin API] Clinic overview error:", error);
        res.status(500).json({ error: "Internal server error" });
      }
    }
  );

  // Get data sync logs
  app.get(
    "/api/admin/sync/logs",
    adminAuthMiddleware,
    async (req: Request, res: Response) => {
      try {
        const { clinicId, limit = '50' } = req.query;

        let query = ` SELECT * FROM data_sync_log
        `;

        const params: any[] = [];

        if (clinicId) {
          query += ` WHERE clinic_id = $1`;
          params.push(clinicId);
        }

        query += ` ORDER BY started_at DESC LIMIT $${params.length + 1}`;
        params.push(parseInt(limit as string));

        const result = await adminDb.query(query, params);

        res.json({
          success: true,
          data: result.rows,
        });
      } catch (error) {
        console.error("[Admin API] Sync logs error:", error);
        res.status(500).json({ error: "Internal server error" });
      }
    }
  );

    /**
     * ===============================
     * ACTIVITY LOGGING
     * ===============================
     */

    // Get Platform Activity Summary
    app.get(
      "/api/admin/activity/summary",
      adminAuthMiddleware,
      async (req: Request, res: Response) => {
        try {
          const days = parseInt((req.query.days as string) || "7");
          const summary = await getPlatformActivitySummary(days);
          res.json({ success: true, data: summary });
        } catch (error) {
          console.error("Activity summary error:", error);
          res.status(500).json({ error: "Internal server error" });
        }
      }
    );

    // Get Activity Logs with Filtering
    app.get(
      "/api/admin/activity/logs",
      adminAuthMiddleware,
      async (req: Request, res: Response) => {
        try {
          const clinicId = req.query.clinicId as string | undefined;
          const actionType = req.query.actionType as string | undefined;
          const entityType = req.query.entityType as string | undefined;
          const limit = parseInt((req.query.limit as string) || "100");
          const offset = parseInt((req.query.offset as string) || "0");

          const logs = await getActivityLogs({
            clinicId,
            actionType,
            entityType,
            limit,
            offset,
          });

          res.json({ success: true, data: logs });
        } catch (error) {
          console.error("Activity logs error:", error);
          res.status(500).json({ error: "Internal server error" });
        }
      }
    );

    // Get Clinic Activity Summary
    app.get(
      "/api/admin/clinics/:clinicId/activity",
      adminAuthMiddleware,
      async (req: Request, res: Response) => {
        try {
          const { clinicId } = req.params;
          const days = parseInt((req.query.days as string) || "7");
          const summary = await getClinicActivitySummaryFromLogs(clinicId, days);
          res.json({ success: true, data: summary });
        } catch (error) {
          console.error("Clinic activity summary error:", error);
          res.status(500).json({ error: "Internal server error" });
        }
      }
    );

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
        .set({ ...updates, updatedAt: new Date() })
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

      res.json(pet);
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

      res.json(petsList);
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
        updatedAt: new Date(),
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

      const now = new Date();

      const reminderIds: string[] = [];
      const appointmentIds: string[] = [];
      const vaccinationIds: string[] = [];
      const dewormingIds: string[] = [];
      const billIdsForCalendar: string[] = [];

      await database.transaction(async (tx: any) => {
        await tx.insert(archivedPatients).values({ ...patient, status: "archived" });
        await tx.delete(patients).where(eq(patients.id, id));

        const byPatient = (table: any) => and(eq(table.patientId, id), eq(table.clinicId, clinicId));

        const prescriptionsRows = await tx.select().from(prescriptions).where(byPatient(prescriptions));
        if (prescriptionsRows.length) {
          await tx.insert(archivedPrescriptions).values(prescriptionsRows.map((row: any) => ({ ...row, archivedAt: now })));
          await tx.delete(prescriptions).where(byPatient(prescriptions));
        }

        const prescriptionIds = prescriptionsRows.map((row: any) => row.id);
        if (prescriptionIds.length) {
          const items = await tx.select().from(prescriptionItems).where(inArray(prescriptionItems.prescriptionId, prescriptionIds));
          if (items.length) {
            await tx.insert(archivedPrescriptionItems).values(items.map((row: any) => ({ ...row, archivedAt: now })));
            await tx.delete(prescriptionItems).where(inArray(prescriptionItems.prescriptionId, prescriptionIds));
          }
        }

        const appointmentsRows = await tx.select().from(appointments).where(byPatient(appointments));
        if (appointmentsRows.length) {
          appointmentIds.push(...appointmentsRows.map((row: any) => row.id));
          await tx.insert(archivedAppointments).values(appointmentsRows.map((row: any) => ({ ...row, archivedAt: now })));
          await tx.delete(appointments).where(byPatient(appointments));
        }

        const diagnosesRows = await tx.select().from(diagnoses).where(byPatient(diagnoses));
        if (diagnosesRows.length) {
          await tx.insert(archivedDiagnoses).values(diagnosesRows.map((row: any) => ({ ...row, archivedAt: now })));
          await tx.delete(diagnoses).where(byPatient(diagnoses));
        }

        const proceduresRows = await tx.select().from(procedures).where(byPatient(procedures));
        if (proceduresRows.length) {
          await tx.insert(archivedProcedures).values(proceduresRows.map((row: any) => ({ ...row, archivedAt: now })));
          await tx.delete(procedures).where(byPatient(procedures));
        }

        const vaccinationsRows = await tx.select().from(vaccinations).where(byPatient(vaccinations));
        if (vaccinationsRows.length) {
          vaccinationIds.push(...vaccinationsRows.map((row: any) => row.id));
          await tx.insert(archivedVaccinations).values(vaccinationsRows.map((row: any) => ({ ...row, archivedAt: now })));
          await tx.delete(vaccinations).where(byPatient(vaccinations));
        }

        const dewormingsRows = await tx.select().from(dewormings).where(byPatient(dewormings));
        if (dewormingsRows.length) {
          dewormingIds.push(...dewormingsRows.map((row: any) => row.id));
          await tx.insert(archivedDewormings).values(dewormingsRows.map((row: any) => ({ ...row, archivedAt: now })));
          await tx.delete(dewormings).where(byPatient(dewormings));
        }

        const billsRows = await tx.select().from(bills).where(byPatient(bills));
        if (billsRows.length) {
          billIdsForCalendar.push(...billsRows.map((row: any) => row.id));
          await tx.insert(archivedBills).values(billsRows.map((row: any) => ({ ...row, archivedAt: now })));
          await tx.delete(bills).where(byPatient(bills));
        }

        const billIds = billsRows.map((row: any) => row.id);
        if (billIds.length) {
          const items = await tx.select().from(billItems).where(inArray(billItems.billId, billIds));
          if (items.length) {
            await tx.insert(archivedBillItems).values(items.map((row: any) => ({ ...row, archivedAt: now })));
            await tx.delete(billItems).where(inArray(billItems.billId, billIds));
          }
        }

        const estimatesRows = await tx.select().from(estimates).where(byPatient(estimates));
        if (estimatesRows.length) {
          await tx.insert(archivedEstimates).values(estimatesRows.map((row: any) => ({ ...row, archivedAt: now })));
          await tx.delete(estimates).where(byPatient(estimates));
        }

        const remindersRows = await tx.select().from(reminders).where(byPatient(reminders));
        if (remindersRows.length) {
          reminderIds.push(...remindersRows.map((row: any) => row.id));
          await tx.delete(reminders).where(byPatient(reminders));
        }

        await tx.delete(archivedReminders).where(byPatient(archivedReminders));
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
      res.json(list);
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

      await database.transaction(async (tx: any) => {
        await tx.insert(patients).values({ ...archived, status: "active" });
        await tx.delete(archivedPatients).where(eq(archivedPatients.id, id));

        const byPatient = (table: any) => and(eq(table.patientId, id), eq(table.clinicId, clinicId));

        const archivedPrescriptionsRows = await tx.select().from(archivedPrescriptions).where(byPatient(archivedPrescriptions));
        if (archivedPrescriptionsRows.length) {
          await tx.insert(prescriptions).values(archivedPrescriptionsRows.map(({ archivedAt, ...row }: any) => row));
          await tx.delete(archivedPrescriptions).where(byPatient(archivedPrescriptions));
        }

        const prescriptionIds = archivedPrescriptionsRows.map((row: any) => row.id);
        if (prescriptionIds.length) {
          const items = await tx.select().from(archivedPrescriptionItems).where(inArray(archivedPrescriptionItems.prescriptionId, prescriptionIds));
          if (items.length) {
            await tx.insert(prescriptionItems).values(items.map(({ archivedAt, ...row }: any) => row));
            await tx.delete(archivedPrescriptionItems).where(inArray(archivedPrescriptionItems.prescriptionId, prescriptionIds));
          }
        }

        const archivedAppointmentsRows = await tx.select().from(archivedAppointments).where(byPatient(archivedAppointments));
        if (archivedAppointmentsRows.length) {
          const rows = archivedAppointmentsRows.map(({ archivedAt, ...row }: any) => row);
          restoredAppointments.push(...rows);
          await tx.insert(appointments).values(rows);
          await tx.delete(archivedAppointments).where(byPatient(archivedAppointments));
        }

        const archivedDiagnosesRows = await tx.select().from(archivedDiagnoses).where(byPatient(archivedDiagnoses));
        if (archivedDiagnosesRows.length) {
          await tx.insert(diagnoses).values(archivedDiagnosesRows.map(({ archivedAt, ...row }: any) => row));
          await tx.delete(archivedDiagnoses).where(byPatient(archivedDiagnoses));
        }

        const archivedProceduresRows = await tx.select().from(archivedProcedures).where(byPatient(archivedProcedures));
        if (archivedProceduresRows.length) {
          await tx.insert(procedures).values(archivedProceduresRows.map(({ archivedAt, ...row }: any) => row));
          await tx.delete(archivedProcedures).where(byPatient(archivedProcedures));
        }

        const archivedVaccinationsRows = await tx.select().from(archivedVaccinations).where(byPatient(archivedVaccinations));
        if (archivedVaccinationsRows.length) {
          const rows = archivedVaccinationsRows.map(({ archivedAt, ...row }: any) => row);
          restoredVaccinations.push(...rows);
          await tx.insert(vaccinations).values(rows);
          await tx.delete(archivedVaccinations).where(byPatient(archivedVaccinations));
        }

        const archivedDewormingsRows = await tx.select().from(archivedDewormings).where(byPatient(archivedDewormings));
        if (archivedDewormingsRows.length) {
          const rows = archivedDewormingsRows.map(({ archivedAt, ...row }: any) => row);
          restoredDewormings.push(...rows);
          await tx.insert(dewormings).values(rows);
          await tx.delete(archivedDewormings).where(byPatient(archivedDewormings));
        }

        const archivedBillsRows = await tx.select().from(archivedBills).where(byPatient(archivedBills));
        if (archivedBillsRows.length) {
          const rows = archivedBillsRows.map(({ archivedAt, ...row }: any) => row);
          restoredBills.push(...rows);
          await tx.insert(bills).values(rows);
          await tx.delete(archivedBills).where(byPatient(archivedBills));
        }

        const billIds = archivedBillsRows.map((row: any) => row.id);
        if (billIds.length) {
          const items = await tx.select().from(archivedBillItems).where(inArray(archivedBillItems.billId, billIds));
          if (items.length) {
            await tx.insert(billItems).values(items.map(({ archivedAt, ...row }: any) => row));
            await tx.delete(archivedBillItems).where(inArray(archivedBillItems.billId, billIds));
          }
        }

        const archivedEstimatesRows = await tx.select().from(archivedEstimates).where(byPatient(archivedEstimates));
        if (archivedEstimatesRows.length) {
          await tx.insert(estimates).values(archivedEstimatesRows.map(({ archivedAt, ...row }: any) => row));
          await tx.delete(archivedEstimates).where(byPatient(archivedEstimates));
        }

        const archivedRemindersRows = await tx.select().from(archivedReminders).where(byPatient(archivedReminders));
        if (archivedRemindersRows.length) {
          const rows = archivedRemindersRows.map(({ archivedAt, ...row }: any) => row);
          restoredReminders.push(...rows);
          await tx.insert(reminders).values(rows);
          await tx.delete(archivedReminders).where(byPatient(archivedReminders));
        }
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

      let scheduledAt: Date | null = null;
      if (body.scheduledAt) {
        const parsed = parseAppointmentDateTime(body.scheduledAt);
        scheduledAt = parsed && !isNaN(parsed.getTime()) ? parsed : null;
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
        `Created appointment for patient ${patientId} on ${scheduledAt?.toISOString() || 'TBD'}`,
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
        updates.scheduledAt = parsed && !isNaN(parsed.getTime()) ? parsed : null;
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
            price: payload.price ?? existingItem.price,
            stockQty: nextQty,
            minStock: payload.minStock ?? existingItem.minStock,
            type: payload.type ?? existingItem.type,
            isActive: payload.isActive ?? existingItem.isActive,
            updatedAt: new Date(),
          })
          .where(and(eq(inventoryItems.id, existingItem.id), eq(inventoryItems.clinicId, clinicId)))
          .returning();

        item = Array.isArray(updated) ? updated[0] : (updated as any)[0];
      } else {
        const inserted = await database
          .insert(inventoryItems)
          .values({ ...payload, name: rawName })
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
        .set(req.body)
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
          stockQty: sql`GREATEST(${inventoryItems.stockQty} - ${quantity}, 0)`,
          updatedAt: new Date(),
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

      if (clinicId === CLINIC_001) {
        const result = await database.execute(sql`
          select
            id,
            clinic_id as "clinicId",
            patient_id as "patientId",
            staff_id as "staffId",
            subtotal,
            discount,
            tax,
            total,
            billable,
            status,
            paid_amount as "paidAmount",
            balance_amount as "balanceAmount",
            ref,
            date,
            time,
            notes,
            payment_mode as "paymentMode",
            items,
            discount_percent as "discountPercent",
            tax_percent as "taxPercent"
          from bills
          where clinic_id = ${clinicId}
        `);
        const rows = (result as any).rows ?? result;
        const list = Array.isArray(rows)
          ? rows.map((row: any) => ({
              ...row,
              items: normalizeItems(row.items),
            }))
          : [];
        res.json(list);
        return;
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

      res.json(list.map((bill: any) => ({
        ...bill,
        items: itemsByBillId.get(bill.id) || [],
      })));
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
      const toNumber = (value: any, fallback = 0) => {
        const num = Number(value);
        return Number.isFinite(num) ? num : fallback;
      };

      const subtotal = toNumber(body.subtotal, toNumber(body.total, 0));
      const discount = toNumber(body.discount, toNumber(body.discountAmount, 0));
      const discountPercent = toNumber(body.discountPercent, 0);
      const taxPercent = toNumber(body.taxPercent, 0);
      const tax = toNumber(body.tax, Math.max(0, (subtotal - discount) * (taxPercent / 100)));
      const total = toNumber(body.total, Math.max(0, subtotal - discount + tax));
      const incomingStatus = body.status || body.paymentStatus;

      if (resolvedClinicId === CLINIC_001) {
        const staffId = body.staffId || body.responsibleStaffId || body.responsible || body.staff || "unknown";
        const items = Array.isArray(body.items) ? body.items : [];
        const itemsSql = toJsonbSql(items);
        const discountPercent = toNullable(body.discountPercent);
        const taxPercentValue = toNullable(body.taxPercent);
        const result = await database.execute(sql`
          insert into bills (
            clinic_id,
            patient_id,
            staff_id,
            subtotal,
            discount,
            tax,
            total,
            billable,
            status,
            paid_amount,
            balance_amount,
            ref,
            date,
            time,
            notes,
            payment_mode,
            is_insurance_claim,
            insurance_policy_id,
            insurance_provider_name,
            insurance_coverage_percent,
            insurance_claim_amount,
            items,
            discount_percent,
            tax_percent
          ) values (
            ${resolvedClinicId},
            ${resolvedPatientId},
            ${staffId},
            ${subtotal},
            ${discount},
            ${tax},
            ${total},
            ${body.billable ?? true},
            ${body.status || body.paymentStatus},
            ${body.paidAmount},
            ${body.balanceAmount},
            ${body.ref},
            ${body.date},
            ${body.time},
            ${body.notes},
            ${body.paymentMode},
            ${Boolean(body.isInsuranceClaim)},
            ${toNullable(body.insurancePolicyId)},
            ${toNullable(body.insuranceProviderName)},
            ${toNullable(body.insuranceCoveragePercent)},
            ${toNullable(body.insuranceClaimAmount)},
            ${itemsSql},
            ${discountPercent},
            ${taxPercentValue}
          ) returning *
        `);
        const rows = (result as any).rows ?? result;
        const bill = Array.isArray(rows) ? rows[0] : rows;
        if (!bill) {
          return res.status(404).json({ error: "Bill not found" });
        }
        if (bill) {
          bill.items = normalizeItems(bill.items);
        }
        try {
          await syncBillToCalendar(database, resolvedClinicId, bill);
        } catch (error) {
          console.error("Failed to sync bill to calendar:", error);
        }
        if (isStockDecrementStatus(incomingStatus)) {
          try {
            await decrementInventoryForBillItems(database, resolvedClinicId, items);
          } catch (error) {
            console.error("Failed to decrement inventory for paid bill:", error);
          }
        }
        
        // Log activity
        await logAdminActivity(
          resolvedClinicId,
          'create',
          resolvedClinicId || 'system',
          'bill',
          bill.id,
          `Created bill for patient ${resolvedPatientId} - Total: ₨${total.toFixed(2)} - Status: ${incomingStatus}`,
          req
        );
        
        res.json(bill);
        return;
      }

      const normalizedBill = {
        clinicId: resolvedClinicId,
        patientId: resolvedPatientId,
        staffId: body.staffId || body.responsibleStaffId || body.responsible || body.staff,
        subtotal,
        discount,
        discountPercent,
        tax,
        taxPercent,
        total,
        billable: body.billable ?? true,
        pdfUrl: body.pdfUrl,
        status: body.status || body.paymentStatus || (toNumber(body.paidAmount, 0) > 0 ? "paid" : undefined),
        paidAmount: body.paidAmount,
        balanceAmount: body.balanceAmount,
        ref: body.ref,
        date: body.date,
        time: body.time,
        notes: body.notes,
        paymentMode: body.paymentMode,
        isInsuranceClaim: Boolean(body.isInsuranceClaim),
        insurancePolicyId: body.insurancePolicyId,
        insuranceProviderName: body.insuranceProviderName,
        insuranceCoveragePercent: body.insuranceCoveragePercent,
        insuranceClaimAmount: body.insuranceClaimAmount,
      };

      const inserted = await database
        .insert(bills)
        .values(normalizedBill)
        .returning();

      const bill = Array.isArray(inserted) ? inserted[0] : (inserted as any)[0];
      const items = normalizeItems(body.items);
      const billItemRows = bill?.id ? buildBillItemRows(bill.id, items) : [];
      if (bill?.id && billItemRows.length) {
        await database.insert(billItems).values(billItemRows as any);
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
      res.json(bill);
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
      const toNumber = (value: any, fallback = 0) => {
        const num = Number(value);
        return Number.isFinite(num) ? num : fallback;
      };

      const subtotal = toNumber(body.subtotal, undefined as any);
      const discount = toNumber(body.discount, toNumber(body.discountAmount, undefined as any));
      const discountPercent = toNumber(body.discountPercent, undefined as any);
      const taxPercent = toNumber(body.taxPercent, 0);
      const tax = body.tax !== undefined
        ? toNumber(body.tax, 0)
        : (subtotal !== undefined && discount !== undefined
          ? Math.max(0, (subtotal - discount) * (taxPercent / 100))
          : undefined);
      const total = toNumber(body.total, undefined as any);
      const incomingStatus = body.status || body.paymentStatus;
      let priorStatus: any = undefined;

      if (isStockDecrementStatus(incomingStatus)) {
        try {
          if (resolvedClinicId === CLINIC_001) {
            const priorResult = await database.execute(sql`
              select status from bills where id = ${id}
            `);
            const priorRows = (priorResult as any).rows ?? priorResult;
            priorStatus = Array.isArray(priorRows) ? priorRows[0]?.status : (priorRows as any)?.status;
          } else {
            const priorRows = await database
              .select({ status: bills.status })
              .from(bills)
              .where(eq(bills.id, id));
            priorStatus = Array.isArray(priorRows) ? priorRows[0]?.status : (priorRows as any)?.status;
          }
        } catch (error) {
          console.error("Failed to load existing bill status:", error);
        }
      }
      const shouldDecrement = isStockDecrementStatus(incomingStatus) && !isStockDecrementStatus(priorStatus);

      if (resolvedClinicId === CLINIC_001) {
        const staffId = body.staffId || body.responsibleStaffId || body.responsible || body.staff;
        const items = body.items === undefined ? null : (Array.isArray(body.items) ? body.items : []);
        const itemsSql = toJsonbSql(items);
        const result = await database.execute(sql`
          update bills set
            clinic_id = coalesce(${toNullable(resolvedClinicId)}, clinic_id),
            patient_id = coalesce(${toNullable(resolvedPatientId)}, patient_id),
            staff_id = coalesce(${toNullable(staffId)}, staff_id),
            subtotal = coalesce(${toNullable(subtotal)}, subtotal),
            discount = coalesce(${toNullable(discount)}, discount),
            tax = coalesce(${toNullable(tax)}, tax),
            total = coalesce(${toNullable(total)}, total),
            billable = coalesce(${toNullable(body.billable)}, billable),
            status = coalesce(${toNullable(body.status || body.paymentStatus)}, status),
            paid_amount = coalesce(${toNullable(body.paidAmount)}, paid_amount),
            balance_amount = coalesce(${toNullable(body.balanceAmount)}, balance_amount),
            ref = coalesce(${toNullable(body.ref)}, ref),
            date = coalesce(${toNullable(body.date)}, date),
            time = coalesce(${toNullable(body.time)}, time),
            notes = coalesce(${toNullable(body.notes)}, notes),
            payment_mode = coalesce(${toNullable(body.paymentMode)}, payment_mode),
            is_insurance_claim = coalesce(${toNullable(body.isInsuranceClaim)}, is_insurance_claim),
            insurance_policy_id = coalesce(${toNullable(body.insurancePolicyId)}, insurance_policy_id),
            insurance_provider_name = coalesce(${toNullable(body.insuranceProviderName)}, insurance_provider_name),
            insurance_coverage_percent = coalesce(${toNullable(body.insuranceCoveragePercent)}, insurance_coverage_percent),
            insurance_claim_amount = coalesce(${toNullable(body.insuranceClaimAmount)}, insurance_claim_amount),
            items = coalesce(${itemsSql}, items),
            discount_percent = coalesce(${toNullable(body.discountPercent)}, discount_percent),
            tax_percent = coalesce(${toNullable(body.taxPercent)}, tax_percent)
          where id = ${id}
          returning *
        `);
        const rows = (result as any).rows ?? result;
        const bill = Array.isArray(rows) ? rows[0] : rows;
        if (bill) {
          bill.items = normalizeItems(bill.items);
        }
        try {
          await syncBillToCalendar(database, resolvedClinicId, bill);
        } catch (error) {
          console.error("Failed to sync bill to calendar:", error);
        }
        if (shouldDecrement) {
          const itemsForStock = items !== null ? items : bill?.items;
          try {
            await decrementInventoryForBillItems(database, resolvedClinicId, itemsForStock);
          } catch (error) {
            console.error("Failed to decrement inventory for paid bill:", error);
          }
        }
        res.json(bill);
        return;
      }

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
        paidAmount: body.paidAmount,
        balanceAmount: body.balanceAmount,
        ref: body.ref,
        date: body.date,
        time: body.time,
        notes: body.notes,
        paymentMode: body.paymentMode,
        isInsuranceClaim: body.isInsuranceClaim,
        insurancePolicyId: body.insurancePolicyId,
        insuranceProviderName: body.insuranceProviderName,
        insuranceCoveragePercent: body.insuranceCoveragePercent,
        insuranceClaimAmount: body.insuranceClaimAmount,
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
        if (billItemRows.length) {
          await database.insert(billItems).values(billItemRows as any);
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
      res.json(bill);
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

      await database.insert(archivedBills).values({ ...bill, archivedAt: new Date() });
      await database.delete(bills).where(eq(bills.id, id));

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

      await database.insert(archivedBills).values({ ...bill, archivedAt: new Date() });
      await database.delete(bills).where(eq(bills.id, id));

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

      await database.insert(bills).values({ ...archived });
      await database.delete(archivedBills).where(eq(archivedBills.id, id));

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
        cost: toNumber(body.cost, toNumber(firstItem?.cost, 0)),
        adminFee: toNumber(body.adminFee, 0),
        total: toNumber(body.total, 0),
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
        cost: body.cost !== undefined ? toNumber(body.cost, 0) : undefined,
        adminFee: body.adminFee !== undefined ? toNumber(body.adminFee, 0) : undefined,
        total: body.total !== undefined ? toNumber(body.total, 0) : undefined,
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
            return sum + (toNumber(item?.cost, 0) * qty);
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
        cost: toNumber(body.cost, toNumber(totalCost, toNumber(firstItem?.cost, 0))),
        adminFee: toNumber(body.adminFee, 0),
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
            return sum + (toNumber(item?.cost, 0) * qty);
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
        cost: body.cost !== undefined ? toNumber(body.cost, 0) : (totalCost !== undefined ? toNumber(totalCost, 0) : undefined),
        adminFee: body.adminFee !== undefined ? toNumber(body.adminFee, 0) : undefined,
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

      res.json(normalized);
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
          diagnosedAt,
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
        diagnosedAt,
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
          scheduledAt: scheduledAt ? new Date(scheduledAt) : null,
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
        scheduledAt: scheduledAt ? new Date(scheduledAt) : null,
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
      const result = await database.execute(sql`
        SELECT *
        FROM pet_insurance
        WHERE clinic_id = ${clinicId}
          AND pet_id = ${petId}
        ORDER BY created_at DESC
      `);
      res.json(result.rows || []);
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
      const result = await database.execute(sql`
        SELECT *
        FROM pet_insurance
        WHERE clinic_id = ${clinicId}
          AND pet_id = ${petId}
          AND COALESCE(active_status, false) = true
        ORDER BY updated_at DESC, created_at DESC
        LIMIT 1
      `);
      const active = (result.rows || [])[0] || null;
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
        await database.execute(sql`
          UPDATE pet_insurance
          SET active_status = false,
              updated_at = CURRENT_TIMESTAMP
          WHERE clinic_id = ${clinicId}
            AND pet_id = ${body.petId}
        `);
      }

      const result = await database.execute(sql`
        INSERT INTO pet_insurance (
          clinic_id, pet_id, provider_name, policy_number, coverage_type,
          start_date, end_date, claim_contact_email, policy_document_url, attachments,
          notes, deductible_amount, annual_limit, co_pay_percentage, active_status,
          created_at, updated_at
        ) VALUES (
          ${clinicId}, ${body.petId}, ${body.providerName}, ${body.policyNumber}, ${toNullable(body.coverageType)},
          ${toNullable(body.startDate)}, ${toNullable(body.endDate)}, ${toNullable(body.claimContactEmail)}, ${toNullable(body.policyDocumentUrl)}, ${toNullable(body.attachments)},
          ${toNullable(body.notes)}, ${toNullable(body.deductibleAmount)}, ${toNullable(body.annualLimit)}, ${toNullable(body.coPayPercentage)}, ${body.activeStatus !== false},
          CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
        )
        RETURNING *
      `);

      res.json((result.rows || [])[0] || null);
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
        await database.execute(sql`
          UPDATE pet_insurance
          SET active_status = false,
              updated_at = CURRENT_TIMESTAMP
          WHERE clinic_id = ${clinicId}
            AND pet_id = ${body.petId}
            AND id <> ${id}
        `);
      }

      const result = await database.execute(sql`
        UPDATE pet_insurance
        SET provider_name = ${body.providerName},
            policy_number = ${body.policyNumber},
            coverage_type = ${toNullable(body.coverageType)},
            start_date = ${toNullable(body.startDate)},
            end_date = ${toNullable(body.endDate)},
            claim_contact_email = ${toNullable(body.claimContactEmail)},
            policy_document_url = ${toNullable(body.policyDocumentUrl)},
          attachments = ${toNullable(body.attachments)},
            notes = ${toNullable(body.notes)},
            deductible_amount = ${toNullable(body.deductibleAmount)},
            annual_limit = ${toNullable(body.annualLimit)},
            co_pay_percentage = ${toNullable(body.coPayPercentage)},
            active_status = ${body.activeStatus !== false},
            updated_at = CURRENT_TIMESTAMP
        WHERE id = ${id}
          AND clinic_id = ${clinicId}
        RETURNING *
      `);

      res.json((result.rows || [])[0] || null);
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
      const uploadDir = path.resolve(process.cwd(), "public", "uploads", "insurance");
      await fs.mkdir(uploadDir, { recursive: true });

      const safeBase = `${insuranceId}-${Date.now()}`;
      const serverFileName = `${safeBase}.${extension}`;
      const serverPath = path.join(uploadDir, serverFileName);

      const base64Body = fileData.includes(",") ? fileData.split(",")[1] : fileData;
      const buffer = Buffer.from(base64Body, "base64");
      await fs.writeFile(serverPath, buffer);

      const documentUrl = `/uploads/insurance/${serverFileName}`;

      const insertedDocument = await database.execute(sql`
        INSERT INTO insurance_documents (
          clinic_id,
          insurance_id,
          file_name,
          mime_type,
          document_url,
          created_at
        ) VALUES (
          ${clinicId},
          ${insuranceId},
          ${fileName},
          ${toNullable(mimeType)},
          ${documentUrl},
          CURRENT_TIMESTAMP
        )
        RETURNING *
      `);

      await database.execute(sql`
        UPDATE pet_insurance
        SET policy_document_url = ${documentUrl},
            updated_at = CURRENT_TIMESTAMP
        WHERE id = ${insuranceId}
          AND clinic_id = ${clinicId}
      `);

      res.json({
        id: (insertedDocument.rows || [])[0]?.id,
        documentUrl,
        mimeType,
        fileName,
        createdAt: (insertedDocument.rows || [])[0]?.created_at || new Date().toISOString(),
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

      const result = await database.execute(sql`
        SELECT *
        FROM insurance_documents
        WHERE clinic_id = ${String(clinicId)}
          AND insurance_id = ${insuranceId}
        ORDER BY created_at DESC
      `);

      res.json(result.rows || []);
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

      const existing = await database.execute(sql`
        SELECT *
        FROM insurance_documents
        WHERE id = ${documentId}
          AND insurance_id = ${insuranceId}
          AND clinic_id = ${String(clinicId)}
        LIMIT 1
      `);

      const row = (existing.rows || [])[0] as any;
      if (!row) {
        return res.status(404).json({ error: "Document not found" });
      }

      await database.execute(sql`
        DELETE FROM insurance_documents
        WHERE id = ${documentId}
          AND insurance_id = ${insuranceId}
          AND clinic_id = ${String(clinicId)}
      `);

      const nextLatest = await database.execute(sql`
        SELECT document_url
        FROM insurance_documents
        WHERE insurance_id = ${insuranceId}
          AND clinic_id = ${String(clinicId)}
        ORDER BY created_at DESC
        LIMIT 1
      `);

      const latestUrl = (nextLatest.rows || [])[0]?.document_url || null;
      await database.execute(sql`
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
      const result = await database.execute(sql`
        SELECT *
        FROM insurance_claims
        WHERE clinic_id = ${clinicId}
          AND pet_id = ${petId}
        ORDER BY created_at DESC
      `);
      res.json(result.rows || []);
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

      const insuranceResult = await database.execute(sql`
        SELECT *
        FROM pet_insurance
        WHERE clinic_id = ${clinicId}
          AND pet_id = ${petId}
          AND COALESCE(active_status, false) = true
        ORDER BY updated_at DESC, created_at DESC
        LIMIT 1
      `);
      const insurance = (insuranceResult.rows || [])[0] as any;
      if (!insurance) {
        return res.status(400).json({ error: "No active insurance policy for this pet" });
      }

      const petResult = await database.execute(sql`
        SELECT *
        FROM patients
        WHERE clinic_id = ${clinicId}
          AND id = ${petId}
        LIMIT 1
      `);
      const pet = (petResult.rows || [])[0] as any;
      if (!pet) {
        return res.status(404).json({ error: "Pet not found" });
      }

      const clinicResult = await database.execute(sql`
        SELECT *
        FROM clinics
        WHERE id = ${clinicId}
        LIMIT 1
      `);
      const clinic = (clinicResult.rows || [])[0] as any;

      const billResult = await database.execute(sql`
        SELECT *
        FROM bills
        WHERE clinic_id = ${clinicId}
          AND id = ${billId}
          AND patient_id = ${petId}
        LIMIT 1
      `);
      const bill = (billResult.rows || [])[0] as any;
      if (!bill) {
        return res.status(404).json({ error: "Bill not found for this pet" });
      }

      const billItemsResult = await database.execute(sql`
        SELECT *
        FROM bill_items
        WHERE bill_id = ${billId}
      `);
      const items = (billItemsResult.rows || []) as any[];

      const diagnosisResult = await database.execute(sql`
        SELECT *
        FROM diagnoses
        WHERE clinic_id = ${clinicId}
          AND patient_id = ${petId}
        ORDER BY diagnosed_at DESC, created_at DESC
        LIMIT 1
      `);
      const latestDiagnosis = (diagnosisResult.rows || [])[0] as any;

      const proceduresResult = await database.execute(sql`
        SELECT *
        FROM procedures
        WHERE clinic_id = ${clinicId}
          AND patient_id = ${petId}
          AND (scheduled_at::text LIKE ${`${bill.date || ""}%`} OR status = 'completed')
        ORDER BY created_at DESC
        LIMIT 5
      `);
      const latestProcedures = (proceduresResult.rows || []) as any[];

      const prescriptionsResult = await database.execute(sql`
        SELECT *
        FROM prescriptions
        WHERE clinic_id = ${clinicId}
          AND patient_id = ${petId}
        ORDER BY created_at DESC
        LIMIT 5
      `);
      const latestPrescriptions = (prescriptionsResult.rows || []) as any[];

      const amount = Number(bill.total || 0);
      const claimInsert = await database.execute(sql`
        INSERT INTO insurance_claims (
          clinic_id, pet_id, visit_id, insurance_id, bill_id,
          claim_date, claim_amount, claim_status, claim_document_url, created_at
        ) VALUES (
          ${clinicId}, ${petId}, ${toNullable(latestDiagnosis?.id || null)}, ${insurance.id}, ${billId},
          CURRENT_TIMESTAMP, ${amount}, 'Draft', NULL, CURRENT_TIMESTAMP
        )
        RETURNING *
      `);
      const claim = (claimInsert.rows || [])[0] || null;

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
        startDate: body.startDate ? new Date(body.startDate) : new Date(),
        endDate: body.endDate ? new Date(body.endDate) : null,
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
        reminderDate: body.reminderDate ? new Date(body.reminderDate) : body.reminderDate,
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
        reminderDate: body.reminderDate ? new Date(body.reminderDate) : body.reminderDate,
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

      await database.insert(archivedReminders).values({ ...reminder, archivedAt: new Date() });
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

      await database.insert(reminders).values({ ...archived });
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

      if (clinicId === CLINIC_001) {
        const result = await database.execute(sql`
          select
            id,
            clinic_id as "clinicId",
            patient_id as "patientId",
            total,
            status,
            ref,
            date,
            responsible,
            notes,
            items,
            subtotal,
            discount_amount as "discountAmount",
            discount_percent as "discountPercent",
            tax_percent as "taxPercent",
            tax,
            created_at as "createdAt"
          from estimates
          where clinic_id = ${clinicId}
        `);
        const rows = (result as any).rows ?? result;
        const list = Array.isArray(rows)
          ? rows.map((row: any) => ({
              ...row,
              items: normalizeItems(row.items),
            }))
          : [];
        res.json(list);
        return;
      }

      const list = await database
        .select()
        .from(estimates)
        .where(eq(estimates.clinicId, clinicId));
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

      if (resolvedClinicId === CLINIC_001) {
        const toNumber = (value: any, fallback = 0) => {
          const num = Number(value);
          return Number.isFinite(num) ? num : fallback;
        };
        const total = toNumber(body.total, 0);
        const subtotal = toNullable(body.subtotal);
        const discountAmount = toNullable(body.discountAmount);
        const discountPercent = toNullable(body.discountPercent);
        const taxPercent = toNullable(body.taxPercent);
        const tax = toNullable(body.tax);
        const items = Array.isArray(body.items) ? body.items : [];
        const itemsSql = toJsonbSql(items);
        const responsible = toNullable(body.responsible || body.staff || body.staffId || body.responsibleStaffId);
        const ref = toNullable(body.ref);
        const date = toNullable(body.date);
        const notes = toNullable(body.notes);
        const status = toNullable(body.status || "draft");
        const providedId = body.id ? String(body.id) : null;
        const result = providedId
          ? await database.execute(sql`
              insert into estimates (
                id,
                clinic_id,
                patient_id,
                total,
                status,
                ref,
                date,
                responsible,
                notes,
                items,
                subtotal,
                discount_amount,
                discount_percent,
                tax_percent,
                tax
              ) values (
                ${providedId},
                ${resolvedClinicId},
                ${resolvedPatientId},
                ${total},
                ${status},
                ${ref},
                ${date},
                ${responsible},
                ${notes},
                ${itemsSql},
                ${subtotal},
                ${discountAmount},
                ${discountPercent},
                ${taxPercent},
                ${tax}
              ) returning *
            `)
          : await database.execute(sql`
              insert into estimates (
                clinic_id,
                patient_id,
                total,
                status,
                ref,
                date,
                responsible,
                notes,
                items,
                subtotal,
                discount_amount,
                discount_percent,
                tax_percent,
                tax
              ) values (
                ${resolvedClinicId},
                ${resolvedPatientId},
                ${total},
                ${status},
                ${ref},
                ${date},
                ${responsible},
                ${notes},
                ${itemsSql},
                ${subtotal},
                ${discountAmount},
                ${discountPercent},
                ${taxPercent},
                ${tax}
              ) returning *
            `);
        const rows = (result as any).rows ?? result;
        const estimate = Array.isArray(rows) ? rows[0] : rows;
        if (estimate) {
          estimate.items = normalizeItems(estimate.items);
        }
        res.json(estimate);
        return;
      }

      const inserted = await database
        .insert(estimates)
        .values(req.body)
        .returning();

      const estimate = Array.isArray(inserted) ? inserted[0] : (inserted as any)[0];
      res.json(estimate);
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

      if (resolvedClinicId === CLINIC_001) {
        const items = body.items === undefined ? null : (Array.isArray(body.items) ? body.items : []);
        const itemsSql = toJsonbSql(items);
        const result = await database.execute(sql`
          update estimates set
            clinic_id = coalesce(${toNullable(body.clinicId)}, clinic_id),
            patient_id = coalesce(${toNullable(body.patientId || body.petId || body.patient?.id || body.pet?.id)}, patient_id),
            total = coalesce(${toNullable(body.total)}, total),
            status = coalesce(${toNullable(body.status)}, status),
            ref = coalesce(${toNullable(body.ref)}, ref),
            date = coalesce(${toNullable(body.date)}, date),
            responsible = coalesce(${toNullable(body.responsible || body.staff || body.staffId || body.responsibleStaffId)}, responsible),
            notes = coalesce(${toNullable(body.notes)}, notes),
            items = coalesce(${itemsSql}, items),
            subtotal = coalesce(${toNullable(body.subtotal)}, subtotal),
            discount_amount = coalesce(${toNullable(body.discountAmount)}, discount_amount),
            discount_percent = coalesce(${toNullable(body.discountPercent)}, discount_percent),
            tax_percent = coalesce(${toNullable(body.taxPercent)}, tax_percent),
            tax = coalesce(${toNullable(body.tax)}, tax)
          where id = ${id}
          returning *
        `);
        const rows = (result as any).rows ?? result;
        const estimate = Array.isArray(rows) ? rows[0] : rows;
        if (estimate) {
          estimate.items = normalizeItems(estimate.items);
        }
        res.json(estimate);
        return;
      }

      const updated = await database
        .update(estimates)
        .set(req.body)
        .where(eq(estimates.id, id))
        .returning();

      const estimate = Array.isArray(updated) ? updated[0] : (updated as any)[0];
      res.json(estimate);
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
        
        res.json(invoicesWithItems);
      } else {
        res.json(invoices);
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
        res.json({ ...inv, items });
      } else {
        res.json(Array.isArray(invoice) ? invoice[0] : invoice);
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

      const subtotal = toFiniteNumber(body.subtotal, 0);
      const discountAmount = toFiniteNumber(body.discountAmount ?? body.discount, 0);
      const discountPercent = toFiniteNumber(body.discountPercent, 0);
      const taxPercent = toFiniteNumber(body.taxPercent, 0);
      const preTax = Math.max(0, subtotal - discountAmount);
      const computedTax = Math.max(0, preTax * (taxPercent / 100));
      const taxAmount = toFiniteNumber(body.tax ?? body.taxAmount, computedTax);
      const totalAmount = toFiniteNumber(body.total, Math.max(0, preTax + taxAmount));
      const paymentStatus = body.paymentStatus || body.status || "issued";
      const paymentMode = body.paymentMode || null;
      const paidAmount = toFiniteNumber(body.paidAmount, 0);
      const balanceAmount = toFiniteNumber(body.balanceAmount, Math.max(0, totalAmount - paidAmount));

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
          insuranceCoveragePercent: body.insuranceCoveragePercent ?? null,
          insuranceClaimAmount: body.insuranceClaimAmount ?? null,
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
        await database.insert(walkinInvoiceItems).values(
          body.items.map((item: any, index: number) => {
            const quantity = getInventoryQty(item) || 1;
            const unitPrice = toFiniteNumber(item?.unitPrice ?? item?.unit_price ?? item?.price ?? item?.rate, 0);
            const baseTotal = quantity * unitPrice;
            const itemDiscountPercent = toFiniteNumber(item?.discountPercent, 0);
            const itemDiscountAmount = toFiniteNumber(item?.discountAmount, 0);
            const percentDiscount = itemDiscountPercent > 0 ? baseTotal * (itemDiscountPercent / 100) : 0;
            const appliedDiscount = itemDiscountAmount > 0 ? itemDiscountAmount : percentDiscount;
            const lineTotal = toFiniteNumber(item?.lineTotal ?? item?.line_total, Math.max(0, baseTotal - appliedDiscount));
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
          })
        );
      }

      res.json(invoice);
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

      const subtotal = toFiniteNumber(body.subtotal, undefined as any);
      const discountAmount = toFiniteNumber(body.discountAmount ?? body.discount, undefined as any);
      const taxPercent = toFiniteNumber(body.taxPercent, undefined as any);
      const preTax =
        typeof subtotal === "number" && typeof discountAmount === "number"
          ? Math.max(0, subtotal - discountAmount)
          : undefined;
      const computedTax =
        typeof preTax === "number" && typeof taxPercent === "number"
          ? Math.max(0, preTax * (taxPercent / 100))
          : undefined;
      const taxAmount = toFiniteNumber(body.tax ?? body.taxAmount, computedTax as any);
      const totalAmount = toFiniteNumber(body.total, undefined as any);
      const paymentStatus = body.paymentStatus || body.status;

      const updates: any = {};
      if ("clientName" in body) updates.clientName = body.clientName;
      if ("staffId" in body) updates.staffId = body.staffId;
      if ("clinicId" in body) updates.clinicId = body.clinicId;
      if ("subtotal" in body) updates.subtotal = subtotal;
      if ("discount" in body || "discountAmount" in body) updates.discount = discountAmount;
      if ("discountPercent" in body) updates.discountPercent = toFiniteNumber(body.discountPercent, undefined as any);
      if ("tax" in body || "taxAmount" in body || "taxPercent" in body) updates.tax = taxAmount;
      if ("taxPercent" in body) updates.taxPercent = toFiniteNumber(body.taxPercent, undefined as any);
      if ("total" in body) updates.total = totalAmount;
      if ("ref" in body) updates.ref = body.ref;
      if ("date" in body) updates.date = body.date;
      if ("time" in body) updates.time = body.time;
      if ("notes" in body) updates.notes = body.notes;
      if ("paymentMode" in body) updates.paymentMode = body.paymentMode;
      if ("isInsuranceClaim" in body) updates.isInsuranceClaim = body.isInsuranceClaim;
      if ("insurancePolicyId" in body) updates.insurancePolicyId = body.insurancePolicyId;
      if ("insuranceProviderName" in body) updates.insuranceProviderName = body.insuranceProviderName;
      if ("insuranceCoveragePercent" in body) updates.insuranceCoveragePercent = toFiniteNumber(body.insuranceCoveragePercent, undefined as any);
      if ("insuranceClaimAmount" in body) updates.insuranceClaimAmount = toFiniteNumber(body.insuranceClaimAmount, undefined as any);
      if ("registeredPatientId" in body) updates.registeredPatientId = body.registeredPatientId;
      if ("paidAmount" in body) updates.paidAmount = body.paidAmount;
      if ("balanceAmount" in body) updates.balanceAmount = body.balanceAmount;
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
            const unitPrice = toFiniteNumber(item?.unitPrice ?? item?.unit_price ?? item?.price ?? item?.rate, 0);
            const baseTotal = quantity * unitPrice;
            const itemDiscountPercent = toFiniteNumber(item?.discountPercent, 0);
            const itemDiscountAmount = toFiniteNumber(item?.discountAmount, 0);
            const percentDiscount = itemDiscountPercent > 0 ? baseTotal * (itemDiscountPercent / 100) : 0;
            const appliedDiscount = itemDiscountAmount > 0 ? itemDiscountAmount : percentDiscount;
            const lineTotal = toFiniteNumber(item?.lineTotal ?? item?.line_total, Math.max(0, baseTotal - appliedDiscount));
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
          await database.insert(walkinInvoiceItems).values(itemRows);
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

      res.json(invoice);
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
        
        res.json(estimatesWithItems);
      } else {
        res.json(estimates);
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
        res.json({ ...est, items });
      } else {
        res.json(Array.isArray(estimate) ? estimate[0] : estimate);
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

      const subtotal = toFiniteNumber(body.subtotal, 0);
      const discountAmount = toFiniteNumber(body.discountAmount ?? body.discount, 0);
      const discountPercent = toFiniteNumber(body.discountPercent, 0);
      const taxPercent = toFiniteNumber(body.taxPercent, 0);
      const preTax = Math.max(0, subtotal - discountAmount);
      const computedTax = Math.max(0, preTax * (taxPercent / 100));
      const taxAmount = toFiniteNumber(body.tax ?? body.taxAmount, computedTax);
      const totalAmount = toFiniteNumber(body.total, Math.max(0, preTax + taxAmount));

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
        await database.insert(walkinEstimateItems).values(
          body.items.map((item: any, index: number) => {
            const quantity = getInventoryQty(item) || 1;
            const unitPrice = toFiniteNumber(item?.unitPrice ?? item?.unit_price ?? item?.price ?? item?.rate, 0);
            const baseTotal = quantity * unitPrice;
            const itemDiscountPercent = toFiniteNumber(item?.discountPercent, 0);
            const itemDiscountAmount = toFiniteNumber(item?.discountAmount, 0);
            const percentDiscount = itemDiscountPercent > 0 ? baseTotal * (itemDiscountPercent / 100) : 0;
            const appliedDiscount = itemDiscountAmount > 0 ? itemDiscountAmount : percentDiscount;
            const lineTotal = toFiniteNumber(item?.lineTotal ?? item?.line_total, Math.max(0, baseTotal - appliedDiscount));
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
          })
        );
      }

      res.json(estimate);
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

      const subtotal = toFiniteNumber(body.subtotal, undefined as any);
      const discountAmount = toFiniteNumber(body.discountAmount ?? body.discount, undefined as any);
      const taxPercent = toFiniteNumber(body.taxPercent, undefined as any);
      const preTax =
        typeof subtotal === "number" && typeof discountAmount === "number"
          ? Math.max(0, subtotal - discountAmount)
          : undefined;
      const computedTax =
        typeof preTax === "number" && typeof taxPercent === "number"
          ? Math.max(0, preTax * (taxPercent / 100))
          : undefined;
      const taxAmount = toFiniteNumber(body.tax ?? body.taxAmount, computedTax as any);
      const totalAmount = toFiniteNumber(body.total, undefined as any);

      const updates: any = {};
      if ("clientName" in body) updates.clientName = body.clientName;
      if ("staffId" in body) updates.staffId = body.staffId;
      if ("clinicId" in body) updates.clinicId = body.clinicId;
      if ("subtotal" in body) updates.subtotal = subtotal;
      if ("discount" in body || "discountAmount" in body) updates.discount = discountAmount;
      if ("discountPercent" in body) updates.discountPercent = toFiniteNumber(body.discountPercent, undefined as any);
      if ("tax" in body || "taxAmount" in body || "taxPercent" in body) updates.tax = taxAmount;
      if ("taxPercent" in body) updates.taxPercent = toFiniteNumber(body.taxPercent, undefined as any);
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
            const unitPrice = toFiniteNumber(item?.unitPrice ?? item?.unit_price ?? item?.price ?? item?.rate, 0);
            const baseTotal = quantity * unitPrice;
            const itemDiscountPercent = toFiniteNumber(item?.discountPercent, 0);
            const itemDiscountAmount = toFiniteNumber(item?.discountAmount, 0);
            const percentDiscount = itemDiscountPercent > 0 ? baseTotal * (itemDiscountPercent / 100) : 0;
            const appliedDiscount = itemDiscountAmount > 0 ? itemDiscountAmount : percentDiscount;
            const lineTotal = toFiniteNumber(item?.lineTotal ?? item?.line_total, Math.max(0, baseTotal - appliedDiscount));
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
          await database.insert(walkinEstimateItems).values(itemRows);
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

      res.json(estimate);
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
