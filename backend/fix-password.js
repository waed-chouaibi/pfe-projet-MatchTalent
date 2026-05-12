const { DataSource } = require('typeorm');
const bcrypt = require('bcryptjs');

const AppDataSource = new DataSource({
  type: 'postgres',
  host: 'localhost',
  port: 5432,
  username: 'postgres',
  password: 'waed',
  database: 'pfe',
  entities: [__dirname + '/dist/**/*.entity.js'],
  synchronize: false,
});

async function fixPassword() {
  await AppDataSource.initialize();
  console.log('Database connected');
  
  const repository = AppDataSource.getRepository('utilisateur');
  const email = 'admin@example.com';
  const newPassword = 'admin123';
  const hash = await bcrypt.hash(newPassword, 10);
  
  // Find admin
  let admin = await repository.findOne({ where: { email } });
  
  if (admin) {
    admin.password = hash;
    await repository.save(admin);
    console.log('✅ Password updated for:', email);
    
    // Verify
    const verify = await bcrypt.compare(newPassword, admin.password);
    console.log('Verification:', verify ? 'PASSED' : 'FAILED');
  } else {
    console.log('Admin not found, creating...');
    admin = repository.create({
      email: email,
      password: hash,
      nom: 'Super',
      prenom: 'Admin',
      telephone: '123456789',
      dateInscription: new Date(),
      role: 'administrateur',
    });
    await repository.save(admin);
    console.log('✅ Admin created');
  }
  
  await AppDataSource.destroy();
  console.log('Done!');
}

fixPassword().catch(console.error);