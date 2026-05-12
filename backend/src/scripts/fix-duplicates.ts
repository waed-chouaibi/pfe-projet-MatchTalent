// src/scripts/fix-duplicates.ts
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { UtilisateurService } from '../utilisateur/utilisateur.service';
import { Utilisateur } from '../utilisateur/entities/utilisateur.entity';

async function fixDuplicates() {
  console.log('🔧 Starting duplicate fix script...');
  
  // Create application context
  const app = await NestFactory.createApplicationContext(AppModule);
  const utilisateurService = app.get(UtilisateurService);
  
  try {
    // Get all users
    const users: Utilisateur[] = await utilisateurService.findAll();
    console.log(`📊 Found ${users.length} total users`);
    
    // Find duplicates
    const emailMap = new Map<string, Utilisateur>();
    const duplicates: Utilisateur[] = [];
    
    for (const user of users) {
      if (emailMap.has(user.email)) {
        duplicates.push(user);
        console.log(`⚠️ Duplicate found: ${user.email} (ID: ${user.id})`);
      } else {
        emailMap.set(user.email, user);
      }
    }
    
    if (duplicates.length === 0) {
      console.log('✅ No duplicates found!');
    } else {
      // Delete duplicates
      for (const user of duplicates) {
        await utilisateurService.remove(user.id);
        console.log(`🗑️ Deleted duplicate: ${user.email} (ID: ${user.id})`);
      }
      console.log(`✅ Fixed ${duplicates.length} duplicate(s)!`);
    }
    
  } catch (error: any) {
    console.error('❌ Error:', error.message);
  } finally {
    await app.close();
  }
}

fixDuplicates();