// src/scripts/fix-settings.ts
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { SettingsService } from '../settings/settings.service';
import { UtilisateurService } from '../utilisateur/utilisateur.service';

async function fixMissingSettings() {
  console.log('🔧 Starting settings fix script...');
  
  const app = await NestFactory.createApplicationContext(AppModule);
  const settingsService = app.get(SettingsService);
  const utilisateurService = app.get(UtilisateurService);
  
  try {
    // Get all users
    const users = await utilisateurService.findAll();
    console.log(`📊 Found ${users.length} users`);
    
    let createdCount = 0;
    let existingCount = 0;
    let errorCount = 0;
    
    for (const user of users) {
      try {
        // Try to get settings for this user
        const settings = await settingsService.getSettingsByUserId(user.id);
        existingCount++;
        console.log(`✅ Settings already exist for user ${user.id} (${user.email})`);
      } catch (error) {
        // Settings don't exist, create them
        const role = user.role === 'candidat' || user.role === 'candidate' ? 'candidate' : 'company';
        await settingsService.createSettings(user.id, role);
        createdCount++;
        console.log(`🆕 Created settings for user ${user.id} (${user.email}) with role ${role}`);
      }
    }
    
    console.log('\n📊 Summary:');
    console.log(`   Existing settings: ${existingCount}`);
    console.log(`   Created settings: ${createdCount}`);
    console.log(`   Errors: ${errorCount}`);
    console.log('✅ Settings fix completed!');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await app.close();
  }
}

fixMissingSettings();