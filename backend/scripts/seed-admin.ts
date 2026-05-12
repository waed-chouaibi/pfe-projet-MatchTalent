import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/app.module';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Administrateur } from '../src/administrateur/entities/administrateur.entity';
import * as bcrypt from 'bcryptjs';

async function bootstrap() {
  console.log('========================================');
  console.log('🔄 RESETTING ADMIN USER');
  console.log('========================================');
  
  const app = await NestFactory.createApplicationContext(AppModule);
  const adminRepository = app.get(getRepositoryToken(Administrateur));
  
  try {
    const email = 'admin@example.com';
    const plainPassword = 'admin123';
    
    // Generate a NEW hash
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(plainPassword, saltRounds);
    
    console.log('🔑 Generated new hash for password:', plainPassword);
    console.log('📋 Hash preview:', hashedPassword.substring(0, 30) + '...');
    
    // Find existing admin
    const existingAdmin = await adminRepository
      .createQueryBuilder('admin')
      .where('LOWER(admin.email) = LOWER(:email)', { email })
      .getOne();
    
    if (existingAdmin) {
      console.log('📋 Found existing admin ID:', existingAdmin.id);
      
      // Update with new hashed password
      existingAdmin.password = hashedPassword;
      await adminRepository.save(existingAdmin);
      
      console.log('✅ Admin password updated successfully!');
      console.log(`   Email: ${email}`);
      console.log(`   New Password: ${plainPassword}`);
      
      // Verify the hash works
      const verifyMatch = await bcrypt.compare(plainPassword, existingAdmin.password);
      console.log(`✅ Password verification test: ${verifyMatch ? 'PASSED' : 'FAILED'}`);
    } else {
      console.log('❌ Admin not found! Creating new one...');
      
      const newAdmin = adminRepository.create({
        email: email,
        password: hashedPassword,
        nom: 'Super',
        prenom: 'Admin',
        telephone: '+21612345678',
        dateInscription: new Date(),
        role: 'administrateur',
      });
      
      await adminRepository.save(newAdmin);
      console.log('✅ Admin created successfully!');
      console.log(`   Email: ${email}`);
      console.log(`   Password: ${plainPassword}`);
    }
    
  } catch (error: any) {
    console.error('❌ Error:', error.message);
    console.error(error.stack);
  }
  
  await app.close();
  console.log('========================================\n');
}

bootstrap();