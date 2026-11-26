// Test script to verify appointments via API
// Run with: node test-appointments-api.js
// Make sure the backend server is running on port 5000

const http = require('http');

const API_URL = 'http://localhost:5000';
const CLINIC_ID = 'clinic_001';

async function makeRequest(method, path, data = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, API_URL);
    const options = {
      method,
      headers: {
        'Content-Type': 'application/json',
      },
    };

    const req = http.request(url, options, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(body);
          resolve({ status: res.statusCode, data: parsed });
        } catch {
          resolve({ status: res.statusCode, data: body });
        }
      });
    });

    req.on('error', reject);
    
    if (data) {
      req.write(JSON.stringify(data));
    }
    
    req.end();
  });
}

async function testAppointments() {
  try {
    console.log('🧪 Testing Appointments API\n');
    console.log('================================\n');

    // Test 1: Fetch appointments
    console.log('1️⃣  Fetching appointments from API...');
    const response = await makeRequest('GET', `/api/appointments/${CLINIC_ID}`);
    
    if (response.status !== 200) {
      console.log(`❌ Error: API returned status ${response.status}`);
      console.log('Response:', response.data);
      return;
    }

    const appointments = response.data;
    console.log(`✅ Success! Received ${Array.isArray(appointments) ? appointments.length : 0} appointments\n`);

    if (!Array.isArray(appointments) || appointments.length === 0) {
      console.log('⚠️  No appointments found in database');
      console.log('This could mean:');
      console.log('  - No appointments have been created yet');
      console.log('  - Appointments are not being saved to the backend');
      console.log('\n💡 Try creating an appointment in the web app and run this test again.\n');
    } else {
      console.log('📋 Recent appointments:\n');
      appointments.slice(0, 5).forEach((appt, index) => {
        console.log(`${index + 1}. Appointment ID: ${appt.id}`);
        console.log(`   Patient ID: ${appt.patientId || appt.patient_id || 'N/A'}`);
        console.log(`   Scheduled: ${appt.scheduledAt || appt.scheduled_at || 'N/A'}`);
        console.log(`   Type: ${appt.type || 'N/A'}`);
        console.log(`   Status: ${appt.status || 'N/A'}`);
        console.log(`   Staff: ${appt.assignedStaff || appt.assigned_staff || 'N/A'}`);
        console.log('');
      });
      
      console.log(`✅ Appointments ARE being saved to the database!`);
      console.log(`📊 Total appointments: ${appointments.length}\n`);
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
    console.log('\n🔍 Troubleshooting:');
    console.log('1. Make sure the backend server is running');
    console.log('   Run: npm run dev  (in the Clinic-Companion directory)');
    console.log('2. Check if the server is accessible at http://localhost:5000');
    console.log('3. Verify Docker containers are running: docker ps');
    console.log('4. Check server logs for errors\n');
  }
}

testAppointments();
