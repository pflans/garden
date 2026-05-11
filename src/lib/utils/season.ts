export const currentSeason = (): number => new Date().getFullYear();
export const getSeasonYears = (startYear = 2020): number[] => {
  const end = currentSeason() + 1;
  return Array.from({ length: end - startYear + 1 }, (_, i) => startYear + i);
};
