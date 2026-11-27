/**
 * Single-tenant database shim (PetOps Desktop, Phase B — SQLite).
 *
 * The online app was multi-tenant: a `tenants` registry DB plus one Postgres
 * database per clinic, with a pool cache in this file. The desktop app has
 * ONE local database and ONE (real) clinic plus the built-in demo clinic,
 * both as rows in the same `clinics` table.
 *
 * So `getTenantDb()` just returns the single local SQLite database
 * (`db` from ./db) for any clinic id. The ~70 call sites in routes.ts
 * need no edits. `ensureTenantCoreSchema()` is kept — it is load-bearing
 * runtime DDL for databases created before a column existed: SQLite has
 * no `ADD COLUMN IF NOT EXISTS`, so each column is added only when
 * `PRAGMA table_info` says it is missing, one ALTER per column
 * (SQLite allows one column per ALTER). All of these columns are also in
 * shared/schema.ts, so a fresh database already has them; the backfill
 * only matters for a database file created by an earlier schema.
 * No `RESET ALL`, no pg client, no gen_random_uuid() anywhere.
 */

import { getDb, getSqlite, type PetOpsDatabase } from "./db";

/** Columns the old pg `ensureTenantCoreSchema` used to add, with their
 *  SQLite equivalents (money INTEGER cents, booleans INTEGER 0/1,
 *  timestamps TEXT). Kept as a backfill for pre-existing database files. */
const BACKFILL_COLUMNS: Array<{ table: string; column: string; ddl: string }> = [
  { table: "patients", column: "is_walk_in", ddl: "INTEGER DEFAULT 0" },
  { table: "archived_patients", column: "is_walk_in", ddl: "INTEGER DEFAULT 0" },
  { table: "bills", column: "billable", ddl: "INTEGER DEFAULT 1" },
  { table: "bills", column: "status", ddl: "TEXT" },
  { table: "bills", column: "paid_amount", ddl: "INTEGER" },
  { table: "bills", column: "balance_amount", ddl: "INTEGER" },
  { table: "bills", column: "ref", ddl: "TEXT" },
  { table: "bills", column: "date", ddl: "TEXT" },
  { table: "bills", column: "time", ddl: "TEXT" },
  { table: "bills", column: "notes", ddl: "TEXT" },
  { table: "bills", column: "payment_mode", ddl: "TEXT" },
  { table: "bills", column: "discount_percent", ddl: "INTEGER DEFAULT 0" },
  { table: "bills", column: "tax_percent", ddl: "INTEGER DEFAULT 0" },
  { table: "bills", column: "is_insurance_claim", ddl: "INTEGER DEFAULT 0" },
  { table: "bills", column: "insurance_policy_id", ddl: "TEXT" },
  { table: "bills", column: "insurance_provider_name", ddl: "TEXT" },
  { table: "bills", column: "insurance_coverage_percent", ddl: "INTEGER" },
  { table: "bills", column: "insurance_claim_amount", ddl: "INTEGER" },
  { table: "bills", column: "pdf_url", ddl: "TEXT" },
  { table: "bills", column: "created_at", ddl: "TEXT DEFAULT CURRENT_TIMESTAMP" },
  { table: "archived_bills", column: "billable", ddl: "INTEGER DEFAULT 1" },
  { table: "archived_bills", column: "status", ddl: "TEXT" },
  { table: "archived_bills", column: "paid_amount", ddl: "INTEGER" },
  { table: "archived_bills", column: "balance_amount", ddl: "INTEGER" },
  { table: "archived_bills", column: "ref", ddl: "TEXT" },
  { table: "archived_bills", column: "date", ddl: "TEXT" },
  { table: "archived_bills", column: "time", ddl: "TEXT" },
  { table: "archived_bills", column: "notes", ddl: "TEXT" },
  { table: "archived_bills", column: "payment_mode", ddl: "TEXT" },
  { table: "archived_bills", column: "discount_percent", ddl: "INTEGER DEFAULT 0" },
  { table: "archived_bills", column: "tax_percent", ddl: "INTEGER DEFAULT 0" },
  { table: "archived_bills", column: "is_insurance_claim", ddl: "INTEGER DEFAULT 0" },
  { table: "archived_bills", column: "insurance_policy_id", ddl: "TEXT" },
  { table: "archived_bills", column: "insurance_provider_name", ddl: "TEXT" },
  { table: "archived_bills", column: "insurance_coverage_percent", ddl: "INTEGER" },
  { table: "archived_bills", column: "insurance_claim_amount", ddl: "INTEGER" },
  { table: "archived_bills", column: "pdf_url", ddl: "TEXT" },
  { table: "archived_bills", column: "created_at", ddl: "TEXT DEFAULT CURRENT_TIMESTAMP" },
  { table: "archived_bills", column: "archived_at", ddl: "TEXT DEFAULT CURRENT_TIMESTAMP" },
  { table: "bill_items", column: "description", ddl: "TEXT" },
  { table: "bill_items", column: "category", ddl: "TEXT" },
  { table: "bill_items", column: "qty", ddl: "INTEGER DEFAULT 1" },
  { table: "bill_items", column: "discount_percent", ddl: "INTEGER DEFAULT 0" },
  { table: "bill_items", column: "discount_amount", ddl: "INTEGER DEFAULT 0" },
  { table: "bill_items", column: "line_total", ddl: "INTEGER" },
  { table: "archived_bill_items", column: "description", ddl: "TEXT" },
  { table: "archived_bill_items", column: "category", ddl: "TEXT" },
  { table: "archived_bill_items", column: "qty", ddl: "INTEGER DEFAULT 1" },
  { table: "archived_bill_items", column: "discount_percent", ddl: "INTEGER DEFAULT 0" },
  { table: "archived_bill_items", column: "discount_amount", ddl: "INTEGER DEFAULT 0" },
  { table: "archived_bill_items", column: "line_total", ddl: "INTEGER" },
  { table: "archived_bill_items", column: "archived_at", ddl: "TEXT DEFAULT CURRENT_TIMESTAMP" },
  { table: "walkin_invoices", column: "discount", ddl: "INTEGER DEFAULT 0" },
  { table: "walkin_invoices", column: "discount_percent", ddl: "INTEGER DEFAULT 0" },
  { table: "walkin_invoices", column: "tax", ddl: "INTEGER DEFAULT 0" },
  { table: "walkin_invoices", column: "tax_percent", ddl: "INTEGER DEFAULT 0" },
  { table: "walkin_invoices", column: "status", ddl: "TEXT DEFAULT 'issued'" },
  { table: "walkin_invoices", column: "paid_amount", ddl: "INTEGER DEFAULT 0" },
  { table: "walkin_invoices", column: "balance_amount", ddl: "INTEGER DEFAULT 0" },
  { table: "walkin_invoices", column: "ref", ddl: "TEXT" },
  { table: "walkin_invoices", column: "date", ddl: "TEXT" },
  { table: "walkin_invoices", column: "time", ddl: "TEXT" },
  { table: "walkin_invoices", column: "notes", ddl: "TEXT" },
  { table: "walkin_invoices", column: "payment_mode", ddl: "TEXT" },
  { table: "walkin_invoices", column: "is_insurance_claim", ddl: "INTEGER DEFAULT 0" },
  { table: "walkin_invoices", column: "insurance_policy_id", ddl: "TEXT" },
  { table: "walkin_invoices", column: "insurance_provider_name", ddl: "TEXT" },
  { table: "walkin_invoices", column: "insurance_coverage_percent", ddl: "INTEGER" },
  { table: "walkin_invoices", column: "insurance_claim_amount", ddl: "INTEGER" },
  { table: "walkin_invoices", column: "registered_patient_id", ddl: "TEXT" },
  { table: "walkin_invoices", column: "pdf_url", ddl: "TEXT" },
  { table: "walkin_invoices", column: "created_at", ddl: "TEXT DEFAULT CURRENT_TIMESTAMP" },
  { table: "walkin_invoice_items", column: "description", ddl: "TEXT" },
  { table: "walkin_invoice_items", column: "category", ddl: "TEXT" },
  { table: "walkin_invoice_items", column: "quantity", ddl: "INTEGER DEFAULT 1" },
  { table: "walkin_invoice_items", column: "discount_percent", ddl: "INTEGER DEFAULT 0" },
  { table: "walkin_invoice_items", column: "discount_amount", ddl: "INTEGER DEFAULT 0" },
  { table: "walkin_invoice_items", column: "line_total", ddl: "INTEGER" },
];

async function ensureTenantCoreSchema(): Promise<void> {
  const sqlite = getSqlite();
  for (const { table, column, ddl } of BACKFILL_COLUMNS) {
    const cols = sqlite
      .prepare(`PRAGMA table_info("${table}")`)
      .all() as Array<{ name: string }>;
    if (!cols.some((c) => c.name === column)) {
      sqlite.exec(`ALTER TABLE "${table}" ADD COLUMN "${column}" ${ddl}`);
    }
  }
}

let schemaEnsured = false;

/**
 * Single-tenant shim: every clinic id maps to the one local database.
 * Runs the runtime DDL once, then returns the shared db.
 */
export async function getTenantDb(_clinicId: string): Promise<PetOpsDatabase> {
  if (!schemaEnsured) {
    await ensureTenantCoreSchema();
    schemaEnsured = true;
  }
  return getDb();
}

/** No-op in single-tenant mode: one shared database, nothing to release. */
export function releaseTenantDb(_clinicId: string) {
  return;
}

/** No-op: the process owns the single database; it closes on exit. */
export async function closeAllPools() {
  return;
}
