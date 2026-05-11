'use client';
import { useRef, useState } from 'react';
import { svgToPct, clamp } from '@/lib/utils/canvas';
import { PlantIcon } from './PlantIcon';

type Bed = { id: string; xPct: number; yPct: number; wPct: number; hPct: number; fillColor: string; name: string };
type Plant = { id: string; xPct: number; yPct: number; name: string; emoji?: string | null };

type Props = {
  beds: Bed[];
  plants: Plant[];
  mode: 'view' | 'draw-bed' | 'place-plant';
  onBedDrawn: (rect: { xPct: number; yPct: number; wPct: number; hPct: number }) => void;
  onCanvasClicked: (pos: { xPct: number; yPct: number }) => void;
  onPlantClicked: (id: string) => void;
};

const VW = 1000;
const VH = 600;

export function GardenCanvas({ beds, plants, mode, onBedDrawn, onCanvasClicked, onPlantClicked }: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [drawing, setDrawing] = useState(false);
  const [drawStart, setDrawStart] = useState({ x: 0, y: 0 });
  const [drawCurrent, setDrawCurrent] = useState({ x: 0, y: 0 });

  function getSvgPoint(e: React.PointerEvent | React.MouseEvent) {
    const rect = svgRef.current!.getBoundingClientRect();
    return {
      x: clamp(((e.clientX - rect.left) / rect.width) * VW, 0, VW),
      y: clamp(((e.clientY - rect.top) / rect.height) * VH, 0, VH),
    };
  }

  function handlePointerDown(e: React.PointerEvent) {
    if (mode !== 'draw-bed') return;
    const pt = getSvgPoint(e);
    setDrawing(true);
    setDrawStart(pt);
    setDrawCurrent(pt);
    (e.currentTarget as SVGElement).setPointerCapture(e.pointerId);
  }

  function handlePointerMove(e: React.PointerEvent) {
    if (!drawing) return;
    setDrawCurrent(getSvgPoint(e));
  }

  function handlePointerUp(e: React.PointerEvent) {
    if (!drawing) return;
    setDrawing(false);
    const x = Math.min(drawStart.x, drawCurrent.x);
    const y = Math.min(drawStart.y, drawCurrent.y);
    const w = Math.abs(drawCurrent.x - drawStart.x);
    const h = Math.abs(drawCurrent.y - drawStart.y);
    if (w > 10 && h > 10) {
      onBedDrawn({ xPct: svgToPct(x, VW), yPct: svgToPct(y, VH), wPct: svgToPct(w, VW), hPct: svgToPct(h, VH) });
    }
  }

  function handleClick(e: React.MouseEvent) {
    if (mode !== 'place-plant') return;
    const pt = getSvgPoint(e);
    onCanvasClicked({ xPct: svgToPct(pt.x, VW), yPct: svgToPct(pt.y, VH) });
  }

  const drawRect = drawing ? {
    x: Math.min(drawStart.x, drawCurrent.x),
    y: Math.min(drawStart.y, drawCurrent.y),
    w: Math.abs(drawCurrent.x - drawStart.x),
    h: Math.abs(drawCurrent.y - drawStart.y),
  } : null;

  const cursor = mode === 'draw-bed' ? 'crosshair' : mode === 'place-plant' ? 'cell' : 'default';

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${VW} ${VH}`}
      className="w-full border border-green-200 rounded-xl bg-amber-50 touch-none select-none"
      style={{ cursor }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onClick={handleClick}
    >
      {beds.map((bed) => (
        <g key={bed.id}>
          <rect
            x={(bed.xPct / 100) * VW} y={(bed.yPct / 100) * VH}
            width={(bed.wPct / 100) * VW} height={(bed.hPct / 100) * VH}
            fill={bed.fillColor} stroke="#166534" strokeWidth={2} rx={4}
          />
          <text x={(bed.xPct / 100) * VW + 6} y={(bed.yPct / 100) * VH + 16}
            fontSize={12} fill="#14532d" className="pointer-events-none">
            {bed.name}
          </text>
        </g>
      ))}

      {drawRect && drawRect.w > 2 && drawRect.h > 2 && (
        <rect
          x={drawRect.x} y={drawRect.y} width={drawRect.w} height={drawRect.h}
          fill="#86efac" fillOpacity={0.5} stroke="#16a34a" strokeWidth={2} strokeDasharray="6 3"
        />
      )}

      {plants.map((plant) => (
        <PlantIcon key={plant.id} plant={plant} vw={VW} vh={VH} onClick={() => onPlantClicked(plant.id)} />
      ))}
    </svg>
  );
}
