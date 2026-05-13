type LibraryPlant = {
  id: string;
  commonName: string;
  category: string;
  daysToMaturity: number | null;
  emoji: string;
};

export function PlantLibraryCard({ plant, onSelect }: { plant: LibraryPlant; onSelect: (p: LibraryPlant) => void }) {
  return (
    <button
      onClick={() => onSelect(plant)}
      className="text-left border border-border rounded-xl p-3 bg-surface hover:border-sage transition-colors"
    >
      <div className="flex items-start gap-2">
        <span className="text-2xl">{plant.emoji}</span>
        <div>
          <div className="font-serif font-medium text-sm text-ink">{plant.commonName}</div>
          <div className="text-xs text-muted">
            {plant.category} · {plant.daysToMaturity ? `${plant.daysToMaturity}d` : 'perennial'}
          </div>
        </div>
      </div>
    </button>
  );
}
