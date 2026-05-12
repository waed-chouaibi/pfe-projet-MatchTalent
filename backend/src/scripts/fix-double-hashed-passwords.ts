// scripts/fix-double-hashed-passwords.ts (in root/scripts folder, not src/scripts)
import { DataSource } from 'typeorm';
import { Utilisateur } from '@/utilisateur/entities/utilisateur.entity';

async function fixDoubleHashedPasswords() {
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

  try {
    await dataSource.initialize();
    console.log('✅ Connected to database');

    const userRepo = dataSource.getRepository(Utilisateur);
    const users = await userRepo.find();
    
    console.log(`Found ${users.length} users`);
    console.log('\n📝 Please ask users to reset their passwords via "Forgot Password"');
    console.log('This will fix the double-hashing issue for existing users.\n');
    
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await dataSource.destroy();
  }
}

fixDoubleHashedPasswords();