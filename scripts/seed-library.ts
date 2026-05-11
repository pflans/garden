import postgres from 'postgres';
import { drizzle } from 'drizzle-orm/postgres-js';
import { plantLibrary } from '../src/lib/schema';
import { PLANT_LIBRARY } from '../src/lib/data/plant-library';

async function main() {
  const client = postgres(process.env.DATABASE_URL!);
  const db = drizzle(client);
  await db.insert(plantLibrary).values(PLANT_LIBRARY).onConflictDoNothing();
  await client.end();
  console.log(`Seeded ${PLANT_LIBRARY.length} plants.`);
}

main().catch((err) => { console.error(err); process.exit(1); });
