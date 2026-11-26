// Show vaccination, prescription, and appointment history for pet "test" in clinic DPH
const http = require('http');

const HOST = '72.61.115.120';
const PORT = 5000;
const CLINIC_ID = 'DPH';
const PET_NAME = 'test';

function get(path) {
  return new Promise((resolve, reject) => {
    const req = http.request(
      { hostname: HOST, port: PORT, path, method: 'GET', headers: { 'Content-Type': 'application/json' } },
      (res) => {
        let data = '';
        res.on('data', (chunk) => (data += chunk));
        res.on('end', () => {
          try {
            resolve({ status: res.statusCode, data: JSON.parse(data) });
          } catch (err) {
            resolve({ status: res.statusCode, data });
          }
        });
      }
    );
    req.on('error', reject);
    req.end();
  });
}

function pick(obj, keys) {
  return Object.fromEntries(keys.filter((k) => k in obj).map((k) => [k, obj[k]]));
}

async function main() {
  const petsRes = await get(`/api/pets/${CLINIC_ID}`);
  const pets = Array.isArray(petsRes.data) ? petsRes.data : [];
  const pet = pets.find((p) => (p.petName || p.name || '').toLowerCase() === PET_NAME.toLowerCase());

  console.log('Pet lookup status:', petsRes.status);
  if (!pet) {
    console.log(`Pet "${PET_NAME}" not found in clinic ${CLINIC_ID}.`);
    return;
  }

  console.log('\nPet details:');
  console.log(
    JSON.stringify(
      pick(pet, [
        'id',
        'clinicId',
        'petName',
        'name',
        'species',
        'breed',
        'age',
        'gender',
        'weight',
        'ownerName',
        'owner',
        'ownerPhone',
        'ownerEmail',
        'createdAt',
        'updatedAt',
      ]),
      null,
      2
    )
  );

  const petId = pet.id;
  const endpoints = [
    { label: 'Appointments', path: `/api/appointments/${CLINIC_ID}` },
    { label: 'Vaccinations', path: `/api/vaccinations/${CLINIC_ID}` },
    { label: 'Dewormings', path: `/api/dewormings/${CLINIC_ID}` },
    { label: 'Prescriptions', path: `/api/prescriptions/${CLINIC_ID}` },
  ];

  for (const ep of endpoints) {
    const res = await get(ep.path);
    const list = Array.isArray(res.data) ? res.data : [];
    const filtered = list.filter((x) => x.patientId === petId || x.petId === petId);

    console.log(`\n${ep.label} status: ${res.status}`);
    console.log(`${ep.label} total: ${list.length} | for pet: ${filtered.length}`);

    if (filtered.length) {
      const slim = filtered.map((x) => {
        const base = {
          id: x.id,
          clinicId: x.clinicId,
          patientId: x.patientId || x.petId,
          status: x.status,
          type: x.type,
          notes: x.notes,
        };
        if (x.scheduledAt) base.scheduledAt = x.scheduledAt;
        if (x.adminDate) base.adminDate = x.adminDate;
        if (x.dewormDate) base.dewormDate = x.dewormDate;
        if (x.date) base.date = x.date;
        if (x.time) base.time = x.time;
        if (x.vaccineName) base.vaccineName = x.vaccineName;
        if (x.vaccine) base.vaccine = x.vaccine;
        if (x.medication) base.medication = x.medication;
        return base;
      });
      console.log(JSON.stringify(slim, null, 2));
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
