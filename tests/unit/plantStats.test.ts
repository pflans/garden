import { describe, it, expect } from 'vitest';
import {
  daysGrowing,
  progressPercent,
  daysToFirstHarvest,
  groupByReadiness,
  type PlantWithCycle,
} from '@/lib/plantStats';

const fixedNow = new Date('2026-05-12T12:00:00Z');

const oneShot = (overrides: Partial<PlantWithCycle> = {}): PlantWithCycle => ({
  id: 'p1',
  name: 'Cherry tomato',
  variety: 'Sungold',
  plantedAt: new Date('2026-04-20T12:00:00Z'),
  daysToMaturity: 65,
  harvestFrequencyDays: null,
  ...overrides,
});

const cutAndCome = (overrides: Partial<PlantWithCycle> = {}): PlantWithCycle => ({
  id: 'p2',
  name: 'Basil',
  variety: 'Genovese',
  plantedAt: new Date('2026-03-15T12:00:00Z'),
  daysToMaturity: 50,
  harvestFrequencyDays: 5,
  ...overrides,
});

describe('daysGrowing', () => {
  it('returns whole days since plantedAt', () => {
    expect(daysGrowing(oneShot(), fixedNow)).toBe(22);
  });

  it('returns 0 when plantedAt is null', () => {
    expect(daysGrowing(oneShot({ plantedAt: null }), fixedNow)).toBe(0);
  });

  it('clamps negative values to 0 when plantedAt is in the future', () => {
    expect(
      daysGrowing(oneShot({ plantedAt: new Date('2026-06-01') }), fixedNow),
    ).toBe(0);
  });
});

describe('progressPercent', () => {
  it('returns a fraction between 0 and 1 for known cycles', () => {
    expect(progressPercent(oneShot(), fixedNow)).toBeCloseTo(22 / 65, 5);
  });

  it('clamps at 1 when past maturity', () => {
    expect(
      progressPercent(oneShot({ plantedAt: new Date('2025-01-01') }), fixedNow),
    ).toBe(1);
  });

  it('returns null when daysToMaturity is null', () => {
    expect(progressPercent(oneShot({ daysToMaturity: null }), fixedNow)).toBeNull();
  });
});

describe('daysToFirstHarvest', () => {
  it('returns days remaining until maturity', () => {
    expect(daysToFirstHarvest(oneShot(), fixedNow)).toBe(43);
  });

  it('returns 0 once mature', () => {
    expect(
      daysToFirstHarvest(oneShot({ plantedAt: new Date('2025-01-01') }), fixedNow),
    ).toBe(0);
  });

  it('returns null when daysToMaturity is null', () => {
    expect(daysToFirstHarvest(oneShot({ daysToMaturity: null }), fixedNow)).toBeNull();
  });
});

describe('groupByReadiness', () => {
  it('puts one-shot plants ≥ 80% into "ready"', () => {
    const close = oneShot({ plantedAt: new Date('2026-03-10T12:00:00Z') });
    const result = groupByReadiness([close], fixedNow);
    expect(result.ready).toHaveLength(1);
    expect(result.growing).toHaveLength(0);
  });

  it('puts cut-and-come-again past maturity into "ready"', () => {
    const matureBasil = cutAndCome({ plantedAt: new Date('2026-02-01T12:00:00Z') });
    const result = groupByReadiness([matureBasil], fixedNow);
    expect(result.ready).toHaveLength(1);
  });

  it('puts plants without daysToMaturity into "unknown"', () => {
    const p = oneShot({ daysToMaturity: null });
    const result = groupByReadiness([p], fixedNow);
    expect(result.unknown).toHaveLength(1);
    expect(result.ready).toHaveLength(0);
    expect(result.growing).toHaveLength(0);
  });

  it('orders each group by daysGrowing descending', () => {
    const old = oneShot({ id: 'old', plantedAt: new Date('2026-04-01T12:00:00Z') });
    const young = oneShot({ id: 'young', plantedAt: new Date('2026-05-01T12:00:00Z') });
    const result = groupByReadiness([young, old], fixedNow);
    expect(result.growing.map((p) => p.id)).toEqual(['old', 'young']);
  });
});
