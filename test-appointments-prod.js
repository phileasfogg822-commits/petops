// Test script to verify appointments via production API
// Run with: node test-appointments-prod.js

const http = require('http');

const API_URL = 'http://72.61.115.120';
const CLINIC_ID = 'DPH'; // Using DPH clinic from your error log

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
    console.log('🧪 Testing Appointments on Production Server\n');
    console.log('Server: http://72.61.115.120');
    console.log('Clinic: DPH');
    console.log('================================\n');

    // Test: Fetch appointments
    console.log('📡 Fetching appointments from API...');
    const response = await makeRequest('GET', `/api/appointments/${CLINIC_ID}`);
    
    console.log(`Response Status: ${response.status}\n`);

    if (response.status !== 200) {
      console.log(`❌ Error: API returned status ${response.status}`);
      console.log('Response:', JSON.stringify(response.data, null, 2));
      return;
    }

    const appointments = response.data;
    console.log(`✅ API call successful!\n`);

    if (!Array.isArray(appointments) || appointments.length === 0) {
      console.log('⚠️  No appointments found in database for clinic DPH');
      console.log('\nThis could mean:');
      console.log('  - No appointments have been created yet for this clinic');
      console.log('  - Appointments are stored in a different clinic ID');
      console.log('  - Appointments are not persisting to the backend');
      console.log('\n💡 Try:');
      console.log('  1. Create an appointment in the web app');
      console.log('  2. Check the browser console for the appointment ID');
      console.log('  3. Run this test again\n');
    } else {
      console.log('🎉 SUCCESS! Appointments ARE being saved to the database!\n');
      console.log(`📊 Total appointments found: ${appointments.length}\n`);
      console.log('📋 Most recent appointments:\n');
      
      appointments.slice(0, 5).forEach((appt, index) => {
        const scheduledAt = appt.scheduledAt || appt.scheduled_at;
        const date = scheduledAt ? new Date(scheduledAt).toLocaleString() : 'N/A';
        
        console.log(`${index + 1}. Appointment ID: ${appt.id}`);
        console.log(`   Clinic: ${appt.clinicId || appt.clinic_id}`);
        console.log(`   Patient: ${appt.patientId || appt.patient_id || 'N/A'}`);
        console.log(`   Scheduled: ${date}`);
        console.log(`   Type: ${appt.type || 'N/A'}`);
        console.log(`   Status: ${appt.status || 'N/A'}`);
        console.log(`   Staff: ${appt.assignedStaff || appt.assigned_staff || 'N/A'}`);
        console.log(`   Notes: ${appt.notes || 'N/A'}`);
        console.log('');
      });
      
      console.log('✅ Backend persistence is working correctly!\n');
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
    console.log('\n🔍 Troubleshooting:');
    console.log('1. Check if the server is accessible at http://72.61.115.120');
    console.log('2. Verify the backend service is running');
    console.log('3. Check firewall/network settings');
    console.log('4. Ensure Docker containers are running on the VPS\n');
  }
}

testAppointments();
