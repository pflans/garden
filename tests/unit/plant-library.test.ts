import { describe, it, expect } from 'vitest';
import { PLANT_LIBRARY } from '@/lib/data/plant-library';

describe('plant library', () => {
  it('has at least 50 plants', () => {
    expect(PLANT_LIBRARY.length).toBeGreaterThanOrEqual(50);
  });

  it('each plant has required fields', () => {
    for (const plant of PLANT_LIBRARY) {
      expect(plant.commonName).toBeTruthy();
      expect(plant.category).toMatch(/^(vegetable|herb|fruit|flower)$/);
      expect(plant.emoji).toBeTruthy();
    }
  });
});
