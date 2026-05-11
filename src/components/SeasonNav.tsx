'use client';
const MIN_YEAR = 2020;
const MAX_YEAR = new Date().getFullYear() + 1;

export function SeasonNav({ current, onChange }: { current: number; onChange: (year: number) => void }) {
  return (
    <div className="flex items-center gap-1 text-sm">
      <button
        disabled={current <= MIN_YEAR}
        onClick={() => onChange(current - 1)}
        className="px-1 text-green-700 disabled:opacity-30"
      >‹</button>
      <span className="font-semibold text-green-800">{current}</span>
      <button
        disabled={current >= MAX_YEAR}
        onClick={() => onChange(current + 1)}
        className="px-1 text-green-700 disabled:opacity-30"
      >›</button>
    </div>
  );
}
