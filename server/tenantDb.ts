/**
 * Single-tenant database shim (PetOps Desktop, Phase A).
 *
 * The online app was multi-tenant: a `tenants` registry DB plus one Postgres
 * database per clinic, with a pool cache in this file. The desktop app has
 * ONE local database and ONE (real) clinic plus the built-in demo clinic,
 * both as rows in the same `clinics` table.
 *
 * So `getTenantDb()` now just returns the single local pool (`db` from
 * ./db) for any clinic id. The ~70 call sites in routes.ts need no edits.
 * `ensureTenantCoreSchema()` is kept — it is load-bearing runtime DDL
 * (walkin_invoices / broadcasts / extra columns, all IF NOT EXISTS).
 * All hardcoded fallback connection strings were deleted with the
 * multi-tenant code: there is no remote host to fall back to, ever.
 */

import { drizzle } from "drizzle-orm/node-postgres";
import { db } from "./db";

async function ensureTenantCoreSchema(database: ReturnType<typeof drizzle>) {
  await database.execute(`
    ALTER TABLE IF EXISTS patients
      ADD COLUMN IF NOT EXISTS is_walk_in BOOLEAN DEFAULT false;

    ALTER TABLE IF EXISTS archived_patients
      ADD COLUMN IF NOT EXISTS is_walk_in BOOLEAN DEFAULT false;

    ALTER TABLE IF EXISTS bills
      ADD COLUMN IF NOT EXISTS billable BOOLEAN DEFAULT true,
      ADD COLUMN IF NOT EXISTS status TEXT,
      ADD COLUMN IF NOT EXISTS paid_amount NUMERIC(10,2),
      ADD COLUMN IF NOT EXISTS balance_amount NUMERIC(10,2),
      ADD COLUMN IF NOT EXISTS ref TEXT,
      ADD COLUMN IF NOT EXISTS date TEXT,
      ADD COLUMN IF NOT EXISTS time TEXT,
      ADD COLUMN IF NOT EXISTS notes TEXT,
      ADD COLUMN IF NOT EXISTS payment_mode TEXT,
      ADD COLUMN IF NOT EXISTS discount_percent NUMERIC(5,2) DEFAULT 0,
      ADD COLUMN IF NOT EXISTS tax_percent NUMERIC(5,2) DEFAULT 0,
      ADD COLUMN IF NOT EXISTS is_insurance_claim BOOLEAN DEFAULT false,
      ADD COLUMN IF NOT EXISTS insurance_policy_id VARCHAR,
      ADD COLUMN IF NOT EXISTS insurance_provider_name TEXT,
      ADD COLUMN IF NOT EXISTS insurance_coverage_percent NUMERIC(5,2),
      ADD COLUMN IF NOT EXISTS insurance_claim_amount NUMERIC(10,2),
      ADD COLUMN IF NOT EXISTS pdf_url TEXT,
      ADD COLUMN IF NOT EXISTS created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;

    ALTER TABLE IF EXISTS archived_bills
      ADD COLUMN IF NOT EXISTS billable BOOLEAN DEFAULT true,
      ADD COLUMN IF NOT EXISTS status TEXT,
      ADD COLUMN IF NOT EXISTS paid_amount NUMERIC(10,2),
      ADD COLUMN IF NOT EXISTS balance_amount NUMERIC(10,2),
      ADD COLUMN IF NOT EXISTS ref TEXT,
      ADD COLUMN IF NOT EXISTS date TEXT,
      ADD COLUMN IF NOT EXISTS time TEXT,
      ADD COLUMN IF NOT EXISTS notes TEXT,
      ADD COLUMN IF NOT EXISTS payment_mode TEXT,
      ADD COLUMN IF NOT EXISTS discount_percent NUMERIC(5,2) DEFAULT 0,
      ADD COLUMN IF NOT EXISTS tax_percent NUMERIC(5,2) DEFAULT 0,
      ADD COLUMN IF NOT EXISTS is_insurance_claim BOOLEAN DEFAULT false,
      ADD COLUMN IF NOT EXISTS insurance_policy_id VARCHAR,
      ADD COLUMN IF NOT EXISTS insurance_provider_name TEXT,
      ADD COLUMN IF NOT EXISTS insurance_coverage_percent NUMERIC(5,2),
      ADD COLUMN IF NOT EXISTS insurance_claim_amount NUMERIC(10,2),
      ADD COLUMN IF NOT EXISTS pdf_url TEXT,
      ADD COLUMN IF NOT EXISTS created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      ADD COLUMN IF NOT EXISTS archived_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;

    ALTER TABLE IF EXISTS bill_items
      ADD COLUMN IF NOT EXISTS description TEXT,
      ADD COLUMN IF NOT EXISTS category TEXT,
      ADD COLUMN IF NOT EXISTS qty INTEGER DEFAULT 1,
      ADD COLUMN IF NOT EXISTS discount_percent NUMERIC(5,2) DEFAULT 0,
      ADD COLUMN IF NOT EXISTS discount_amount NUMERIC(10,2) DEFAULT 0,
      ADD COLUMN IF NOT EXISTS line_total NUMERIC(10,2);

    ALTER TABLE IF EXISTS archived_bill_items
      ADD COLUMN IF NOT EXISTS description TEXT,
      ADD COLUMN IF NOT EXISTS category TEXT,
      ADD COLUMN IF NOT EXISTS qty INTEGER DEFAULT 1,
      ADD COLUMN IF NOT EXISTS discount_percent NUMERIC(5,2) DEFAULT 0,
      ADD COLUMN IF NOT EXISTS discount_amount NUMERIC(10,2) DEFAULT 0,
      ADD COLUMN IF NOT EXISTS line_total NUMERIC(10,2),
      ADD COLUMN IF NOT EXISTS archived_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;

    ALTER TABLE IF EXISTS walkin_invoices
      ADD COLUMN IF NOT EXISTS discount NUMERIC(10,2) DEFAULT 0,
      ADD COLUMN IF NOT EXISTS discount_percent NUMERIC(5,2) DEFAULT 0,
      ADD COLUMN IF NOT EXISTS tax NUMERIC(10,2) DEFAULT 0,
      ADD COLUMN IF NOT EXISTS tax_percent NUMERIC(5,2) DEFAULT 0,
      ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'issued',
      ADD COLUMN IF NOT EXISTS paid_amount NUMERIC(10,2) DEFAULT 0,
      ADD COLUMN IF NOT EXISTS balance_amount NUMERIC(10,2) DEFAULT 0,
      ADD COLUMN IF NOT EXISTS ref TEXT,
      ADD COLUMN IF NOT EXISTS date TEXT,
      ADD COLUMN IF NOT EXISTS time TEXT,
      ADD COLUMN IF NOT EXISTS notes TEXT,
      ADD COLUMN IF NOT EXISTS payment_mode TEXT,
      ADD COLUMN IF NOT EXISTS is_insurance_claim BOOLEAN DEFAULT false,
      ADD COLUMN IF NOT EXISTS insurance_policy_id VARCHAR,
      ADD COLUMN IF NOT EXISTS insurance_provider_name TEXT,
      ADD COLUMN IF NOT EXISTS insurance_coverage_percent NUMERIC(5,2),
      ADD COLUMN IF NOT EXISTS insurance_claim_amount NUMERIC(10,2),
      ADD COLUMN IF NOT EXISTS registered_patient_id VARCHAR,
      ADD COLUMN IF NOT EXISTS pdf_url TEXT,
      ADD COLUMN IF NOT EXISTS created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;

    ALTER TABLE IF EXISTS walkin_invoice_items
      ADD COLUMN IF NOT EXISTS description TEXT,
      ADD COLUMN IF NOT EXISTS category TEXT,
      ADD COLUMN IF NOT EXISTS quantity INTEGER DEFAULT 1,
      ADD COLUMN IF NOT EXISTS discount_percent NUMERIC(5,2) DEFAULT 0,
      ADD COLUMN IF NOT EXISTS discount_amount NUMERIC(10,2) DEFAULT 0,
      ADD COLUMN IF NOT EXISTS line_total NUMERIC(10,2);
  `);

  await database.execute(`
    CREATE TABLE IF NOT EXISTS walkin_invoices (
      id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
      clinic_id VARCHAR NOT NULL,
      client_name TEXT NOT NULL,
      staff_id VARCHAR NOT NULL,
      subtotal NUMERIC(10,2) NOT NULL,
      discount NUMERIC(10,2) DEFAULT 0,
      discount_percent NUMERIC(5,2) DEFAULT 0,
      tax NUMERIC(10,2) DEFAULT 0,
      tax_percent NUMERIC(5,2) DEFAULT 0,
      total NUMERIC(10,2) NOT NULL,
      status TEXT DEFAULT 'issued',
      paid_amount NUMERIC(10,2) DEFAULT 0,
      balance_amount NUMERIC(10,2) DEFAULT 0,
      ref TEXT,
      date TEXT,
      time TEXT,
      notes TEXT,
      payment_mode TEXT,
      is_insurance_claim BOOLEAN DEFAULT false,
      insurance_policy_id VARCHAR,
      insurance_provider_name TEXT,
      insurance_coverage_percent NUMERIC(5,2),
      insurance_claim_amount NUMERIC(10,2),
      registered_patient_id VARCHAR,
      pdf_url TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS walkin_invoice_items (
      id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
      invoice_id VARCHAR NOT NULL,
      inventory_item_id VARCHAR NOT NULL,
      description TEXT,
      category TEXT,
      quantity INTEGER DEFAULT 1,
      unit_price NUMERIC(10,2) NOT NULL,
      discount_percent NUMERIC(5,2) DEFAULT 0,
      discount_amount NUMERIC(10,2) DEFAULT 0,
      line_total NUMERIC(10,2) NOT NULL
    );

    CREATE TABLE IF NOT EXISTS broadcasts (
      id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
      clinic_id VARCHAR NOT NULL,
      title TEXT NOT NULL,
      description TEXT,
      image_url TEXT,
      type TEXT DEFAULT 'announcement',
      start_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      end_date TIMESTAMP,
      active BOOLEAN DEFAULT true,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);
}

let schemaEnsured = false;

/**
 * Single-tenant shim: every clinic id maps to the one local database.
 * Runs the runtime DDL once, then returns the shared pool.
 */
export async function getTenantDb(_clinicId: string) {
  if (!schemaEnsured) {
    await ensureTenantCoreSchema(db as any);
    schemaEnsured = true;
  }
  return db;
}

/** No-op in single-tenant mode: one shared pool, nothing to release. */
export function releaseTenantDb(_clinicId: string) {
  return;
}

/** No-op: the process owns the single pool; it closes on exit. */
export async function closeAllPools() {
  return;
}
