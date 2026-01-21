import { seedDatabase } from '../lib/seed';

async function main() {
  console.log('Initializing database...');
  await seedDatabase();
  console.log('Database initialized successfully!');
  process.exit(0);
}

main();
