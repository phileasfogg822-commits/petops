import { Router, Request, Response } from "express";
import express from "express";
import { db } from "../db";
// import clinics schema not required here; use tenant DB queries instead
import { eq } from "drizzle-orm";
import bcrypt from "bcrypt";
import pg from "pg";

const router = Router();

// 🔑 ENSURE JSON BODY PARSING AT ROUTER LEVEL
router.use(express.json());

router.post("/login", async (req: Request, res: Response) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: "Missing credentials" });
    }

    // Find tenant DB for this username from the central `tenants` table
    const adminPool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
    const adminClient = await adminPool.connect();
    try {
      const tenantRes = await adminClient.query(
        "SELECT db_name FROM tenants WHERE username = $1 LIMIT 1",
        [username]
      );

      if (!tenantRes.rows.length) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      const tenantDb = tenantRes.rows[0].db_name;

      // Build tenant connection string by replacing database name in main DATABASE_URL
      const mainUrl = process.env.DATABASE_URL || "";
      const tenantConn = mainUrl.includes("/")
        ? mainUrl.replace(/\/[^\/]+$/, `/${tenantDb}`)
        : `postgresql://clinic_user:clinic_pass@postgres:5432/${tenantDb}`;

      const tenantPool = new pg.Pool({ connectionString: tenantConn });
      const tenantClient = await tenantPool.connect();
      try {
        const r = await tenantClient.query(
          "SELECT * FROM clinics WHERE username = $1 LIMIT 1",
          [username]
        );

        const clinic = r.rows[0];
        if (!clinic) {
          return res.status(401).json({ error: "Invalid credentials" });
        }

        const passwordMatch = await bcrypt.compare(password, clinic.password);
        if (!passwordMatch) {
          return res.status(401).json({ error: "Invalid credentials" });
        }

        if (!clinic.is_active && clinic.isActive !== undefined) {
          return res.status(403).json({ error: "Account is deactivated" });
        }

        const { password: _, ...clinicData } = clinic;
        const doctorPayload = { ...clinicData, clinicId: clinic.id };

            res.json({
              success: true,
              doctor: doctorPayload,
              token: `session_${clinic.id}_${Date.now()}`,
            });
            return;
      } finally {
        tenantClient.release();
        await tenantPool.end();
      }
    } finally {
      adminClient.release();
      await adminPool.end();
    }
        // Response already returned above inside tenant client block
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
