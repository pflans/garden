type Plant = { id: string; xPct: number; yPct: number; name: string; emoji?: string | null };

export function PlantIcon({ plant, vw, vh, onClick }: {
  plant: Plant;
  vw: number;
  vh: number;
  onClick: () => void;
}) {
  const R = 18;
  const cx = (plant.xPct / 100) * vw;
  const cy = (plant.yPct / 100) * vh;

  return (
    <g transform={`translate(${cx}, ${cy})`} className="cursor-pointer" onClick={(e) => { e.stopPropagation(); onClick(); }}>
      <circle cx={0} cy={0} r={R} fill="white" stroke="#16a34a" strokeWidth={2} />
      <text x={0} y={6} textAnchor="middle" fontSize={18}>{plant.emoji ?? '🌱'}</text>
      <text x={0} y={R + 12} textAnchor="middle" fontSize={10} fill="#166534">{plant.name}</text>
    </g>
  );
}
