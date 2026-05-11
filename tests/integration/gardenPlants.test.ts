import { describe, it, expect, afterEach } from 'vitest';
import { db } from '@/lib/db';
import { gardens, gardenPlants } from '@/lib/schema';
import { eq } from 'drizzle-orm';

let gardenId: string;

afterEach(async () => {
  if (gardenId) await db.delete(gardens).where(eq(gardens.id, gardenId));
});

describe('gardenPlants', () => {
  it('adds a plant to a garden', async () => {
    const [garden] = await db.insert(gardens).values({ name: 'Plant Test' }).returning();
    gardenId = garden.id;

    const [plant] = await db.insert(gardenPlants).values({
      gardenId: garden.id,
      name: 'Tomato',
      seasonYear: 2026,
      xPct: 30,
      yPct: 40,
    }).returning();

    expect(plant.name).toBe('Tomato');
    expect(plant.seasonYear).toBe(2026);
    expect(plant.xPct).toBe(30);
  });

  it('lists plants by garden and season', async () => {
    const [garden] = await db.insert(gardens).values({ name: 'Season Test' }).returning();
    gardenId = garden.id;

    await db.insert(gardenPlants).values([
      { gardenId: garden.id, name: 'Basil', seasonYear: 2026, xPct: 10, yPct: 10 },
      { gardenId: garden.id, name: 'Mint', seasonYear: 2025, xPct: 20, yPct: 20 },
    ]);

    const result = await db.select().from(gardenPlants)
      .where(eq(gardenPlants.gardenId, garden.id));

    expect(result).toHaveLength(2);
    const year2026 = result.filter((p) => p.seasonYear === 2026);
    expect(year2026).toHaveLength(1);
    expect(year2026[0].name).toBe('Basil');
  });
});
