import { describe, it, expect } from 'vitest';
import { gardens, beds, gardenPlants, diaryEntries, plantLibrary } from '@/lib/schema';

describe('schema', () => {
  it('exports all required tables', () => {
    expect(gardens).toBeDefined();
    expect(beds).toBeDefined();
    expect(gardenPlants).toBeDefined();
    expect(diaryEntries).toBeDefined();
    expect(plantLibrary).toBeDefined();
  });
});
