import { describe, it, expect } from 'vitest';
import { db } from '@/lib/db';
import { plantLibrary } from '@/lib/schema';

describe('plant library DB', () => {
  it('has seeded plants', async () => {
    const results = await db.select().from(plantLibrary).limit(5);
    expect(results.length).toBeGreaterThan(0);
  });
});
