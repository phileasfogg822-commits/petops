import type { Express, Request, Response } from "express";
import { createServer, type Server } from "node:http";
import { db } from "./db";
import {
  clinics,
  staff,
  patients,
  inventoryItems,
  prescriptions,
  appointments,
  bills,
  archivedBills,
  vaccinations,
  dewormings,
  diagnoses,
  procedures,
  reminders,
  archivedReminders,
  estimates,
  archivedPatients,
} from "../shared/schema";
import { eq, and, sql } from "drizzle-orm";
import authRoutes from "./auth/auth.routes";
import { getTenantDb, releaseTenantDb } from "./tenantDb";

/**
 * Register all API routes and return the HTTP server
 */
export async function registerRoutes(app: Express): Promise<Server> {
  /**
   * ===============================
   * TENANT DATABASE MIDDLEWARE
   * ===============================
   */
  // Middleware to attach tenant DB to requests when clinicId is provided
  app.use('/api', async (req: Request, res: Response, next: Function) => {
    // Extract clinicId from URL path (e.g., /api/pets/clinic-001)
    const urlToCheck = req.originalUrl || req.url;
    const urlMatch = urlToCheck.match(/\/(clinic-[^\/\?]+)/i);
    const clinicId = urlMatch ? urlMatch[1] :
      (req.query.clinicId as string) ||
      (req.body?.clinicId as string);

    // If clinicId provided, attach tenant DB to request
    if (clinicId) {
      try {
        const tenantDb = await getTenantDb(clinicId);
        (req as any).tenantDb = tenantDb;
        (req as any).clinicId = clinicId;
      } catch (error) {
        console.error(`[Tenant] Error loading DB for clinic ${clinicId}:`, error);
        return res.status(400).json({ error: 'Invalid or unknown clinic ID' });
      }
    }

    // Clean up tenant DB connection when response finishes
    res.on('finish', () => {
      if (clinicId && (req as any).tenantDb) {
        releaseTenantDb(clinicId);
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
      const inserted = await database.insert(patients).values(req.body).returning();
      const pet = Array.isArray(inserted) ? inserted[0] : (inserted as any)[0];
      res.json(pet);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.put("/api/pets/:id", async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const database = (req as any).tenantDb ? (req as any).tenantDb : db;

      await database
        .update(patients)
        .set({ ...req.body, updatedAt: new Date() })
        .where(eq(patients.id, id));

      res.json({ success: true });
    } catch (error) {
      console.error(error);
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

      const [patient] = await database.select().from(patients).where(eq(patients.id, id));
      if (!patient) return res.status(404).json({ error: "Patient not found" });

      await database.insert(archivedPatients).values({ ...patient, status: "archived" });
      await database.delete(patients).where(eq(patients.id, id));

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

      const [archived] = await database.select().from(archivedPatients).where(eq(archivedPatients.id, id));
      if (!archived) return res.status(404).json({ error: "Archived patient not found" });

      await database.insert(patients).values({ ...archived, status: "active" });
      await database.delete(archivedPatients).where(eq(archivedPatients.id, id));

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
    let database = existingTenantDb || db;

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
      const database = (req as any).tenantDb ? (req as any).tenantDb : db;
      const body = req.body || {};
      const clinicId = body.clinicId || (req as any).clinicId;
      const patientId = body.patientId || body.petId;
      if (!clinicId || !patientId) {
        return res.status(400).json({ error: "Missing clinicId or patientId" });
      }
      let scheduledAt: Date | null = null;
      if (body.scheduledAt) {
        const parsed = new Date(body.scheduledAt);
        scheduledAt = isNaN(parsed.getTime()) ? null : parsed;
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
      res.json(appointment);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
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
        const parsed = new Date(raw);
        updates.scheduledAt = isNaN(parsed.getTime()) ? null : parsed;
      }

      if (clinicId) {
        await database.update(appointments).set(updates).where(and(eq(appointments.id, id), eq(appointments.clinicId, clinicId)));
      } else {
        await database.update(appointments).set(updates).where(eq(appointments.id, id));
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
      const database = (req as any).tenantDb ? (req as any).tenantDb : db;
      const inserted = await database
        .insert(staff)
        .values(req.body)
        .returning();

      const newStaff = Array.isArray(inserted) ? inserted[0] : (inserted as any)[0];
      res.json(newStaff);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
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
      const database = (req as any).tenantDb ? (req as any).tenantDb : db;
      const inserted = await database
        .insert(inventoryItems)
        .values(req.body)
        .returning();

      const item = Array.isArray(inserted) ? inserted[0] : (inserted as any)[0];
      res.json(item);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.put("/api/inventory/:id", async (req: Request, res: Response) => {
    try {
      const id = String(req.params.id);
      const database = (req as any).tenantDb ? (req as any).tenantDb : db;
      const updated = await database
        .update(inventoryItems)
        .set(req.body)
        .where(eq(inventoryItems.id, id))
        .returning();

      const item = Array.isArray(updated) ? updated[0] : (updated as any)[0];
      res.json(item);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.delete("/api/inventory/:id", async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const database = (req as any).tenantDb ? (req as any).tenantDb : db;
      await database.delete(inventoryItems).where(eq(inventoryItems.id, id));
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
      const database = (req as any).tenantDb ? (req as any).tenantDb : db;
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
      if (!clinicId || !patientId || !staffId) {
        return res.status(400).json({ error: "Missing clinicId, patientId, or staffId" });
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
          diagnosis: body.diagnosis || body.linkedDiagnosisId || null,
          notes: body.notes || body.instructions || null,
        })
        .returning();

      const prescription = Array.isArray(inserted) ? inserted[0] : (inserted as any)[0];
      res.json(prescription);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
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

      const list = await database
        .select()
        .from(bills)
        .where(eq(bills.clinicId, clinicId));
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

  app.post("/api/bills", async (req: Request, res: Response) => {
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
      const toNumber = (value: any, fallback = 0) => {
        const num = Number(value);
        return Number.isFinite(num) ? num : fallback;
      };

      const subtotal = toNumber(body.subtotal, toNumber(body.total, 0));
      const discount = toNumber(body.discount, toNumber(body.discountAmount, 0));
      const taxPercent = toNumber(body.taxPercent, 0);
      const tax = toNumber(body.tax, Math.max(0, (subtotal - discount) * (taxPercent / 100)));
      const total = toNumber(body.total, Math.max(0, subtotal - discount + tax));

      const normalizedBill = {
        clinicId: resolvedClinicId,
        patientId: resolvedPatientId,
        staffId: body.staffId || body.responsibleStaffId || body.responsible || body.staff,
        subtotal,
        discount,
        tax,
        total,
        billable: body.billable ?? true,
        pdfUrl: body.pdfUrl,
        status: body.status,
        paidAmount: body.paidAmount,
        balanceAmount: body.balanceAmount,
        ref: body.ref,
        date: body.date,
        notes: body.notes,
        paymentMode: body.paymentMode,
      };

      const inserted = await database
        .insert(bills)
        .values(normalizedBill)
        .returning();

      const bill = Array.isArray(inserted) ? inserted[0] : (inserted as any)[0];
      res.json(bill);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.put("/api/bills/:id", async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const database = (req as any).tenantDb ? (req as any).tenantDb : db;

      const body = req.body || {};
      const resolvedClinicId = body.clinicId || (req as any).clinicId;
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
      const taxPercent = toNumber(body.taxPercent, 0);
      const tax = body.tax !== undefined
        ? toNumber(body.tax, 0)
        : (subtotal !== undefined && discount !== undefined
          ? Math.max(0, (subtotal - discount) * (taxPercent / 100))
          : undefined);
      const total = toNumber(body.total, undefined as any);

      const updates: any = {
        clinicId: resolvedClinicId,
        patientId: resolvedPatientId,
        staffId: body.staffId || body.responsibleStaffId || body.responsible || body.staff,
        subtotal,
        discount,
        tax,
        total,
        billable: body.billable,
        pdfUrl: body.pdfUrl,
        status: body.status,
        paidAmount: body.paidAmount,
        balanceAmount: body.balanceAmount,
        ref: body.ref,
        date: body.date,
        notes: body.notes,
        paymentMode: body.paymentMode,
      };

      Object.keys(updates).forEach((key) => updates[key] === undefined && delete updates[key]);

      const updated = await database
        .update(bills)
        .set(updates)
        .where(eq(bills.id, id))
        .returning();

      const bill = Array.isArray(updated) ? updated[0] : (updated as any)[0];
      res.json(bill);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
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
        billable: body.billable,
        cost: toNumber(body.cost, toNumber(firstItem?.cost, 0)),
        adminFee: toNumber(body.adminFee, 0),
        items: Array.isArray(body.items) ? body.items : undefined,
      };

      const inserted = await database
        .insert(vaccinations)
        .values(normalizedVaccination)
        .returning();

      const vax = Array.isArray(inserted) ? inserted[0] : (inserted as any)[0];
      res.json(vax);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.put("/api/vaccinations/:id", async (req: Request, res: Response) => {
    try {
      const id = String(req.params.id);
      const database = (req as any).tenantDb ? (req as any).tenantDb : db;
      const body = req.body || {};
      const resolvedClinicId = body.clinicId || (req as any).clinicId;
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
        billable: body.billable,
        cost: body.cost !== undefined ? toNumber(body.cost, 0) : undefined,
        adminFee: body.adminFee !== undefined ? toNumber(body.adminFee, 0) : undefined,
        items: Array.isArray(body.items) ? body.items : undefined,
      };

      Object.keys(updates).forEach((key) => updates[key] === undefined && delete updates[key]);

      const updated = await database
        .update(vaccinations)
        .set(updates)
        .where(eq(vaccinations.id, id))
        .returning();

      const vax = Array.isArray(updated) ? updated[0] : (updated as any)[0];
      res.json(vax);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.delete("/api/vaccinations/:id", async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const database = (req as any).tenantDb ? (req as any).tenantDb : db;
      await database.delete(vaccinations).where(eq(vaccinations.id, id));
      res.json({ success: true });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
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
      const database = (req as any).tenantDb ? (req as any).tenantDb : db;
      const body = req.body || {};
      const resolvedClinicId = body.clinicId || (req as any).clinicId;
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
      res.json(deworming);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.put("/api/dewormings/:id", async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const database = (req as any).tenantDb ? (req as any).tenantDb : db;
      const body = req.body || {};
      const resolvedClinicId = body.clinicId || (req as any).clinicId;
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
      res.json(deworming);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.delete("/api/dewormings/:id", async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const database = (req as any).tenantDb ? (req as any).tenantDb : db;
      await database.delete(dewormings).where(eq(dewormings.id, id));
      res.json({ success: true });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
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
      const notes = body.notes || body.description || body.clinicalNotes || body.followUpNotes || null;
      const scheduledAt = body.scheduledAt || body.date || null;
      const status = body.status || "scheduled";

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
      const database = (req as any).tenantDb ? (req as any).tenantDb : db;
      const updated = await database
        .update(procedures)
        .set(req.body)
        .where(eq(procedures.id, id))
        .returning();

      const procedure = Array.isArray(updated) ? updated[0] : (updated as any)[0];
      res.json(procedure);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.delete("/api/procedures/:id", async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const database = (req as any).tenantDb ? (req as any).tenantDb : db;
      await database.delete(procedures).where(eq(procedures.id, id));
      res.json({ success: true });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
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
    try {
      const database = (req as any).tenantDb ? (req as any).tenantDb : db;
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
      res.json(reminder);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.put("/api/reminders/:id", async (req: Request, res: Response) => {
    try {
      const id = String(req.params.id);
      const database = (req as any).tenantDb ? (req as any).tenantDb : db;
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
      res.json(reminder);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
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
   * FINALIZE SERVER
   * ===============================
   */
  const httpServer = createServer(app);
  return httpServer;
}
