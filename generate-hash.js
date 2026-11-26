const bcrypt = require('bcrypt');

async function generateHash() {
  const password = 'YourSecurePassword123!';
  const hash = await bcrypt.hash(password, 10);
  console.log('Bcrypt hash for superadmin password:');
  console.log(hash);
}

generateHash();
