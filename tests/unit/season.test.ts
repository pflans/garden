import { describe, it, expect } from 'vitest';
import { currentSeason, getSeasonYears } from '@/lib/utils/season';

describe('season utils', () => {
  it('returns the current year', () => {
    expect(currentSeason()).toBe(new Date().getFullYear());
  });

  it('returns a range of years', () => {
    const years = getSeasonYears(2022);
    expect(years[0]).toBe(2022);
    expect(years[years.length - 1]).toBe(new Date().getFullYear() + 1);
  });
});
