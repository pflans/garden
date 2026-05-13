'use client';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { currentSeason } from '@/lib/utils/season';

const SEASON_LABEL: Record<number, string> = { 0: 'Win', 1: 'Spr', 2: 'Sum', 3: 'Aut' };

function shortLabel(year: number, now: Date) {
  // Months → season buckets: Dec/Jan/Feb=0, Mar-May=1, Jun-Aug=2, Sep-Nov=3
  const m = now.getMonth();
  const season = m === 11 ? 0 : Math.floor((m + 1) / 3);
  if (year === now.getFullYear()) {
    return `${SEASON_LABEL[season]} '${String(year).slice(-2)}`;
  }
  return `${year}`;
}

export function SeasonNav({ current, onChange }: { current: number; onChange: (year: number) => void }) {
  const now = new Date();
  return (
    <div className="inline-flex items-center gap-0.5 bg-surface-alt p-1 rounded-full">
      <button
        onClick={() => onChange(current - 1)}
        className="w-6 h-6 inline-flex items-center justify-center rounded-full text-sage-deep hover:bg-[#E6EEE9]"
        aria-label="Previous season"
      >
        <ChevronLeft size={14} />
      </button>
      <span className="text-[11px] font-semibold text-ink px-2.5">
        {shortLabel(current, now)}
      </span>
      <button
        onClick={() => onChange(current + 1)}
        disabled={current >= currentSeason() + 1}
        className="w-6 h-6 inline-flex items-center justify-center rounded-full text-sage-deep hover:bg-[#E6EEE9] disabled:opacity-40 disabled:hover:bg-transparent"
        aria-label="Next season"
      >
        <ChevronRight size={14} />
      </button>
    </div>
  );
}
