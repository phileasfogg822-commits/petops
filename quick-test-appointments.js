// Quick test for appointments API after database routing fix
const http = require('http');

const options = {
  hostname: '72.61.115.120',
  port: 5000,
  path: '/api/appointments/DPH',
  method: 'GET',
  headers: {
    'Content-Type': 'application/json'
  }
};

console.log('Testing: GET /api/appointments/DPH on production server...\n');

const req = http.request(options, (res) => {
  let data = '';
  
  res.on('data', (chunk) => {
    data += chunk;
  });
  
  res.on('end', () => {
    console.log(`Status: ${res.statusCode}`);
    console.log(`Response:`, JSON.parse(data));
    console.log(`\nAppointments count: ${JSON.parse(data).length}`);
  });
});

req.on('error', (error) => {
  console.error('Error:', error);
});

req.end();
