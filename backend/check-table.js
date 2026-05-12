// check-table.js
const { Client } = require('pg');

const client = new Client({
  host: 'localhost',
  port: 5432,
  user: 'postgres',
  password: 'waed',
  database: 'pfe',
});

async function checkTable() {
  try {
    await client.connect();
    console.log('✅ Connected to database\n');
    
    // Get all columns
    const columnsResult = await client.query(`
      SELECT column_name, data_type, is_nullable 
      FROM information_schema.columns 
      WHERE table_name = 'utilisateur'
      ORDER BY ordinal_position
    `);
    
    console.log('📋 TABLE STRUCTURE:');
    console.log('='.repeat(60));
    columnsResult.rows.forEach(col => {
      console.log(`   ${col.column_name}: ${col.data_type} (${col.is_nullable === 'YES' ? 'nullable' : 'NOT NULL'})`);
    });
    
    // Check existing users
    const usersResult = await client.query('SELECT id, email, role FROM utilisateur LIMIT 5');
    console.log('\n👥 EXISTING USERS:');
    console.log('='.repeat(60));
    usersResult.rows.forEach(user => {
      console.log(`   ID: ${user.id}, Email: ${user.email}, Role: ${user.role}`);
    });
    
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await client.end();
  }
}

checkTable();