import { describe, it, expect, afterEach } from 'vitest';
import { db } from '@/lib/db';
import { gardens, gardenPlants, diaryEntries } from '@/lib/schema';
import { eq } from 'drizzle-orm';

let gardenId: string;

afterEach(async () => {
  if (gardenId) await db.delete(gardens).where(eq(gardens.id, gardenId));
});

describe('diary entries', () => {
  it('creates a diary entry linked to a plant', async () => {
    const [garden] = await db.insert(gardens).values({ name: 'Diary Test' }).returning();
    gardenId = garden.id;

    const [plant] = await db.insert(gardenPlants).values({
      gardenId: garden.id,
      name: 'Cherry Tomato',
      seasonYear: 2026,
      xPct: 20,
      yPct: 20,
    }).returning();

    const [entry] = await db.insert(diaryEntries).values({
      gardenPlantId: plant.id,
      notes: 'First flowers appearing',
      seasonYear: 2026,
    }).returning();

    expect(entry.notes).toBe('First flowers appearing');
    expect(entry.gardenPlantId).toBe(plant.id);
  });
});
