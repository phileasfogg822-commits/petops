(async ()=>{
  try {
    const base = 'https://clinic-companion.pawsitivepetclinic.com/api';
    const loginRes = await fetch(`${base}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'petville', password: 'petville456' }),
    });
    const loginJson = await loginRes.json();
    console.log('---LOGIN---');
    console.log(JSON.stringify(loginJson, null, 2));
    if (!loginRes.ok) process.exit(0);
    const token = loginJson.token;
    const clinicId = loginJson.doctor.id; // Use doctor ID as clinic ID

    const petsRes = await fetch(`${base}/pets/${clinicId}`, { headers: { Authorization: `Bearer ${token}` } });
    const pets = await petsRes.json();
    console.log('---PETS---');
    console.log(JSON.stringify(pets, null, 2));

    const invRes = await fetch(`${base}/inventory/${clinicId}`, { headers: { Authorization: `Bearer ${token}` } });
    const inv = await invRes.json();
    console.log('---INVENTORY---');
    console.log(JSON.stringify(inv, null, 2));
  } catch (e) {
    console.error('ERROR', e);
  }
})();
