const pg = require('pg');
const bcrypt = require('bcrypt');

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://clinic_user:clinic_pass@localhost:5432/clinic_db',
});

async function seed() {
  const client = await pool.connect();
  try {
    // Define 10 clinic credentials
    const clinics = [
      { username: 'doctor', password: 'password123', name: 'City Veterinary Clinic' },
      { username: 'vetcare', password: 'vetcare123', name: 'VetCare Animal Hospital' },
      { username: 'petville', password: 'petville456', name: 'Petville Medical Center' },
      { username: 'animalhealth', password: 'animalhealth789', name: 'Animal Health Clinic' },
      { username: 'pawsvet', password: 'pawsvet101', name: 'Paws Veterinary Services' },
      { username: 'petdoctor', password: 'petdoctor202', name: 'Pet Doctor Clinic' },
      { username: 'healthyanimals', password: 'healthy303', name: 'Healthy Animals Clinic' },
      { username: 'petcare', password: 'petcare404', name: 'Pet Care Hospital' },
      { username: 'vetpro', password: 'vetpro505', name: 'VetPro Clinic' },
      { username: 'petmedics', password: 'petmedics606', name: 'Pet Medics Center' },
    ];

    // Hash all passwords and insert
    for (const clinic of clinics) {
      const hashedPassword = await bcrypt.hash(clinic.password, 10);
      
      await client.query(
        `INSERT INTO clinics (username, password, name, is_active) 
         VALUES ($1, $2, $3, true)
         ON CONFLICT (username) DO NOTHING`,
        [clinic.username, hashedPassword, clinic.name]
      );
      
      console.log(`✓ Clinic created: ${clinic.username}/${clinic.password}`);
    }
    
    console.log('\n✅ All 10 clinics seeded successfully!');
  } catch (error) {
    console.error('Error seeding database:', error);
  } finally {
    client.release();
    await pool.end();
  }
}

seed();

