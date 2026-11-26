import { Router, Request, Response } from "express";
import express from "express";
import { db } from "../db";
// import clinics schema not required here; use tenant DB queries instead
import { eq } from "drizzle-orm";
import bcrypt from "bcrypt";
import pg from "pg";

interface ConnectionConfig {
  user: string;
  password: string;
  host: string;
  port: number;
  database: string;
}

function parseConnectionString(connStr: string): ConnectionConfig {
  const url = new URL(connStr);
  return {
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    host: url.hostname || "localhost",
    port: parseInt(url.port || "5432", 10),
    database: url.pathname.replace(/^\//, "") || "postgres",
  };
}

function createPoolFromConnString(connStr: string): pg.Pool {
  const config = parseConnectionString(connStr);
  return new pg.Pool({
    user: config.user,
    password: config.password,
    host: config.host,
    port: config.port,
    database: config.database,
  });
}

const router = Router();

// 🔑 ENSURE JSON BODY PARSING AT ROUTER LEVEL
router.use(express.json());

router.post("/login", async (req: Request, res: Response) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: "Missing credentials" });
    }

    // Map username to clinic id
    // Supported formats:
    // - admin@clinic-002 -> clinic-002
    // - THEPETOPS-002 / thepetops-002 -> clinic-002
    // - clinic-002 -> clinic-002
    const rawClinicIdentifier = username.includes("@") ? username.split("@").pop()! : username;
    const normalizedIdentifier = String(rawClinicIdentifier).trim().toLowerCase();
    const thePetOpsMatch = normalizedIdentifier.match(/^thepetops-(\d{3})$/);
    const clinicId = thePetOpsMatch ? `clinic-${thePetOpsMatch[1]}` : normalizedIdentifier;

    // Find tenant DB for this clinic from the central `tenants` table
    const adminConnStr = process.env.DATABASE_URL || "";
    const adminPool = createPoolFromConnString(adminConnStr);
    const adminClient = await adminPool.connect();
    try {
      const clinicCandidates = Array.from(
        new Set([clinicId, normalizedIdentifier, String(rawClinicIdentifier).trim()])
      ).map((value) => String(value).toLowerCase());

      const tenantRes = await adminClient.query(
        "SELECT clinic_id, db_name FROM tenants WHERE lower(clinic_id) = ANY($1::text[]) LIMIT 1",
        [clinicCandidates]
      );

      const mainUrl = process.env.DATABASE_URL || "";

      const authenticateInTenant = async (tenantDbName: string, resolvedClinicId: string) => {
        const tenantConn = mainUrl.includes("/")
          ? mainUrl.replace(/\/[^\/]+$/, `/${tenantDbName}`)
          : `postgresql://clinic_user:clinic_pass@postgres:5432/${tenantDbName}`;

        const tenantPool = createPoolFromConnString(tenantConn);
        const tenantClient = await tenantPool.connect();
        try {
          const r = await tenantClient.query(
            "SELECT * FROM clinics WHERE lower(username) = lower($1) LIMIT 1",
            [username]
          );

          const clinic = r.rows[0];
          if (!clinic) {
            return null;
          }

          const passwordMatch = await bcrypt.compare(password, clinic.password);
          if (!passwordMatch) {
            return null;
          }

          if (!clinic.is_active && clinic.isActive !== undefined) {
            return { status: 403, payload: { error: "Account is deactivated" } };
          }

          const { password: _, ...clinicData } = clinic;
          const doctorPayload = { ...clinicData, clinicId: resolvedClinicId };
          return {
            status: 200,
            payload: {
              success: true,
              doctor: doctorPayload,
              token: `session_${clinic.id}_${Date.now()}`,
            },
          };
        } finally {
          tenantClient.release();
          await tenantPool.end();
        }
      };

      // First try: direct clinicId match from username mapping
      if (tenantRes.rows.length) {
        const resolved = await authenticateInTenant(
          tenantRes.rows[0].db_name,
          tenantRes.rows[0].clinic_id
        );
        if (resolved?.status === 403) {
          return res.status(403).json(resolved.payload);
        }
        if (resolved?.status === 200) {
          return res.json(resolved.payload);
        }
      }

      // Fallback: scan all tenant DBs by username (supports aliases like DPH)
      const allTenantsRes = await adminClient.query(
        "SELECT clinic_id, db_name FROM tenants ORDER BY clinic_id"
      );

      for (const tenant of allTenantsRes.rows) {
        const resolved = await authenticateInTenant(tenant.db_name, tenant.clinic_id);
        if (resolved?.status === 403) {
          return res.status(403).json(resolved.payload);
        }
        if (resolved?.status === 200) {
          return res.json(resolved.payload);
        }
      }

      return res.status(401).json({ error: "Invalid credentials" });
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
