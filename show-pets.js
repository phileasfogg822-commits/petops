// Show all pets in clinic DPH
const http = require('http');

const options = {
  hostname: '72.61.115.120',
  port: 5000,
  path: '/api/pets/DPH',
  method: 'GET',
  headers: { 'Content-Type': 'application/json' }
};

const req = http.request(options, (res) => {
  let data = '';
  res.on('data', (chunk) => { data += chunk; });
  res.on('end', () => {
    const pets = JSON.parse(data);
    console.log('\n=== ALL PETS IN CLINIC DPH ===\n');
    console.log(`Total: ${pets.length}\n`);
    pets.forEach((pet, idx) => {
      console.log(`[${idx + 1}] ID: ${pet.id}`);
      console.log(`    Name: ${pet.name}`);
      console.log(`    Species: ${pet.species}`);
      console.log(`    Owner: ${pet.owner}`);
      console.log(`    Age: ${pet.age || 'N/A'}`);
      console.log('');
    });
  });
});

req.on('error', (error) => console.error('Error:', error));
req.end();
