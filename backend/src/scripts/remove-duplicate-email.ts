// src/scripts/remove-duplicate-email.ts
import { DataSource } from 'typeorm';
import { Utilisateur } from '../utilisateur/entities/utilisateur.entity';

async function removeDuplicateEmail() {
  console.log('🔧 Connecting to database...');
  
  const dataSource = new DataSource({
    type: 'postgres',
    host: 'localhost',
    port: 5432,
    username: 'postgres',
    password: 'waed',
    database: 'pfe',
    entities: [Utilisateur],
    synchronize: false,
  });

  await dataSource.initialize();
  console.log('✅ Connected to database');

  const userRepo = dataSource.getRepository(Utilisateur);
  
  // Find all users with the duplicate email
  const duplicateUsers = await userRepo.find({
    where: { email: 'chouaibiwaed27@gmail.com' }
  });
  
  console.log(`📊 Found ${duplicateUsers.length} users with email: chouaibiwaed27@gmail.com`);
  
  if (duplicateUsers.length <= 1) {
    console.log('✅ No duplicates found!');
    await dataSource.destroy();
    return;
  }
  
  // Show all duplicates
  duplicateUsers.forEach(user => {
    console.log(`   - ID: ${user.id}, Name: ${user.nom} ${user.prenom}, Created: ${user.dateInscription}`);
  });
  
  // Keep the user with highest ID (most recent), delete others
  const sortedUsers = duplicateUsers.sort((a, b) => b.id - a.id);
  const toKeep = sortedUsers[0];
  const toDelete = sortedUsers.slice(1);
  
  console.log(`\n✅ Keeping user ID: ${toKeep.id}`);
  console.log(`🗑️ Deleting ${toDelete.length} duplicate(s)...`);
  
  for (const user of toDelete) {
    await userRepo.remove(user);
    console.log(`   Deleted user ID: ${user.id} (${user.email})`);
  }
  
  console.log('\n✅ Duplicate removed successfully!');
  await dataSource.destroy();
}

removeDuplicateEmail().catch(console.error);