// backend/src/scripts/seed-statistics.ts
import { NestFactory } from '@nestjs/core';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { AppModule } from '@/app.module';

async function bootstrap() {
  console.log('========================================');
  console.log('🌱 SEEDING DATABASE WITH TEST DATA');
  console.log('========================================');
  
  const app = await NestFactory.createApplicationContext(AppModule);
  const dataSource = app.get(DataSource);
  
  try {
    // Get repositories
    const userRepository = dataSource.getRepository('Utilisateur');
    const companyRepository = dataSource.getRepository('Entreprise');
    const jobRepository = dataSource.getRepository('Offreemploi');
    const applicationRepository = dataSource.getRepository('Condidature');
    
    // Check existing data
    const existingUsers = await userRepository.count();
    if (existingUsers > 10) {
      console.log(`✅ Database already has ${existingUsers} users. Skipping seed.`);
      await app.close();
      return;
    }
    
    console.log('📊 Creating test users...');
    
    // Create users with dates spread over past 12 months
    const users: any[] = [];
    const roles = ['candidat', 'entreprise', 'candidat', 'candidat', 'entreprise'];
    const cities = ['Casablanca', 'Rabat', 'Tanger', 'Marrakech', 'Fes', 'Agadir', 'Tetouan'];
    const firstNames = ['Mohamed', 'Fatima', 'Ahmed', 'Khadija', 'Youssef', 'Amina', 'Hassan', 'Nadia', 'Karim', 'Sanae'];
    const lastNames = ['Alaoui', 'Benali', 'Chraibi', 'Fassi', 'Ghaouti', 'Hassani', 'Idrissi', 'Joundy', 'Kabbaj', 'Lahlou'];
    
    const passwordHash = await bcrypt.hash('password123', 10);
    
    for (let i = 0; i < 50; i++) {
      const date = new Date();
      const monthsAgo = Math.floor(Math.random() * 12);
      date.setMonth(date.getMonth() - monthsAgo);
      date.setDate(Math.floor(Math.random() * 28) + 1);
      
      const user = {
        nom: lastNames[i % lastNames.length],
        prenom: firstNames[i % firstNames.length],
        email: `user${i + 1}@example.com`,
        password: passwordHash,
        telephone: `06${Math.floor(Math.random() * 10000000)}`,
        role: roles[i % roles.length],
        dateInscription: date,
        ville: cities[i % cities.length],
        niveauEtudes: ['Bac', 'Licence', 'Master', 'Doctorat'][i % 4],
        anneeExperience: Math.floor(Math.random() * 15),
      };
      users.push(user);
    }
    
    await userRepository.save(users);
    console.log(`✅ Created ${users.length} users`);
    
    // Create companies
    console.log('🏢 Creating test companies...');
    const companies: any[] = [];
    const companyNames = [
      'TechCorp Solutions', 'DataVision', 'CloudMasters', 'AI Innovators',
      'Digital Bridge', 'SmartSoft', 'InnovateLab', 'FutureTech',
      'CodeCrafters', 'DevOps Pro', 'CyberShield', 'NeuralNet'
    ];
    const industries = ['Technology', 'Finance', 'Healthcare', 'Education', 'E-commerce', 'Manufacturing'];
    
    for (let i = 0; i < 12; i++) {
      const company = {
        nomEntreprise: companyNames[i % companyNames.length],
        email: `company${i + 1}@example.com`,
        password: passwordHash,
        telephone: `05${Math.floor(Math.random() * 10000000)}`,
        secteurActivite: industries[i % industries.length],
        ville: cities[i % cities.length],
        description: `Leading company in ${industries[i % industries.length]} sector`,
        taille: ['1-10', '11-50', '51-200', '201-500', '500+'][i % 5],
        createdAt: new Date(),
      };
      companies.push(company);
    }
    
    await companyRepository.save(companies);
    console.log(`✅ Created ${companies.length} companies`);
    
    // Create jobs
    console.log('💼 Creating test job offers...');
    const jobs: any[] = [];
    const jobTitles = [
      'Frontend Developer', 'Backend Developer', 'Full Stack Developer',
      'DevOps Engineer', 'Data Scientist', 'Product Manager',
      'UI/UX Designer', 'QA Engineer', 'Mobile Developer',
      'Cloud Architect', 'Security Analyst', 'Project Manager'
    ];
    const contractTypes = ['CDI', 'CDD', 'Freelance', 'Internship'];
    
    for (let i = 0; i < 40; i++) {
      const date = new Date();
      const monthsAgo = Math.floor(Math.random() * 6);
      date.setMonth(date.getMonth() - monthsAgo);
      
      const job = {
        titre: jobTitles[i % jobTitles.length],
        description: `We are looking for an experienced ${jobTitles[i % jobTitles.length]} to join our team.`,
        typeContrat: contractTypes[i % contractTypes.length],
        ville: cities[i % cities.length],
        salaireMin: 20000 + (i * 1000),
        salaireMax: 30000 + (i * 1000),
        vues: Math.floor(Math.random() * 500),
        tauxMatch: Math.floor(Math.random() * 100),
        created_at: date,
        entreprise: companies[i % companies.length],
      };
      jobs.push(job);
    }
    
    await jobRepository.save(jobs);
    console.log(`✅ Created ${jobs.length} job offers`);
    
    // Create applications
    console.log('📝 Creating test applications...');
    const applications: any[] = [];
    const statuses = ['pending', 'accepted', 'rejected', 'pending', 'accepted', 'pending', 'rejected'];
    
    for (let i = 0; i < 100; i++) {
      const date = new Date();
      const daysAgo = Math.floor(Math.random() * 90);
      date.setDate(date.getDate() - daysAgo);
      
      const application = {
        dateCandidature: date,
        statut: statuses[i % statuses.length],
        scoreCompatibilite: Math.floor(Math.random() * 100),
        candidat: users[i % users.length],
        offreemploi: jobs[i % jobs.length],
      };
      applications.push(application);
    }
    
    await applicationRepository.save(applications);
    console.log(`✅ Created ${applications.length} applications`);
    
    console.log('========================================');
    console.log('🎉 SEEDING COMPLETED SUCCESSFULLY!');
    console.log('========================================');
    console.log(`📊 Summary:`);
    console.log(`   - Users: ${users.length}`);
    console.log(`   - Companies: ${companies.length}`);
    console.log(`   - Jobs: ${jobs.length}`);
    console.log(`   - Applications: ${applications.length}`);
    console.log('========================================');
    
  } catch (error: any) {
    console.error('❌ Error seeding database:', error.message);
    console.error(error.stack);
  }
  
  await app.close();
}

bootstrap();