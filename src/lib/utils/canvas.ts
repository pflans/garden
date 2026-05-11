export const pctToSvg = (pct: number, dimension: number): number => (pct / 100) * dimension;
export const svgToPct = (coord: number, dimension: number): number => (coord / dimension) * 100;
export const clamp = (val: number, min: number, max: number): number => Math.min(max, Math.max(min, val));
