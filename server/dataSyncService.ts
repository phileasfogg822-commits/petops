/**
 * Data Synchronization Service
 * Syncs data from individual clinic databases to central admindb
 */

import pg from 'pg';
import { adminDb } from './adminDb';

const { Pool } = pg;

/**
 * Sync patient data from a clinic database to admindb patient_registry
 */
export async function syncPatientsFrom(clinicId: string, clinicDbName: string): Promise<{
  success: boolean;
  recordsSynced: number;
  error?: string;
}> {
  const startTime = Date.now();
  let recordsSynced = 0;

  try {
    // Connect to clinic database
    const clinicPool = new Pool({
      connectionString: `postgresql://AdminPetOps:%29%28%2A%2A%28098890%29@localhost:5432/${clinicDbName}`,
    });

    // Get clinic name
    const clinicNameResult = await clinicPool.query(
      'SELECT name FROM clinics WHERE id = $1 LIMIT 1',
      [clinicId]
    );
    const clinicName = clinicNameResult.rows[0]?.name || clinicId;

    // Fetch all patients from clinic database
    const patientsResult = await clinicPool.query(`
      SELECT 
        id as patient_id,
        name as pet_name,
        species as pet_species,
        breed as pet_breed,
        gender as pet_gender,
        age_years as pet_age_years,
        age_months as pet_age_months,
        date_of_birth as pet_date_of_birth,
        owner_name,
        owner_phone,
        owner_email,
        owner_address,
        created_at,
        updated_at
      FROM patients
      WHERE deleted_at IS NULL
    `);

    // Batch insert/update into admindb patient_registry
    for (const patient of patientsResult.rows) {
      await adminDb.query(
        `INSERT INTO patient_registry (
          clinic_id, clinic_name, patient_id,
          pet_name, pet_species, pet_breed, pet_gender,
          pet_age_years, pet_age_months, pet_date_of_birth,
          owner_name, owner_phone, owner_email, owner_address, owner_location,
          created_at, updated_at, last_synced_at
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, CURRENT_TIMESTAMP
        )
        ON CONFLICT (clinic_id, patient_id) 
        DO UPDATE SET
          pet_name = EXCLUDED.pet_name,
          pet_species = EXCLUDED.pet_species,
          pet_breed = EXCLUDED.pet_breed,
          pet_gender = EXCLUDED.pet_gender,
          pet_age_years = EXCLUDED.pet_age_years,
          pet_age_months = EXCLUDED.pet_age_months,
          pet_date_of_birth = EXCLUDED.pet_date_of_birth,
          owner_name = EXCLUDED.owner_name,
          owner_phone = EXCLUDED.owner_phone,
          owner_email = EXCLUDED.owner_email,
          owner_address = EXCLUDED.owner_address,
          owner_location = EXCLUDED.owner_location,
          updated_at = EXCLUDED.updated_at,
          last_synced_at = CURRENT_TIMESTAMP
        `,
        [
          clinicId,
          clinicName,
          patient.patient_id,
          patient.pet_name,
          patient.pet_species,
          patient.pet_breed,
          patient.pet_gender,
          patient.pet_age_years,
          patient.pet_age_months,
          patient.pet_date_of_birth,
          patient.owner_name,
          patient.owner_phone,
          patient.owner_email,
          patient.owner_address,
          patient.owner_address, // owner_location (same as address for now)
          patient.created_at,
          patient.updated_at,
        ]
      );
      recordsSynced++;
    }

    await clinicPool.end();

    // Log sync
    const duration = Date.now() - startTime;
    await adminDb.query(
      `INSERT INTO data_sync_log (clinic_id, sync_type, records_synced, sync_status, started_at, completed_at, duration_ms)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [clinicId, 'patients', recordsSynced, 'success', new Date(startTime), new Date(), duration]
    );

    console.log(`[Data Sync] Synced ${recordsSynced} patients from ${clinicId}`);

    return { success: true, recordsSynced };
  } catch (error) {
    console.error(`[Data Sync] Error syncing patients from ${clinicId}:`, error);
    
    // Log failed sync
    const duration = Date.now() - startTime;
    await adminDb.query(
      `INSERT INTO data_sync_log (clinic_id, sync_type, records_synced, sync_status, error_message, started_at, completed_at, duration_ms)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [clinicId, 'patients', recordsSynced, 'failed', String(error), new Date(startTime), new Date(), duration]
    );

    return { success: false, recordsSynced, error: String(error) };
  }
}

/**
 * Sync billing summary from a clinic database to admindb
 */
export async function syncBillingSummary(clinicId: string, clinicDbName: string): Promise<{
  success: boolean;
  recordsSynced: number;
  error?: string;
}> {
  const startTime = Date.now();
  let recordsSynced = 0;

  try {
    const clinicPool = new Pool({
      connectionString: `postgresql://AdminPetOps:%29%28%2A%2A%28098890%29@localhost:5432/${clinicDbName}`,
    });

   // Get clinic name
    const clinicNameResult = await clinicPool.query(
      'SELECT name FROM clinics WHERE id = $1 LIMIT 1',
      [clinicId]
    );
    const clinicName = clinicNameResult.rows[0]?.name || clinicId;

    // Get daily billing summary
    const billingSummary = await clinicPool.query(`
      SELECT 
        DATE(created_at) as summary_date,
        COUNT(*) as total_bills_generated,
        COALESCE(SUM(total_amount), 0) as total_amount,
        COALESCE(SUM(CASE WHEN payment_status = 'paid' THEN total_amount ELSE 0 END), 0) as total_paid,
        COALESCE(SUM(CASE WHEN payment_status != 'paid' THEN total_amount ELSE 0 END), 0) as total_pending
      FROM bills
      WHERE deleted_at IS NULL
      GROUP BY DATE(created_at)
      ORDER BY summary_date DESC
      LIMIT 90  -- Last 90 days
    `);

    for (const summary of billingSummary.rows) {
      await adminDb.query(
        `INSERT INTO billing_summary (
          clinic_id, clinic_name, summary_date,
          total_bills_generated, total_amount, total_paid, total_pending
        ) VALUES ($1, $2, $3, $4, $5, $6, $7)
        ON CONFLICT (clinic_id, summary_date)
        DO UPDATE SET
          total_bills_generated = EXCLUDED.total_bills_generated,
          total_amount = EXCLUDED.total_amount,
          total_paid = EXCLUDED.total_paid,
          total_pending = EXCLUDED.total_pending,
          updated_at = CURRENT_TIMESTAMP
        `,
        [
          clinicId,
          clinicName,
          summary.summary_date,
          summary.total_bills_generated,
          summary.total_amount,
          summary.total_paid,
          summary.total_pending,
        ]
      );
      recordsSynced++;
    }

    await clinicPool.end();

    // Log sync
    const duration = Date.now() - startTime;
    await adminDb.query(
      `INSERT INTO data_sync_log (clinic_id, sync_type, records_synced, sync_status, started_at, completed_at, duration_ms)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [clinicId, 'billing', recordsSynced, 'success', new Date(startTime), new Date(), duration]
    );

    console.log(`[Data Sync] Synced billing summary for ${clinicId}`);

    return { success: true, recordsSynced };
  } catch (error) {
    console.error(`[Data Sync] Error syncing billing from ${clinicId}:`, error);
    return { success: false, recordsSynced, error: String(error) };
  }
}

/**
 * Update clinic summary with aggregated metrics
 */
export async function updateClinicSummary(clinicId: string, clinicDbName: string): Promise<void> {
  try {
    const clinicPool = new Pool({
      connectionString: `postgresql://AdminPetOps:%29%28%2A%2A%28098890%29@localhost:5432/${clinicDbName}`,
    });

    // Get clinic name
    const clinicResult = await clinicPool.query(
      'SELECT name FROM clinics WHERE id = $1 LIMIT 1',
      [clinicId]
    );
    const clinicName = clinicResult.rows[0]?.name || clinicId;

    // Get aggregated metrics
    const metricsResult = await clinicPool.query(`
      SELECT 
        (SELECT COUNT(*) FROM patients WHERE deleted_at IS NULL) as total_patients,
        (SELECT COUNT(*) FROM bills WHERE deleted_at IS NULL) as total_bills,
        (SELECT COALESCE(SUM(total_amount), 0) FROM bills WHERE deleted_at IS NULL AND payment_status = 'paid') as total_revenue,
        (SELECT COUNT(*) FROM appointments WHERE deleted_at IS NULL) as total_appointments,
        (SELECT COUNT(*) FROM staff WHERE deleted_at IS NULL) as active_staff
    `);

    const metrics = metricsResult.rows[0];

    await adminDb.query(
      `INSERT INTO clinic_summary (
        clinic_id, clinic_name, total_patients, total_bills, total_revenue,
        total_appointments, active_staff, last_activity_at, last_synced_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
      ON CONFLICT (clinic_id)
      DO UPDATE SET
        clinic_name = EXCLUDED.clinic_name,
        total_patients = EXCLUDED.total_patients,
        total_bills = EXCLUDED.total_bills,
        total_revenue = EXCLUDED.total_revenue,
        total_appointments = EXCLUDED.total_appointments,
        active_staff = EXCLUDED.active_staff,
        last_activity_at = CURRENT_TIMESTAMP,
        last_synced_at = CURRENT_TIMESTAMP,
        updated_at = CURRENT_TIMESTAMP
      `,
      [
        clinicId,
        clinicName,
        metrics.total_patients,
        metrics.total_bills,
        metrics.total_revenue,
        metrics.total_appointments,
        metrics.active_staff,
      ]
    );

    await clinicPool.end();
    console.log(`[Data Sync] Updated clinic summary for ${clinicId}`);
  } catch (error) {
    console.error(`[Data Sync] Error updating clinic summary for ${clinicId}:`, error);
  }
}

/**
 * Sync all data for a clinic
 */
export async function syncClinicData(clinicId: string, clinicDbName: string): Promise<{
  success: boolean;
  results: {
    patients?: { success: boolean; recordsSynced: number };
    billing?: { success: boolean; recordsSynced: number };
    summary?: { success: boolean };
  };
}> {
  console.log(`[Data Sync] Starting full sync for ${clinicId}...`);

  const results: any = {};

  // Sync patients
  results.patients = await syncPatientsFrom(clinicId, clinicDbName);

  // Sync billing
  results.billing = await syncBillingSummary(clinicId, clinicDbName);

  // Update clinic summary
  await updateClinicSummary(clinicId, clinicDbName);
  results.summary = { success: true };

  const overallSuccess = results.patients.success && results.billing.success;

  console.log(`[Data Sync] Completed sync for ${clinicId}: ${overallSuccess ? 'SUCCESS' : 'PARTIAL'}`);

  return {
    success: overallSuccess,
    results,
  };
}

/**
 * Sync all clinics data
 */
export async function syncAllClinics(): Promise<void> {
  try {
    // Get all tenants from PetOps database
    const petOpsPool = new Pool({
      connectionString: process.env.DATABASE_URL,
    });

    const tenantsResult = await petOpsPool.query(
      'SELECT clinic_id, db_name FROM tenants ORDER BY clinic_id'
    );

    await petOpsPool.end();

    console.log(`[Data Sync] Starting sync for ${tenantsResult.rows.length} clinics...`);

    for (const tenant of tenantsResult.rows) {
      await syncClinicData(tenant.clinic_id, tenant.db_name);
    }

    console.log('[Data Sync] Completed sync for all clinics');
  } catch (error) {
    console.error('[Data Sync] Error syncing all clinics:', error);
  }
}
