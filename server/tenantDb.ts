/**
 * Multi-tenant database management
 * Maps clinic/username to dedicated tenant database
 * Caches connection pools to avoid repeated pool creation
 */

import pg from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import * as schema from '@shared/schema';

interface PoolCache {
  pool: pg.Pool;
  db: ReturnType<typeof drizzle>;
  refCount: number;
}

interface ConnectionConfig {
  user: string;
  password: string;
  host: string;
  port: number;
  database: string;
}

// Cache of clinic ID → {pool, db, refCount}
const poolCache = new Map<string, PoolCache>();
const tenantSchemaInitialized = new Set<string>();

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

/**
 * Parse DATABASE_URL and extract connection components
 */
function parseConnectionString(connStr: string): ConnectionConfig {
  try {
    const url = new URL(connStr);
    return {
      user: decodeURIComponent(url.username),
      password: decodeURIComponent(url.password),
      host: url.hostname || 'localhost',
      port: parseInt(url.port || '5432', 10),
      database: url.pathname.replace(/^\//, '') || 'postgres',
    };
  } catch (error) {
    throw new Error(`Failed to parse DATABASE_URL: ${error}`);
  }
}

// Lazy initialization of admin pool/db
let adminPool: pg.Pool | null = null;
let adminDb: ReturnType<typeof drizzle> | null = null;
let adminConfig: ConnectionConfig | null = null;

function getAdminPool() {
  if (!adminPool) {
    // Main database connection (admin DB for tenants table)
    const connStr = process.env.DATABASE_URL || 'postgresql://clinic_user:clinic_pass@localhost:5432/PetOps';
    adminConfig = parseConnectionString(connStr);
    adminPool = new pg.Pool({
      user: adminConfig.user,
      password: adminConfig.password,
      host: adminConfig.host,
      port: adminConfig.port,
      database: adminConfig.database,
      max: 5,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 2000,
    });
    adminDb = drizzle(adminPool, { schema });
  }
  return adminPool;
}

function getAdminDb() {
  getAdminPool(); // Ensure initialized
  return adminDb!;
}

function getAdminConfig() {
  getAdminPool(); // Ensure initialized
  return adminConfig!;
}

/**
 * Get or create tenant database for a clinic
 * Reuses cached pools to minimize overhead
 */
export async function getTenantDb(clinicId: string) {
  console.log("[getTenantDb] Called with clinicId:", clinicId);
  
  if (poolCache.has(clinicId)) {
    const cached = poolCache.get(clinicId)!;
    cached.refCount++;
    console.log("[getTenantDb] Using cached pool for:", clinicId);
    return cached.db;
  }

  console.log("[getTenantDb] Querying tenants table for:", clinicId);
  // Query tenants table to get db_name
  const adminClient = await getAdminPool().connect();
  try {
    const result = await adminClient.query(
      'SELECT db_name FROM tenants WHERE clinic_id = $1 LIMIT 1',
      [clinicId]
    );

    console.log("[getTenantDb] Query result:", result.rows);
    
    if (!result.rows.length) {
      throw new Error(`No tenant database found for clinic: ${clinicId}`);
    }

    const dbName = result.rows[0].db_name;
    console.log("[getTenantDb] Found db_name:", dbName);
    
    const config = getAdminConfig();
    // Build tenant config with same user/password as admin but different database
    const tenantConfig: ConnectionConfig = {
      user: config.user,
      password: config.password,
      host: config.host,
      port: config.port,
      database: dbName,
    };
    
    const tenantPool = new pg.Pool({
      user: tenantConfig.user,
      password: tenantConfig.password,
      host: tenantConfig.host,
      port: tenantConfig.port,
      database: tenantConfig.database,
      max: 5,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 2000,
    });

    const tenantDb = drizzle(tenantPool, { schema });

    if (!tenantSchemaInitialized.has(clinicId)) {
      await ensureTenantCoreSchema(tenantDb);
      tenantSchemaInitialized.add(clinicId);
    }

    // Cache the pool
    poolCache.set(clinicId, {
      pool: tenantPool,
      db: tenantDb,
      refCount: 1,
    });

    return tenantDb;
  } finally {
    adminClient.release();
  }
}

/**
 * Release reference to tenant database
 * Closes pool if refCount reaches 0
 */
export function releaseTenantDb(clinicId: string) {
  const cached = poolCache.get(clinicId);
  if (!cached) return;

  cached.refCount = Math.max(0, cached.refCount - 1);
}

/**
 * Close all cached pools (for graceful shutdown)
 */
export async function closeAllPools() {
  const promises: Promise<void>[] = [];

  for (const [clinicId, cached] of poolCache) {
    promises.push(
      cached.pool.end().catch(err => console.error(`Error closing pool for ${clinicId}:`, err))
    );
  }

  poolCache.clear();
  tenantSchemaInitialized.clear();

  // Close admin pool
  if (adminPool) {
    promises.push(
      getAdminPool().end().catch(err => console.error('Error closing admin pool:', err))
    );
  }

  await Promise.all(promises);
}

export { getAdminDb };
