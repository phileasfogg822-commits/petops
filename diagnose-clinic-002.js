#!/usr/bin/env node

/**
 * Diagnostic script to check clinic-002 database connectivity and state
 */

const pg = require('pg');
require('dotenv').config();

async function diagnose() {
  console.log('=== CLINIC-002 DIAGNOSTIC ===\n');

  // Parse connection string - convert Docker hostname to localhost
  let databaseUrl = process.env.DATABASE_URL || 'postgresql://AdminPetOps:%29%28%2A%2A%28098890%29@localhost:5432/PetOps';
  databaseUrl = databaseUrl.replace('@postgres:', '@localhost:');  // Convert Docker URL to localhost
  console.log('Admin DB URL:', databaseUrl.replace(/:.*@/, ':***@'));

  try {
    // Connect to admin database
    const adminPool = new pg.Pool({ connectionString: databaseUrl, max: 1 });
    
    console.log('\n1. Checking tenants table...');
    const tenantsResult = await adminPool.query('SELECT * FROM tenants WHERE clinic_id = $1', ['clinic-002']);
    
    if (tenantsResult.rows.length === 0) {
      console.log('❌ clinic-002 NOT FOUND in tenants table');
      console.log('\nAll registered tenants:');
      const allResult = await adminPool.query('SELECT clinic_id, db_name FROM tenants ORDER BY clinic_id');
      console.table(allResult.rows);
    } else {
      const tenant = tenantsResult.rows[0];
      console.log('✓ Found tenant:', tenant);
      console.log('  - clinic_id:', tenant.clinic_id);
      console.log('  - db_name:', tenant.db_name);
      
      // Try to connect to the tenant database
      console.log('\n2. Attempting to connect to tenant database...');
      const tenantUrl = databaseUrl.replace('/PetOps', '/' + tenant.db_name);
      console.log('   Tenant DB URL:', tenantUrl.replace(/:.*@/, ':***@'));
      
      try {
        const tenantPool = new pg.Pool({ connectionString: tenantUrl, max: 1, connectionTimeoutMillis: 5000 });
        const testResult = await tenantPool.query('SELECT tablename FROM pg_tables WHERE schemaname = $1', ['public']);
        console.log('✓ Successfully connected to tenant database');
        console.log('  - Tables found:', testResult.rows.length);
        console.table(testResult.rows.slice(0, 10));
        
        // Check bills table
        console.log('\n3. Checking bills table...');
        const billsResult = await tenantPool.query('SELECT COUNT(*) as bill_count FROM bills WHERE clinic_id = $1', ['clinic-002']);
        console.log('  - Bills count for clinic-002:', billsResult.rows[0].bill_count);
        
        // Try to fetch one bill with details
        if (billsResult.rows[0].bill_count > 0) {
          console.log('\n4. Sample bill data:');
          const sampleBill = await tenantPool.query('SELECT * FROM bills WHERE clinic_id = $1 LIMIT 1', ['clinic-002']);
          console.log('  First bill:', sampleBill.rows[0]);
        }
        
        await tenantPool.end();
      } catch (err) {
        console.log('❌ Failed to connect to tenant database:');
        console.log('   Error:', err.message);
        console.log('   Code:', err.code);
      }
    }
    
    await adminPool.end();
    
  } catch (error) {
    console.error('❌ Error during diagnosis:');
    console.error('   Message:', error.message);
    console.error('   Code:', error.code);
    console.error('   Full error:', error);
  }
  
  process.exit(0);
}

diagnose();
