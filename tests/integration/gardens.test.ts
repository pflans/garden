import { describe, it, expect, afterEach } from 'vitest';
import { db } from '@/lib/db';
import { gardens } from '@/lib/schema';
import { eq } from 'drizzle-orm';

let createdId: string;
afterEach(async () => {
  if (createdId) await db.delete(gardens).where(eq(gardens.id, createdId));
});

describe('gardens', () => {
  it('creates a garden', async () => {
    const [garden] = await db.insert(gardens).values({ name: 'Test Garden' }).returning();
    createdId = garden.id;
    expect(garden.name).toBe('Test Garden');
    expect(garden.id).toBeTruthy();
  });

  it('fetches a garden by id', async () => {
    const [garden] = await db.insert(gardens).values({ name: 'Fetch Test' }).returning();
    createdId = garden.id;
    const [found] = await db.select().from(gardens).where(eq(gardens.id, garden.id));
    expect(found.name).toBe('Fetch Test');
  });
});
