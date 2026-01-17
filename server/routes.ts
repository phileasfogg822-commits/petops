import type { Express, Request, Response } from "express";
import { createServer, type Server } from "node:http";
import { db } from "./db";
import { doctors, appConfig, homeAnnouncements, pets, appointments, checkups, prescriptions } from "@shared/schema";
import { eq, and } from "drizzle-orm";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // ========== AUTHENTICATION ==========
  
  // Login endpoint
  app.post("/api/auth/login", async (req: Request, res: Response) => {
    try {
      const { username, password } = req.body;
      
      if (!username || !password) {
        return res.status(400).json({ error: "Username and password are required" });
      }
      
      const [doctor] = await db
        .select()
        .from(doctors)
        .where(eq(doctors.username, username))
        .limit(1);
      
      if (!doctor || doctor.password !== password) {
        return res.status(401).json({ error: "Invalid credentials" });
      }
      
      if (!doctor.isActive) {
        return res.status(403).json({ error: "Account is deactivated" });
      }
      
      // Update last login
      await db
        .update(doctors)
        .set({ lastLoginAt: new Date() })
        .where(eq(doctors.id, doctor.id));
      
      // Return doctor info (without password)
      const { password: _, ...doctorData } = doctor;
      res.json({ 
        success: true, 
        doctor: doctorData,
        token: `session_${doctor.id}_${Date.now()}`
      });
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
  
  // Get current doctor profile
  app.get("/api/auth/me", async (req: Request, res: Response) => {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      
      const token = authHeader.replace("Bearer ", "");
      const doctorId = token.split("_")[1];
      
      const [doctor] = await db
        .select()
        .from(doctors)
        .where(eq(doctors.id, doctorId))
        .limit(1);
      
      if (!doctor) {
        return res.status(404).json({ error: "Doctor not found" });
      }
      
      const { password: _, ...doctorData } = doctor;
      res.json(doctorData);
    } catch (error) {
      res.status(500).json({ error: "Internal server error" });
    }
  });
  
  // ========== APP CONFIGURATION ==========
  
  // Get app config for a clinic
  app.get("/api/config/:clinicId", async (req: Request, res: Response) => {
    try {
      const { clinicId } = req.params;
      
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
      res.status(500).json({ error: "Internal server error" });
    }
  });
  
  // Update app config (admin only)
  app.put("/api/config/:clinicId", async (req: Request, res: Response) => {
    try {
      const { clinicId } = req.params;
      const updates = req.body;
      
      await db
        .update(appConfig)
        .set({ ...updates, updatedAt: new Date() })
        .where(eq(appConfig.clinicId, clinicId));
      
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Internal server error" });
    }
  });
  
  // ========== HOME ANNOUNCEMENTS ==========
  
  // Get active announcements
  app.get("/api/announcements/:clinicId", async (req: Request, res: Response) => {
    try {
      const { clinicId } = req.params;
      
      const announcements = await db
        .select()
        .from(homeAnnouncements)
        .where(
          and(
            eq(homeAnnouncements.clinicId, clinicId),
            eq(homeAnnouncements.isActive, true)
          )
        )
        .orderBy(homeAnnouncements.priority);
      
      res.json(announcements);
    } catch (error) {
      res.status(500).json({ error: "Internal server error" });
    }
  });
  
  // Create announcement (admin)
  app.post("/api/announcements", async (req: Request, res: Response) => {
    try {
      const [announcement] = await db
        .insert(homeAnnouncements)
        .values(req.body)
        .returning();
      
      res.json(announcement);
    } catch (error) {
      res.status(500).json({ error: "Internal server error" });
    }
  });
  
  // Update announcement (admin)
  app.put("/api/announcements/:id", async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      
      await db
        .update(homeAnnouncements)
        .set(req.body)
        .where(eq(homeAnnouncements.id, id));
      
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Internal server error" });
    }
  });
  
  // Delete announcement (admin)
  app.delete("/api/announcements/:id", async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      
      await db
        .delete(homeAnnouncements)
        .where(eq(homeAnnouncements.id, id));
      
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Internal server error" });
    }
  });
  
  // ========== PETS ==========
  
  app.get("/api/pets/:clinicId", async (req: Request, res: Response) => {
    try {
      const { clinicId } = req.params;
      
      const petsList = await db
        .select()
        .from(pets)
        .where(eq(pets.clinicId, clinicId));
      
      res.json(petsList);
    } catch (error) {
      res.status(500).json({ error: "Internal server error" });
    }
  });
  
  app.post("/api/pets", async (req: Request, res: Response) => {
    try {
      const [pet] = await db
        .insert(pets)
        .values(req.body)
        .returning();
      
      res.json(pet);
    } catch (error) {
      res.status(500).json({ error: "Internal server error" });
    }
  });
  
  app.put("/api/pets/:id", async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      
      await db
        .update(pets)
        .set({ ...req.body, updatedAt: new Date() })
        .where(eq(pets.id, id));
      
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Internal server error" });
    }
  });
  
  // ========== APPOINTMENTS ==========
  
  app.get("/api/appointments/:clinicId", async (req: Request, res: Response) => {
    try {
      const { clinicId } = req.params;
      
      const appointmentsList = await db
        .select()
        .from(appointments)
        .where(eq(appointments.clinicId, clinicId));
      
      res.json(appointmentsList);
    } catch (error) {
      res.status(500).json({ error: "Internal server error" });
    }
  });
  
  app.post("/api/appointments", async (req: Request, res: Response) => {
    try {
      const [appointment] = await db
        .insert(appointments)
        .values(req.body)
        .returning();
      
      res.json(appointment);
    } catch (error) {
      res.status(500).json({ error: "Internal server error" });
    }
  });
  
  // ========== WEBHOOK ENDPOINT ==========
  
  // Webhook for external systems to sync data
  app.post("/api/webhook/:clinicId", async (req: Request, res: Response) => {
    try {
      const { clinicId } = req.params;
      const { action, entity, data } = req.body;
      
      // Verify webhook secret if configured
      const [config] = await db
        .select()
        .from(appConfig)
        .where(eq(appConfig.clinicId, clinicId))
        .limit(1);
      
      if (config?.webhookSecret) {
        const secret = req.headers["x-webhook-secret"];
        if (secret !== config.webhookSecret) {
          return res.status(401).json({ error: "Invalid webhook secret" });
        }
      }
      
      // Handle different webhook actions
      switch (action) {
        case "sync_pets":
          // Bulk sync pets from external system
          if (Array.isArray(data)) {
            for (const pet of data) {
              await db
                .insert(pets)
                .values({ ...pet, clinicId })
                .onConflictDoUpdate({
                  target: pets.id,
                  set: { ...pet, updatedAt: new Date() }
                });
            }
          }
          break;
          
        case "sync_appointments":
          if (Array.isArray(data)) {
            for (const apt of data) {
              await db
                .insert(appointments)
                .values({ ...apt, clinicId })
                .onConflictDoUpdate({
                  target: appointments.id,
                  set: apt
                });
            }
          }
          break;
          
        case "update_config":
          await db
            .update(appConfig)
            .set({ ...data, updatedAt: new Date() })
            .where(eq(appConfig.clinicId, clinicId));
          break;
          
        default:
          return res.status(400).json({ error: "Unknown action" });
      }
      
      res.json({ success: true, processed: action });
    } catch (error) {
      console.error("Webhook error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
