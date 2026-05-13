'use client';

type Tab = { id: string; label: string; count?: number };

type Props = {
  tabs: Tab[];
  active: string;
  onChange: (id: string) => void;
};

export function Tabs({ tabs, active, onChange }: Props) {
  return (
    <div className="bg-surface border-b border-border px-3.5 flex gap-1">
      {tabs.map((tab) => {
        const isActive = tab.id === active;
        return (
          <button
            key={tab.id}
            onClick={() => onChange(tab.id)}
            className={`text-[13px] font-medium font-sans px-3.5 py-2.5 flex items-center gap-1.5 border-b-2 transition-colors ${
              isActive
                ? 'text-ink border-sage'
                : 'text-muted border-transparent hover:text-ink-2'
            }`}
          >
            {tab.label}
            {tab.count != null && (
              <span
                className={`text-[11px] font-semibold px-1.5 py-px rounded-full ${isActive ? 'bg-[#E6EEE9] text-[#4A6B58]' : 'bg-surface-alt text-ink-2'}`}
              >
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
