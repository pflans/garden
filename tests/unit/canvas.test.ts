import { describe, it, expect } from 'vitest';
import { pctToSvg, svgToPct, clamp } from '@/lib/utils/canvas';

describe('canvas utils', () => {
  it('converts percent to SVG coordinate', () => {
    expect(pctToSvg(50, 1000)).toBe(500);
    expect(pctToSvg(0, 1000)).toBe(0);
    expect(pctToSvg(100, 1000)).toBe(1000);
  });

  it('converts SVG coordinate to percent', () => {
    expect(svgToPct(500, 1000)).toBe(50);
    expect(svgToPct(0, 1000)).toBe(0);
  });

  it('clamps value between min and max', () => {
    expect(clamp(50, 0, 100)).toBe(50);
    expect(clamp(-10, 0, 100)).toBe(0);
    expect(clamp(110, 0, 100)).toBe(100);
  });
});
