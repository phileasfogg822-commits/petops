const pg = require('pg');

const pool = new pg.Pool({
  connectionString: 'postgresql://AdminPetOps:%29%28%2A%2A%28098890%29@localhost:5432/PetOps'
});

async function fixClinic003Mapping() {
  try {
    // Fix the tenant mapping for clinic-003
    const result = await pool.query(
      'UPDATE tenants SET clinic_id = $1 WHERE clinic_id = $2 RETURNING clinic_id, db_name',
      ['clinic-003', 'DPH']
    );

    if (result.rows.length > 0) {
      console.log('✅ Fixed tenant mapping:');
      result.rows.forEach(row => {
        console.log(`   ${row.clinic_id} => ${row.db_name}`);
      });
    } else {
      console.log('No rows updated. DPH might not exist in tenants table.');
    }

    // Verify all tenants now
    const verification = await pool.query(
      'SELECT clinic_id, db_name FROM tenants ORDER BY clinic_id'
    );
    
    console.log('\n✅ Current tenant mapping:');
    verification.rows.forEach(row => {
      console.log(`   ${row.clinic_id} => ${row.db_name}`);
    });
    console.log(`\nTotal tenants: ${verification.rows.length}`);
    
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await pool.end();
  }
}

fixClinic003Mapping();
