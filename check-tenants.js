const pg = require('pg');

const pool = new pg.Pool({
  connectionString: 'postgresql://AdminPetOps:%29%28%2A%2A%28098890%29@localhost:5432/PetOps'
});

pool.query('SELECT clinic_id, db_name FROM tenants ORDER BY clinic_id', (err, res) => {
  if (err) {
    console.error('Error:', err.message);
  } else {
    console.log('\nTenant Mapping (clinic_id => db_name):');
    console.log('==========================================');
    res.rows.forEach(row => {
      console.log(`${row.clinic_id} => ${row.db_name}`);
    });
    console.log(`\nTotal tenants: ${res.rows.length}`);
  }
  pool.end();
});
