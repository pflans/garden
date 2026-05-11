import { describe, it, expect } from 'vitest';

describe('diary entry validation', () => {
  it('requires notes or a photo', () => {
    const isValid = (notes: string, photoUrl: string | null) =>
      notes.trim().length > 0 || photoUrl !== null;
    expect(isValid('Great growth', null)).toBe(true);
    expect(isValid('', 'https://r2.example.com/photo.jpg')).toBe(true);
    expect(isValid('', null)).toBe(false);
  });
});
