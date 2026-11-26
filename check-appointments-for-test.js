// Check appointments for pet "test" in clinic DPH
const http = require('http');

const HOST = '72.61.115.120';
const PORT = 5000;
const CLINIC_ID = 'DPH';
const PET_ID = '50bea87b-33e9-4a3f-a8cd-dc0d697f13c5';

const req = http.request(
  {
    hostname: HOST,
    port: PORT,
    path: `/api/appointments/${CLINIC_ID}`,
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
  },
  (res) => {
    let data = '';
    res.on('data', (chunk) => (data += chunk));
    res.on('end', () => {
      try {
        const list = JSON.parse(data) || [];
        const filtered = list.filter((a) => a.patientId === PET_ID || a.petId === PET_ID);
        console.log('Status:', res.statusCode);
        console.log('Total:', list.length);
        console.log('For pet:', filtered.length);
        console.log(JSON.stringify(filtered, null, 2));
      } catch (err) {
        console.log('Status:', res.statusCode);
        console.log(data);
      }
    });
  }
);

req.on('error', (err) => console.error(err));
req.end();
