// Test script to verify appointments are being saved to database
// Run with: node test-appointments-db.js

const { Client } = require('pg');

const DATABASE_URL = 'postgresql://clinic_user:clinic_pass@localhost:5432/clinic_db';

async function testAppointments() {
  const client = new Client({ connectionString: DATABASE_URL });
  
  try {
    await client.connect();
    console.log('✅ Connected to database');
    
    // Query recent appointments
    const result = await client.query(`
      SELECT 
        a.id,
        a.clinic_id,
        a.patient_id,
        a.scheduled_at,
        a.type,
        a.assigned_staff,
        a.status,
        a.notes,
        a.created_at
      FROM appointments a
      WHERE a.clinic_id = 'clinic_001'
      ORDER BY a.created_at DESC
      LIMIT 10
    `);
    
    console.log(`\n📋 Found ${result.rows.length} appointments:\n`);
    
    if (result.rows.length === 0) {
      console.log('⚠️  No appointments found in database');
      console.log('This means appointments are NOT being saved to the backend.');
    } else {
      result.rows.forEach((appt, index) => {
        console.log(`${index + 1}. Appointment ID: ${appt.id}`);
        console.log(`   Clinic: ${appt.clinic_id}`);
        console.log(`   Patient ID: ${appt.patient_id}`);
        console.log(`   Scheduled: ${appt.scheduled_at}`);
        console.log(`   Type: ${appt.type}`);
        console.log(`   Status: ${appt.status}`);
        console.log(`   Staff: ${appt.assigned_staff || 'N/A'}`);
        console.log(`   Created: ${appt.created_at}`);
        console.log('');
      });
      
      console.log('✅ Appointments ARE being saved to the database!');
    }
    
    // Count total appointments
    const countResult = await client.query(`
      SELECT COUNT(*) as total FROM appointments WHERE clinic_id = 'clinic_001'
    `);
    console.log(`\n📊 Total appointments in database: ${countResult.rows[0].total}`);
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.log('\nTroubleshooting:');
    console.log('1. Make sure the PostgreSQL database is running');
    console.log('2. Check if the database connection details in .env are correct');
    console.log('3. Verify the clinic_001 database exists');
  } finally {
    await client.end();
    console.log('\n✅ Database connection closed');
  }
}

testAppointments();
