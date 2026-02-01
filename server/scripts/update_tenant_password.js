const pg = require('pg');
const bcrypt = require('bcrypt');

async function main() {
  const [,, tenant, username, plain] = process.argv;
  if (!tenant || !username || !plain) {
    console.error('Usage: node update_tenant_password.js <tenantDb> <username> <password>');
    process.exit(1);
  }

  const mainUrl = process.env.DATABASE_URL || 'postgresql://clinic_user:clinic_pass@postgres:5432/clinic_db';
  const tenantConn = mainUrl.includes('/')
    ? mainUrl.replace(/\/[^\/]+$/, `/${tenant}`)
    : `postgresql://clinic_user:clinic_pass@postgres:5432/${tenant}`;

  const client = new pg.Client({ connectionString: tenantConn });
  await client.connect();
  try {
    const hash = await bcrypt.hash(plain, 10);
    await client.query('UPDATE clinics SET password=$1 WHERE username=$2', [hash, username]);
    const r = await client.query('SELECT username, length(password) as len, substring(password,1,60) as snippet FROM clinics WHERE username=$1', [username]);
    console.log(r.rows);
  } finally {
    await client.end();
  }
}

main().catch(err => { console.error(err); process.exit(1); });
