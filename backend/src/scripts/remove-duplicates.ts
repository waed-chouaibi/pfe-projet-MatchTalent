// src/scripts/remove-duplicates.ts
import { DataSource } from 'typeorm';
import { Utilisateur } from '../utilisateur/entities/utilisateur.entity';

async function removeDuplicates() {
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
  
  // Find duplicate emails
  const users = await userRepo.find();
  const emailMap = new Map<string, Utilisateur[]>();
  
  // Group by email
  for (const user of users) {
    if (!emailMap.has(user.email)) {
      emailMap.set(user.email, []);
    }
    emailMap.get(user.email)!.push(user);
  }
  
  // Find and remove duplicates
  let deletedCount = 0;
  
  for (const [email, userList] of emailMap) {
    if (userList.length > 1) {
      console.log(`⚠️ Found ${userList.length} duplicates for email: ${email}`);
      
      // Sort by id, keep the first one, delete the rest
      userList.sort((a, b) => a.id - b.id);
      const toKeep = userList[0];
      const toDelete = userList.slice(1);
      
      for (const user of toDelete) {
        await userRepo.remove(user);
        deletedCount++;
        console.log(`🗑️ Deleted user ID ${user.id} (${user.email})`);
      }
    }
  }
  
  console.log(`✅ Done! Deleted ${deletedCount} duplicate records.`);
  await dataSource.destroy();
}

removeDuplicates().catch(console.error);