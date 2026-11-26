// ========================================
// Generate Password Hash for Super Admin
// ========================================
// Purpose: Generate bcrypt hash for admin password
// Usage: node generate-admin-password.js
// ========================================

const bcrypt = require('bcrypt');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

console.log('========================================');
console.log('Super Admin Password Hash Generator');
console.log('========================================\n');

rl.question('Enter password for super admin (or press Enter for default): ', (password) => {
  // Use provided password or default
  const finalPassword = password.trim() || 'YourSecurePassword123!';
  
  if (!password.trim()) {
    console.log('\n⚠️  Using default password: YourSecurePassword123!');
    console.log('⚠️  CHANGE THIS IN PRODUCTION!\n');
  }

  // Generate hash with 10 rounds (standard for bcrypt)
  bcrypt.hash(finalPassword, 10, (err, hash) => {
    if (err) {
      console.error('❌ Error generating hash:', err);
      rl.close();
      return;
    }

    console.log('========================================');
    console.log('✅ Password Hash Generated Successfully!');
    console.log('========================================\n');
    
    console.log('Password:', finalPassword);
    console.log('Hash:', hash);
    console.log('\n========================================');
    console.log('Next Steps:');
    console.log('========================================');
    console.log('1. Copy the hash above');
    console.log('2. Edit sql/create-superadmin.sql');
    console.log('3. Replace this line:');
    console.log("   '$2b$10$...',  -- REPLACE THIS HASH!");
    console.log('   with:');
    console.log(`   '${hash}',`);
    console.log('4. Run the SQL script on your VPS');
    console.log('========================================\n');

    // Also output as SQL UPDATE statement for convenience
    console.log('Or run this SQL directly on VPS:');
    console.log('========================================');
    console.log(`UPDATE clinics SET password = '${hash}' WHERE id = 'super-admin';`);
    console.log('========================================\n');

    rl.close();
  });
});

rl.on('close', () => {
  process.exit(0);
});
