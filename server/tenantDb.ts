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

// Cache of clinic ID → {pool, db, refCount}
const poolCache = new Map<string, PoolCache>();

// Main database connection (admin DB for tenants table)
const adminPool = new pg.Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://clinic_user:clinic_pass@postgres:5432/clinic_db',
  max: 5,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

const adminDb = drizzle(adminPool, { schema });

/**
 * Get or create tenant database for a clinic
 * Reuses cached pools to minimize overhead
 */
export async function getTenantDb(clinicId: string) {
  if (poolCache.has(clinicId)) {
    const cached = poolCache.get(clinicId)!;
    cached.refCount++;
    return cached.db;
  }

  // Query tenants table to get db_name
  const adminClient = await adminPool.connect();
  try {
    const result = await adminClient.query(
      'SELECT db_name FROM tenants WHERE clinic_id = $1 LIMIT 1',
      [clinicId]
    );

    if (!result.rows.length) {
      throw new Error(`No tenant database found for clinic: ${clinicId}`);
    }

    const dbName = result.rows[0].db_name;
    const tenantConnectionString = buildTenantConnectionString(dbName);
    
    const tenantPool = new pg.Pool({
      connectionString: tenantConnectionString,
      max: 5,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 2000,
    });

    const tenantDb = drizzle(tenantPool, { schema });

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
 * Get admin database (for queries on main clinic_db)
 */
export function getAdminDb() {
  return adminDb;
}

/**
 * Release reference to tenant database
 * Closes pool if refCount reaches 0
 */
export function releaseTenantDb(clinicId: string) {
  const cached = poolCache.get(clinicId);
  if (!cached) return;

  cached.refCount--;
  if (cached.refCount === 0) {
    cached.pool.end().catch(err => console.error(`Error closing pool for ${clinicId}:`, err));
    poolCache.delete(clinicId);
  }
}

/**
 * Build tenant connection string from db name
 */
function buildTenantConnectionString(dbName: string): string {
  const mainUrl = process.env.DATABASE_URL || 'postgresql://clinic_user:clinic_pass@postgres:5432/clinic_db';
  return mainUrl.includes('/')
    ? mainUrl.replace(/\/[^\/]+$/, `/${dbName}`)
    : `postgresql://clinic_user:clinic_pass@postgres:5432/${dbName}`;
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

  // Close admin pool
  promises.push(
    adminPool.end().catch(err => console.error('Error closing admin pool:', err))
  );

  await Promise.all(promises);
}
