#!/usr/bin/env node
const pg = require('pg');

(async () => {
  try {
    console.log('Connecting to PetOps database...');
    const pool = new pg.Pool({
      user: 'AdminPetOps',
      password: ')(**(098890)',
      host: 'localhost',
      port: 5432,
      database: 'PetOps'
    });
    
    console.log('✓ Connected');
    
    const result = await pool.query('SELECT clinic_id, db_name FROM tenants');
    console.log('\nTenants:');
    result.rows.forEach(r => console.log(`  - ${r.clinic_id}: ${r.db_name}`));
    
    await pool.end();
  } catch (err) {
    console.error('ERROR:', err.message);
    console.error('Full error:', err);
  }
})();
