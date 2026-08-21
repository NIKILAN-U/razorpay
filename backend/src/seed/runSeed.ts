import { generateSyntheticData } from './seedGenerator';

generateSyntheticData(500)
  .then(() => {
    console.log('[Seed] Database successfully seeded with Nikilan Payment synthetic financial data.');
    process.exit(0);
  })
  .catch((err) => {
    console.error('[Seed] Error seeding database:', err);
    process.exit(1);
  });
