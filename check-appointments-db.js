// Query appointments and pets from database via API
const http = require('http');

const CLINIC_ID = 'DPH';
const API_HOST = '72.61.115.120';
const API_PORT = 5000;

async function makeRequest(path) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: API_HOST,
      port: API_PORT,
      path: path,
      method: 'GET',
      headers: { 'Content-Type': 'application/json' }
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(data) });
        } catch (e) {
          resolve({ status: res.statusCode, data: data });
        }
      });
    });

    req.on('error', reject);
    req.end();
  });
}

async function main() {
  console.log('='.repeat(80));
  console.log('QUERYING DATABASE FOR CLINIC DPH');
  console.log('='.repeat(80));

  // Get all appointments
  console.log('\n[1] Fetching all appointments for clinic DPH...');
  const appointmentsRes = await makeRequest(`/api/appointments/${CLINIC_ID}`);
  console.log(`Status: ${appointmentsRes.status}`);
  console.log(`Total appointments found: ${Array.isArray(appointmentsRes.data) ? appointmentsRes.data.length : 0}`);
  
  if (appointmentsRes.data.length > 0) {
    console.log('\nAll appointments:');
    appointmentsRes.data.forEach((apt, idx) => {
      console.log(`\n  [${idx + 1}] Appointment ID: ${apt.id}`);
      console.log(`      Patient ID: ${apt.patientId || 'N/A'}`);
      console.log(`      Clinic ID: ${apt.clinicId || 'N/A'}`);
      console.log(`      Type: ${apt.type || 'N/A'}`);
      console.log(`      Status: ${apt.status || 'N/A'}`);
      console.log(`      Scheduled: ${apt.scheduledAt || 'N/A'}`);
      console.log(`      Staff: ${apt.assignedStaff || 'N/A'}`);
      console.log(`      Notes: ${apt.notes || 'N/A'}`);
    });
  }

  // Get all pets
  console.log('\n\n[2] Fetching all pets for clinic DPH...');
  const petsRes = await makeRequest(`/api/pets/${CLINIC_ID}`);
  console.log(`Status: ${petsRes.status}`);
  console.log(`Total pets found: ${Array.isArray(petsRes.data) ? petsRes.data.length : 0}`);
  
  const pets = Array.isArray(petsRes.data) ? petsRes.data : [];
  const testPets = pets.filter(p => p.name && p.name.toLowerCase().includes('test'));
  
  console.log(`\nPets with "test" in name: ${testPets.length}`);
  testPets.forEach((pet, idx) => {
    console.log(`\n  [${idx + 1}] Pet ID: ${pet.id}`);
    console.log(`      Name: ${pet.name}`);
    console.log(`      Species: ${pet.species || 'N/A'}`);
    console.log(`      Owner: ${pet.owner || 'N/A'}`);
  });

  // Match appointments to "test" pets
  console.log('\n\n[3] Appointments for pets named "test":');
  console.log('='.repeat(80));
  
  const testPetIds = testPets.map(p => p.id);
  const appointments = Array.isArray(appointmentsRes.data) ? appointmentsRes.data : [];
  const testAppointments = appointments.filter(apt => testPetIds.includes(apt.patientId));
  
  if (testAppointments.length > 0) {
    testAppointments.forEach((apt, idx) => {
      const pet = testPets.find(p => p.id === apt.patientId);
      console.log(`\n  [${idx + 1}] Appointment for: ${pet?.name || 'Unknown'}`);
      console.log(`      Appointment ID: ${apt.id}`);
      console.log(`      Pet ID: ${apt.patientId}`);
      console.log(`      Type: ${apt.type || 'N/A'}`);
      console.log(`      Status: ${apt.status || 'N/A'}`);
      console.log(`      Scheduled: ${apt.scheduledAt || 'N/A'}`);
      console.log(`      Staff: ${apt.assignedStaff || 'N/A'}`);
      console.log(`      Notes: ${apt.notes || 'N/A'}`);
    });
  } else {
    console.log('\n  ❌ No appointments found for pets named "test"');
  }

  console.log('\n' + '='.repeat(80));
}

main().catch(console.error);
