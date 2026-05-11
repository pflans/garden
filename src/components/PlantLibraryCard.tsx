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
      className="text-left border border-green-100 rounded-xl p-3 bg-white hover:border-green-400 transition-colors"
    >
      <div className="flex items-start gap-2">
        <span className="text-2xl">{plant.emoji}</span>
        <div>
          <div className="font-medium text-sm">{plant.commonName}</div>
          <div className="text-xs text-gray-500">
            {plant.category} · {plant.daysToMaturity ? `${plant.daysToMaturity}d` : 'perennial'}
          </div>
        </div>
      </div>
    </button>
  );
}
