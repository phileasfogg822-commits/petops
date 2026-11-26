// Admin API endpoints for patient registry and data synchronization
// Add these to server/routes.ts after the existing admin routes

/**
 * ===============================
 * ADMIN DATA SYNC & PATIENT REGISTRY ROUTES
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
      const tenantResult = await db
        .select()
        .from(tenants)
        .where(eq(tenants.clinicId, clinicId));

      if (tenantResult.length === 0) {
        return res.status(404).json({ error: "Clinic not found" });
      }

      const dbName = tenantResult[0].dbName;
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

// Get patient registry with filtering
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
        limit = '20',
        offset = '0',
      } = req.query;

      console.log("[GET /api/admin/patients] Params:", {
        species,
        breed,
        gender,
        clinicId,
        search,
        limit,
        offset,
      });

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
      const countQuery = `SELECT COUNT(*) as total FROM patient_registry WHERE is_active = true${query.substring(query.indexOf('AND'))}`;
      const countResult = await adminDb.query(countQuery.replace(/LIMIT.*OFFSET.*$/, ''), params.slice(0, -2));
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
      console.error("[GET /api/admin/patients] Patients list error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  }
);

// Get billing summary
app.get(
  "/api/admin/billing",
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

// Get clinic activity logs
app.get(
  "/api/admin/activity",
  adminAuthMiddleware,
  async (req: Request, res: Response) => {
    try {
      const { clinicId, limit = '100' } = req.query;

      const activities = await getClinicActivitySummary(
        clinicId as string | undefined,
        parseInt(limit as string)
      );

      res.json({
        success: true,
        data: activities,
      });
    } catch (error) {
      console.error("[Admin API] Activity log error:", error);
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

      let query = `
        SELECT * FROM data_sync_log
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

// Get clinic summary/overview
app.get(
  "/api/admin/clinics/summary",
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
      console.error("[Admin API] Clinic summary error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  }
);
