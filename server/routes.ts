import type { Express, Request, Response } from "express";
import { createServer, type Server } from "node:http";
import { db } from "./db";
import {
  clinics,
  staff,
  patients,
  inventoryItems,
  prescriptions,
  bills,
  vaccinations,
  dewormings,
  diagnoses,
  procedures,
  reminders,
  estimates,
} from "../shared/schema";
import { eq, and } from "drizzle-orm";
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
      const database = (req as any).tenantDb ? (req as any).tenantDb : db;
      const inserted = await database
        .insert(appointments)
        .values(req.body)
        .returning();

      const appointment = Array.isArray(inserted) ? inserted[0] : (inserted as any)[0];
      res.json(appointment);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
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
      const inserted = await database
        .insert(prescriptions)
        .values(req.body)
        .returning();

      const prescription = Array.isArray(inserted) ? inserted[0] : (inserted as any)[0];
      res.json(prescription);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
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
      const inserted = await database
        .insert(bills)
        .values(req.body)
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
      const updated = await database
        .update(bills)
        .set(req.body)
        .where(eq(bills.id, id))
        .returning();

      const bill = Array.isArray(updated) ? updated[0] : (updated as any)[0];
      res.json(bill);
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
      const inserted = await database
        .insert(vaccinations)
        .values(req.body)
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
      const updated = await database
        .update(vaccinations)
        .set(req.body)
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
      const inserted = await database
        .insert(dewormings)
        .values(req.body)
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
      const updated = await database
        .update(dewormings)
        .set(req.body)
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

  app.post("/api/diagnoses", async (req: Request, res: Response) => {
    try {
      const database = (req as any).tenantDb ? (req as any).tenantDb : db;
      const inserted = await database
        .insert(diagnoses)
        .values(req.body)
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
      const updated = await database
        .update(diagnoses)
        .set(req.body)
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
      const database = (req as any).tenantDb ? (req as any).tenantDb : db;
      const inserted = await database
        .insert(procedures)
        .values(req.body)
        .returning();

      const procedure = Array.isArray(inserted) ? inserted[0] : (inserted as any)[0];
      res.json(procedure);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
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
      const inserted = await database
        .insert(reminders)
        .values(req.body)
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
      const updated = await database
        .update(reminders)
        .set(req.body)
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
      const database = (req as any).tenantDb ? (req as any).tenantDb : db;
      await database.delete(reminders).where(eq(reminders.id, id));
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
