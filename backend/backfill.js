// C:\Users\wwaed\Desktop\gate\backend\backfill.js

const { DataSource } = require('typeorm');

// ⚠️ عدّل paths حسب projet متاعك
const { Entreprise } = require('./src/entreprise/entities/entreprise.entity');
const { Company } = require('./src/company/entities/company.entity');

const dataSource = new DataSource({
  type: 'postgres',
  host: 'localhost',
  port: 5432,
  username: 'postgres',
  password: 'waed',
  database: 'pfe',

  // ✅ مهم: استعمل entities مباشرة
  entities: [Entreprise, Company],

  synchronize: false,
});

async function backfill() {
  console.log('Starting backfill from entreprise to companies...');

  try {
    // ✅ connect
    await dataSource.initialize();
    console.log('Connected to database');

    const entrepriseRepo = dataSource.getRepository(Entreprise);
    const companyRepo = dataSource.getRepository(Company);

    const entreprises = await entrepriseRepo.find();
    console.log(`Found ${entreprises.length} entreprises in database`);

    let created = 0;
    let skipped = 0;

    for (const entreprise of entreprises) {
      // check if exists
      const exists = await companyRepo.findOne({
        where: { name: entreprise.nomEntreprise },
      });

      if (exists) {
        console.log(`Skipping ${entreprise.nomEntreprise} - already exists`);
        skipped++;
        continue;
      }

      // create company
      const newCompany = companyRepo.create({
        name: entreprise.nomEntreprise,
        logo: entreprise.nomEntreprise?.slice(0, 2).toUpperCase() || 'NA',
        industry: entreprise.secteurActivite || 'Technology',
        location: 'Remote',
        size: entreprise.taille || '1-50 employees',
        jobsCount: 0,
        rating: 0,
        featured: false,
        description: `${entreprise.nomEntreprise} is a company in the ${entreprise.secteurActivite || 'technology'} industry.`,
        email: entreprise.email || '',
        image: '',
        website: '',
        phone: '',
      });

      await companyRepo.save(newCompany);

      console.log(`Created company: ${entreprise.nomEntreprise}`);
      created++;
    }

    console.log('\nBackfill completed!');
    console.log(`Created: ${created} companies`);
    console.log(`Skipped: ${skipped} companies`);

    const total = await companyRepo.count();
    console.log(`Total companies now: ${total}`);
  } catch (error) {
    console.error('Error during backfill:', error.message);
    console.error(error.stack);
  } finally {
   
    if (dataSource.isInitialized) {
      await dataSource.destroy();
      console.log('Database connection closed');
    }
  }
}

// run
backfill();