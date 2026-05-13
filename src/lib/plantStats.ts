export type PlantWithCycle = {
  id: string;
  name: string;
  variety: string;
  plantedAt: Date | null;
  daysToMaturity: number | null;
  harvestFrequencyDays: number | null;
};

const MS_PER_DAY = 1000 * 60 * 60 * 24;

export function daysGrowing(plant: Pick<PlantWithCycle, 'plantedAt'>, now: Date): number {
  if (!plant.plantedAt) return 0;
  const diff = Math.floor((now.getTime() - plant.plantedAt.getTime()) / MS_PER_DAY);
  return Math.max(diff, 0);
}

export function progressPercent(
  plant: Pick<PlantWithCycle, 'plantedAt' | 'daysToMaturity'>,
  now: Date,
): number | null {
  if (plant.daysToMaturity == null) return null;
  const ratio = daysGrowing(plant, now) / plant.daysToMaturity;
  return Math.min(Math.max(ratio, 0), 1);
}

export function daysToFirstHarvest(
  plant: Pick<PlantWithCycle, 'plantedAt' | 'daysToMaturity'>,
  now: Date,
): number | null {
  if (plant.daysToMaturity == null) return null;
  return Math.max(plant.daysToMaturity - daysGrowing(plant, now), 0);
}

export type ReadinessGroups<T extends PlantWithCycle> = {
  ready: T[];
  growing: T[];
  unknown: T[];
};

export function groupByReadiness<T extends PlantWithCycle>(
  plants: T[],
  now: Date,
): ReadinessGroups<T> {
  const ready: T[] = [];
  const growing: T[] = [];
  const unknown: T[] = [];

  for (const plant of plants) {
    if (plant.daysToMaturity == null) {
      // Cut-and-come plants without a maturity value still belong in Growing —
      // we can't compute progress, but they aren't "unknown" either.
      if (plant.harvestFrequencyDays != null) growing.push(plant);
      else unknown.push(plant);
      continue;
    }
    const grown = daysGrowing(plant, now);
    const isCutAndCome = plant.harvestFrequencyDays != null;
    const matured = grown >= plant.daysToMaturity;
    const eightyPercent = grown / plant.daysToMaturity >= 0.8;

    if (isCutAndCome ? matured : eightyPercent) {
      ready.push(plant);
    } else {
      growing.push(plant);
    }
  }

  const byDaysDesc = (a: T, b: T) => daysGrowing(b, now) - daysGrowing(a, now);
  ready.sort(byDaysDesc);
  growing.sort(byDaysDesc);
  unknown.sort(byDaysDesc);

  return { ready, growing, unknown };
}
