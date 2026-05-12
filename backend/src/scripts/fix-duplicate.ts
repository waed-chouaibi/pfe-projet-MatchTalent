// src/scripts/fix-duplicate.ts
import { DataSource } from 'typeorm';

async function fixDuplicateEmail() {
  console.log('🔧 Fixing duplicate email...');
  
  const dataSource = new DataSource({
    type: 'postgres',
    host: 'localhost',
    port: 5432,
    username: 'postgres',
    password: 'waed',
    database: 'pfe',
  });

  await dataSource.initialize();
  console.log('✅ Connected to database');
  
  // Find duplicates
  const duplicateEmail = 'chouaibiwaed27@gmail.com';
  const users = await dataSource.query(
    `SELECT id, email, nom, prenom FROM utilisateur WHERE email = $1`,
    [duplicateEmail]
  );
  
  console.log(`📊 Found ${users.length} users with email: ${duplicateEmail}`);
  
  if (users.length <= 1) {
    console.log('✅ No duplicates found!');
    await dataSource.destroy();
    return;
  }
  
  // Show duplicates
  users.forEach((user: any) => {
    console.log(`   ID: ${user.id} - ${user.nom} ${user.prenom}`);
  });
  
  // Keep the most recent (highest ID), delete others
  users.sort((a: any, b: any) => b.id - a.id);
  const toKeep = users[0];
  const toDelete = users.slice(1);
  
  console.log(`\n✅ Keeping user ID: ${toKeep.id}`);
  
  for (const user of toDelete) {
    await dataSource.query(`DELETE FROM utilisateur WHERE id = $1`, [user.id]);
    console.log(`🗑️ Deleted user ID: ${user.id}`);
  }
  
  console.log('\n✅ Duplicate fixed! Restart your server now.');
  await dataSource.destroy();
}

fixDuplicateEmail().catch(console.error);