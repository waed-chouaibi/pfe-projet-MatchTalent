// create-admin.js
const { Client } = require('pg');
const bcrypt = require('bcrypt');

const client = new Client({
  host: 'localhost',
  port: 5432,
  user: 'postgres',
  password: 'waed',
  database: 'pfe',
});

async function createAdmin() {
  try {
    await client.connect();
    console.log('✅ Connected to database');
    
    const email = 'admin@example.com';
    const password = 'admin123';
    const hashedPassword = await bcrypt.hash(password, 10);
    
    // Get current date for dateInscription
    const currentDate = new Date();
    
    // Check if user exists
    const checkResult = await client.query(
      'SELECT * FROM utilisateur WHERE email = $1',
      [email]
    );
    
    if (checkResult.rows.length > 0) {
      console.log('📧 User exists, updating password...');
      await client.query(
        'UPDATE utilisateur SET password = $1 WHERE email = $2',
        [hashedPassword, email]
      );
      console.log('✅ Password updated');
    } else {
      console.log('📧 Creating new admin user...');
      
      // Insert with all required fields
      await client.query(
        `INSERT INTO utilisateur (
          email, 
          password, 
          role, 
          nom, 
          prenom, 
          telephone, 
          "dateInscription"
        ) VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [
          email, 
          hashedPassword, 
          'administrateur', 
          'Admin', 
          'User', 
          '123456789',
          currentDate
        ]
      );
      console.log('✅ Admin created successfully');
    }
    
    // Verify
    const verifyResult = await client.query(
      'SELECT id, email, role, "dateInscription" FROM utilisateur WHERE email = $1',
      [email]
    );
    
    if (verifyResult.rows.length > 0) {
      console.log('\n✅ Verification successful:');
      console.log(`   ID: ${verifyResult.rows[0].id}`);
      console.log(`   Email: ${verifyResult.rows[0].email}`);
      console.log(`   Role: ${verifyResult.rows[0].role}`);
      console.log(`   Date: ${verifyResult.rows[0].dateInscription}`);
    }
    
    console.log('\n🔐 LOGIN CREDENTIALS:');
    console.log(`   Email: ${email}`);
    console.log(`   Password: ${password}`);
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error('Details:', error);
  } finally {
    await client.end();
  }
}

createAdmin();