#!/usr/bin/env node

/**
 * Diagnostic script to check tables in clinic-002 database
 */

const pg = require('pg');
require('dotenv').config();

async function diagnose() {
  console.log('=== CHECKING CLINIC-002 DATABASE SCHEMA ===\n');

  try {
    const adminPool = new pg.Pool({
      user: 'AdminPetOps',
      password: ')(**(098890)',
      host: 'localhost',
      port: 5432,
      database: 'PetOps',
      max: 1
    });
    
    console.log('Connected to admin database');
    const tenantsResult = await adminPool.query('SELECT db_name FROM tenants WHERE clinic_id = $1', ['clinic-002']);
    if (!tenantsResult.rows.length) {
      console.error('clinic-002 not found in tenants table');
      process.exit(1);
    }
    const dbName = tenantsResult.rows[0].db_name;
    
    const tenantPool = new pg.Pool({
      user: 'AdminPetOps',
      password: ')(**(098890)',
      host: 'localhost',
      port: 5432,
      database: dbName,
      max: 1
    });
    
    console.log('Connected to clinic-002 database:', dbName);
    
    // Check if bill_items table exists
    console.log('1. Checking table existence...');
    const tablesResult = await tenantPool.query(`
      SELECT tablename FROM pg_tables 
      WHERE schemaname = 'public' AND tablename IN ('bills', 'bill_items')
      ORDER BY tablename
    `);
    console.log('  Tables found:');
    console.table(tablesResult.rows);
    
    // Check bills table structure
    console.log('\n2. Bills table columns:');
    const billsSchema = await tenantPool.query(`
      SELECT column_name, data_type, is_nullable 
      FROM information_schema.columns 
      WHERE table_name = 'bills'
      ORDER BY ordinal_position
    `);
    console.table(billsSchema.rows);
    
    // Check bill_items table structure
    if (tablesResult.rows.some(r => r.tablename === 'bill_items')) {
      console.log('\n3. Bill_items table columns:');
      const billItemsSchema = await tenantPool.query(`
        SELECT column_name, data_type, is_nullable 
        FROM information_schema.columns 
        WHERE table_name = 'bill_items'
        ORDER BY ordinal_position
      `);
      console.table(billItemsSchema.rows);
    } else {
      console.log('\n3. ❌ bill_items table DOES NOT EXIST');
    }
    
    // Try to fetch bills and see what structure they have
    console.log('\n4. Attempting to fetch bills...');
    try {
      const billsData = await tenantPool.query('SELECT * FROM bills LIMIT 1');
      console.log('  ✓ Bills query successful, first row keys:');
      if (billsData.rows.length > 0) {
        console.log('   ', Object.keys(billsData.rows[0]));
      }
    } catch (err) {
      console.log('  ❌ Error querying bills:', err.message);
    }
    
    // Try with billItems
    console.log('\n5. Attempting to fetch bill_items...');
    try {
      const itemsData = await tenantPool.query('SELECT * FROM bill_items LIMIT 1');
      console.log('  ✓ Bill_items query successful');
    } catch (err) {
      console.log('  ❌ Error querying bill_items:', err.message);
    }
    
    await tenantPool.end();
    await adminPool.end();
    
  } catch (error) {
    console.error('Error:', error.message);
  }
  
  process.exit(0);
}

diagnose();
