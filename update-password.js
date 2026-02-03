const pg = require('pg');
const bcrypt = require('bcrypt');

(async () => {
  try {
    const hash = await bcrypt.hash('test123', 10);
    console.log('Generated hash:', hash);
    
    const pool = new pg.Pool({
      connectionString: 'postgresql://clinic_user:clinic_pass@localhost:5432/clinic_db_clinic_001'
    });
    
    const result = await pool.query(
      'UPDATE clinics SET password = $1 WHERE username = $2 RETURNING id, username',
      [hash, 'admin@clinic-001']
    );
    
    console.log('Password updated successfully:', result.rows[0]);
    await pool.end();
  } catch (error) {
    console.error('Error:', error);
  }
})();
