'use client';
import { useRef, useState } from 'react';
import { svgToPct, clamp } from '@/lib/utils/canvas';
import { PlantIllustration } from './PlantIllustration';

type Bed = { id: string; xPct: number; yPct: number; wPct: number; hPct: number; fillColor: string; name: string };
type Plant = { id: string; xPct: number; yPct: number; name: string; emoji?: string | null; illustrationSlug?: string | null };

type Props = {
  beds: Bed[];
  plants: Plant[];
  mode: 'view' | 'draw-bed' | 'place-plant';
  readOnly?: boolean;
  onBedDrawn?: (rect: { xPct: number; yPct: number; wPct: number; hPct: number }) => void;
  onCanvasClicked?: (pos: { xPct: number; yPct: number }) => void;
  onPlantClicked?: (id: string) => void;
};

const VW = 1000;
const VH = 600;

export function GardenCanvas({ beds, plants, mode, readOnly = false, onBedDrawn, onCanvasClicked, onPlantClicked }: Props) {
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
    if (readOnly || mode !== 'draw-bed') return;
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
      onBedDrawn?.({ xPct: svgToPct(x, VW), yPct: svgToPct(y, VH), wPct: svgToPct(w, VW), hPct: svgToPct(h, VH) });
    }
  }

  function handleClick(e: React.MouseEvent) {
    if (readOnly || mode !== 'place-plant') return;
    const pt = getSvgPoint(e);
    onCanvasClicked?.({ xPct: svgToPct(pt.x, VW), yPct: svgToPct(pt.y, VH) });
  }

  const drawRect = drawing ? {
    x: Math.min(drawStart.x, drawCurrent.x),
    y: Math.min(drawStart.y, drawCurrent.y),
    w: Math.abs(drawCurrent.x - drawStart.x),
    h: Math.abs(drawCurrent.y - drawStart.y),
  } : null;

  const cursor = readOnly ? 'default' : mode === 'draw-bed' ? 'crosshair' : mode === 'place-plant' ? 'cell' : 'default';

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${VW} ${VH}`}
      className="w-full border border-border rounded-2xl bg-[#F4EFE2] touch-none select-none"
      style={{ cursor }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onClick={handleClick}
    >
      {beds.map((bed) => {
        const bx = (bed.xPct / 100) * VW;
        const by = (bed.yPct / 100) * VH;
        const bw = (bed.wPct / 100) * VW;
        const bh = (bed.hPct / 100) * VH;
        return (
          <g key={bed.id}>
            <rect
              x={bx} y={by} width={bw} height={bh}
              fill="rgba(244,239,226,0.6)" stroke="rgba(100,116,84,0.35)" strokeWidth={1.5} strokeDasharray="5 3" rx={4}
            />
            {/* Bed label tab — rendered as foreignObject for Tailwind classes */}
            <foreignObject x={bx} y={by - 14} width={Math.max(bw, 60)} height={16} className="pointer-events-none overflow-visible">
              <div
                // @ts-expect-error xmlns required for foreignObject children
                xmlns="http://www.w3.org/1999/xhtml"
                className="inline-flex items-center bg-paper px-1.5 text-[9px] text-ink-2 font-semibold tracking-wide rounded-sm leading-none h-[14px]"
              >
                {bed.name}
              </div>
            </foreignObject>
          </g>
        );
      })}

      {drawRect && drawRect.w > 2 && drawRect.h > 2 && (
        <rect
          x={drawRect.x} y={drawRect.y} width={drawRect.w} height={drawRect.h}
          fill="#86efac" fillOpacity={0.5} stroke="#16a34a" strokeWidth={2} strokeDasharray="6 3"
        />
      )}

      {plants.map((plant) => {
        const cx = (plant.xPct / 100) * VW;
        const cy = (plant.yPct / 100) * VH;
        const PIN = 16; // half of 32px pin
        return (
          <g key={plant.id} transform={`translate(${cx}, ${cy})`} className="cursor-pointer" onClick={(e) => { e.stopPropagation(); onPlantClicked?.(plant.id); }}>
            {/* 32px pin: bg-surface border-[1.5px] border-sage rounded-full shadow-sm */}
            <circle cx={0} cy={0} r={PIN} fill="white" stroke="#647454" strokeWidth={1.5} />
            <foreignObject x={-PIN} y={-PIN} width={PIN * 2} height={PIN * 2} className="pointer-events-none overflow-visible">
              <div
                // @ts-expect-error xmlns required for foreignObject children
                xmlns="http://www.w3.org/1999/xhtml"
                className="w-full h-full flex items-center justify-center"
              >
                <PlantIllustration slug={plant.illustrationSlug ?? null} emoji={plant.emoji ?? '🌱'} size={22} />
              </div>
            </foreignObject>
            <text x={0} y={PIN + 12} textAnchor="middle" fontSize={10} fill="#647454" className="pointer-events-none">{plant.name}</text>
          </g>
        );
      })}
    </svg>
  );
}
