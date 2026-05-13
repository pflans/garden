'use client';
import { useRef, useState, useEffect } from 'react';
import { svgToPct, clamp } from '@/lib/utils/canvas';
import { PlantIllustration } from './PlantIllustration';

type Bed = { id: string; xPct: number; yPct: number; wPct: number; hPct: number; fillColor: string; name: string };
type Plant = { id: string; xPct: number; yPct: number; name: string; emoji?: string | null; illustrationSlug?: string | null };

type Props = {
  beds: Bed[];
  plants: Plant[];
  mode: 'view' | 'draw-bed' | 'place-plant';
  readOnly?: boolean;
  setupMode?: boolean;
  onBedDrawn?: (rect: { xPct: number; yPct: number; wPct: number; hPct: number }) => void;
  onCanvasClicked?: (pos: { xPct: number; yPct: number }) => void;
  onPlantClicked?: (id: string) => void;
  onPlantMoved?: (id: string, pos: { xPct: number; yPct: number }) => void;
  onPlantDeleted?: (id: string) => void;
  onBedMoved?: (id: string, pos: { xPct: number; yPct: number }) => void;
  onBedResized?: (id: string, rect: { xPct: number; yPct: number; wPct: number; hPct: number }) => void;
  onBedDeleted?: (id: string) => void;
};

const VW = 1000;
const VH = 600;
const MIN_W = 4; // percent
const MIN_H = 4;

type DragState =
  | { kind: 'none' }
  | { kind: 'draw'; start: { x: number; y: number }; current: { x: number; y: number } }
  | { kind: 'plant'; id: string; startX: number; startY: number; offsetX: number; offsetY: number }
  | { kind: 'bed-move'; id: string; startX: number; startY: number; bedStartX: number; bedStartY: number }
  | { kind: 'bed-resize'; id: string; handle: 'nw' | 'ne' | 'sw' | 'se'; bedStart: Bed };

export function GardenCanvas({
  beds, plants, mode, readOnly = false, setupMode = false,
  onBedDrawn, onCanvasClicked, onPlantClicked,
  onPlantMoved, onPlantDeleted, onBedMoved, onBedResized, onBedDeleted,
}: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [drag, setDrag] = useState<DragState>({ kind: 'none' });
  const [selectedBedId, setSelectedBedId] = useState<string | null>(null);
  const [selectedPlantId, setSelectedPlantId] = useState<string | null>(null);
  // Local optimistic positions while dragging
  const [localBeds, setLocalBeds] = useState<Map<string, Partial<Bed>>>(new Map());
  const [localPlants, setLocalPlants] = useState<Map<string, { xPct: number; yPct: number }>>(new Map());

  useEffect(() => { setLocalBeds(new Map()); }, [beds]);
  useEffect(() => { setLocalPlants(new Map()); }, [plants]);

  function getSvgPoint(e: { clientX: number; clientY: number }) {
    const rect = svgRef.current!.getBoundingClientRect();
    return {
      x: clamp(((e.clientX - rect.left) / rect.width) * VW, 0, VW),
      y: clamp(((e.clientY - rect.top) / rect.height) * VH, 0, VH),
    };
  }

  function bedView(b: Bed): Bed {
    const overrides = localBeds.get(b.id) ?? {};
    return { ...b, ...overrides };
  }
  function plantView(p: Plant): Plant {
    const o = localPlants.get(p.id);
    return o ? { ...p, ...o } : p;
  }

  function handleCanvasPointerDown(e: React.PointerEvent) {
    if (readOnly) return;
    if (mode === 'draw-bed') {
      const pt = getSvgPoint(e);
      setDrag({ kind: 'draw', start: pt, current: pt });
      (e.currentTarget as SVGElement).setPointerCapture(e.pointerId);
      setSelectedBedId(null);
      setSelectedPlantId(null);
      return;
    }
    // setup-mode bare canvas click → deselect
    if (setupMode && mode === 'view' && e.target === svgRef.current) {
      setSelectedBedId(null);
      setSelectedPlantId(null);
    }
  }

  function handlePointerMove(e: React.PointerEvent) {
    if (drag.kind === 'none') return;
    const pt = getSvgPoint(e);
    if (drag.kind === 'draw') {
      setDrag({ ...drag, current: pt });
    } else if (drag.kind === 'plant') {
      const xPct = clamp(svgToPct(pt.x - drag.offsetX, VW), 0, 100);
      const yPct = clamp(svgToPct(pt.y - drag.offsetY, VH), 0, 100);
      setLocalPlants((m) => new Map(m).set(drag.id, { xPct, yPct }));
    } else if (drag.kind === 'bed-move') {
      const dx = svgToPct(pt.x - drag.startX, VW);
      const dy = svgToPct(pt.y - drag.startY, VH);
      const newX = clamp(drag.bedStartX + dx, 0, 100);
      const newY = clamp(drag.bedStartY + dy, 0, 100);
      setLocalBeds((m) => new Map(m).set(drag.id, { ...(m.get(drag.id) ?? {}), xPct: newX, yPct: newY }));
    } else if (drag.kind === 'bed-resize') {
      const b = drag.bedStart;
      const right = b.xPct + b.wPct;
      const bottom = b.yPct + b.hPct;
      const ptX = clamp(svgToPct(pt.x, VW), 0, 100);
      const ptY = clamp(svgToPct(pt.y, VH), 0, 100);
      let nx = b.xPct, ny = b.yPct, nw = b.wPct, nh = b.hPct;
      if (drag.handle === 'nw') {
        nx = Math.min(ptX, right - MIN_W);
        ny = Math.min(ptY, bottom - MIN_H);
        nw = right - nx;
        nh = bottom - ny;
      } else if (drag.handle === 'ne') {
        nw = Math.max(ptX - b.xPct, MIN_W);
        ny = Math.min(ptY, bottom - MIN_H);
        nh = bottom - ny;
      } else if (drag.handle === 'sw') {
        nx = Math.min(ptX, right - MIN_W);
        nw = right - nx;
        nh = Math.max(ptY - b.yPct, MIN_H);
      } else { // 'se'
        nw = Math.max(ptX - b.xPct, MIN_W);
        nh = Math.max(ptY - b.yPct, MIN_H);
      }
      setLocalBeds((m) => new Map(m).set(drag.id, { ...(m.get(drag.id) ?? {}), xPct: nx, yPct: ny, wPct: nw, hPct: nh }));
    }
  }

  function handlePointerUp() {
    if (drag.kind === 'draw') {
      const x = Math.min(drag.start.x, drag.current.x);
      const y = Math.min(drag.start.y, drag.current.y);
      const w = Math.abs(drag.current.x - drag.start.x);
      const h = Math.abs(drag.current.y - drag.start.y);
      if (w > 10 && h > 10) {
        onBedDrawn?.({ xPct: svgToPct(x, VW), yPct: svgToPct(y, VH), wPct: svgToPct(w, VW), hPct: svgToPct(h, VH) });
      }
    } else if (drag.kind === 'plant') {
      const pos = localPlants.get(drag.id);
      if (pos) onPlantMoved?.(drag.id, pos);
    } else if (drag.kind === 'bed-move' || drag.kind === 'bed-resize') {
      const o = localBeds.get(drag.id);
      const b = beds.find((x) => x.id === drag.id);
      if (o && b) {
        if (drag.kind === 'bed-move') {
          onBedMoved?.(drag.id, { xPct: o.xPct ?? b.xPct, yPct: o.yPct ?? b.yPct });
        } else {
          onBedResized?.(drag.id, {
            xPct: o.xPct ?? b.xPct,
            yPct: o.yPct ?? b.yPct,
            wPct: o.wPct ?? b.wPct,
            hPct: o.hPct ?? b.hPct,
          });
        }
      }
    }
    setDrag({ kind: 'none' });
  }

  function handleClick(e: React.MouseEvent) {
    if (readOnly || mode !== 'place-plant') return;
    const pt = getSvgPoint(e);
    onCanvasClicked?.({ xPct: svgToPct(pt.x, VW), yPct: svgToPct(pt.y, VH) });
  }

  const drawRect = drag.kind === 'draw' ? {
    x: Math.min(drag.start.x, drag.current.x),
    y: Math.min(drag.start.y, drag.current.y),
    w: Math.abs(drag.current.x - drag.start.x),
    h: Math.abs(drag.current.y - drag.start.y),
  } : null;

  const cursor = readOnly ? 'default' : mode === 'draw-bed' ? 'crosshair' : mode === 'place-plant' ? 'cell' : 'default';
  const editable = setupMode && mode === 'view' && !readOnly;

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${VW} ${VH}`}
      className="w-full border border-border rounded-2xl bg-[#F4EFE2] touch-none select-none"
      style={{ cursor }}
      onPointerDown={handleCanvasPointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onClick={handleClick}
    >
      {beds.map((rawBed) => {
        const bed = bedView(rawBed);
        const bx = (bed.xPct / 100) * VW;
        const by = (bed.yPct / 100) * VH;
        const bw = (bed.wPct / 100) * VW;
        const bh = (bed.hPct / 100) * VH;
        const isSelected = editable && selectedBedId === bed.id;
        return (
          <g key={bed.id}>
            <rect
              x={bx} y={by} width={bw} height={bh}
              fill="rgba(244,239,226,0.6)"
              stroke={isSelected ? '#C97B5A' : 'rgba(100,116,84,0.35)'}
              strokeWidth={isSelected ? 2 : 1.5}
              strokeDasharray={isSelected ? undefined : '5 3'}
              rx={4}
              className={editable ? 'cursor-move' : ''}
              onPointerDown={(e) => {
                if (!editable) return;
                e.stopPropagation();
                setSelectedBedId(bed.id);
                setSelectedPlantId(null);
                const pt = getSvgPoint(e);
                setDrag({
                  kind: 'bed-move', id: bed.id,
                  startX: pt.x, startY: pt.y,
                  bedStartX: bed.xPct, bedStartY: bed.yPct,
                });
                (svgRef.current as SVGElement).setPointerCapture(e.pointerId);
              }}
            />
            <foreignObject x={bx} y={by - 14} width={Math.max(bw, 60)} height={16} className="pointer-events-none overflow-visible">
              <div
                // @ts-expect-error xmlns required for foreignObject children
                xmlns="http://www.w3.org/1999/xhtml"
                className="inline-flex items-center bg-paper px-1.5 text-[9px] text-ink-2 font-semibold tracking-wide rounded-sm leading-none h-[14px]"
              >
                {bed.name || 'Unnamed bed'}
              </div>
            </foreignObject>
            {isSelected && (
              <>
                {/* Resize handles */}
                {(['nw', 'ne', 'sw', 'se'] as const).map((h) => {
                  const hx = h === 'nw' || h === 'sw' ? bx : bx + bw;
                  const hy = h === 'nw' || h === 'ne' ? by : by + bh;
                  return (
                    <circle
                      key={h}
                      cx={hx} cy={hy} r={6}
                      fill="white" stroke="#C97B5A" strokeWidth={1.5}
                      style={{ cursor: h === 'nw' || h === 'se' ? 'nwse-resize' : 'nesw-resize' }}
                      onPointerDown={(e) => {
                        e.stopPropagation();
                        setDrag({ kind: 'bed-resize', id: bed.id, handle: h, bedStart: { ...rawBed } });
                        (svgRef.current as SVGElement).setPointerCapture(e.pointerId);
                      }}
                    />
                  );
                })}
                {/* Delete button */}
                <g
                  transform={`translate(${bx + bw - 14}, ${by + 14})`}
                  style={{ cursor: 'pointer' }}
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={(e) => {
                    e.stopPropagation();
                    onBedDeleted?.(bed.id);
                    setSelectedBedId(null);
                  }}
                >
                  <circle r={10} fill="#B85C5C" />
                  <path d="M -4 -4 L 4 4 M 4 -4 L -4 4" stroke="white" strokeWidth={1.8} strokeLinecap="round" />
                </g>
              </>
            )}
          </g>
        );
      })}

      {drawRect && drawRect.w > 2 && drawRect.h > 2 && (
        <rect
          x={drawRect.x} y={drawRect.y} width={drawRect.w} height={drawRect.h}
          fill="#86efac" fillOpacity={0.5} stroke="#16a34a" strokeWidth={2} strokeDasharray="6 3"
        />
      )}

      {plants.map((rawPlant) => {
        const plant = plantView(rawPlant);
        const cx = (plant.xPct / 100) * VW;
        const cy = (plant.yPct / 100) * VH;
        const PIN = 16;
        const isSelected = editable && selectedPlantId === plant.id;
        return (
          <g key={plant.id} transform={`translate(${cx}, ${cy})`}>
            <circle
              cx={0} cy={0} r={PIN}
              fill="white"
              stroke={isSelected ? '#C97B5A' : '#647454'}
              strokeWidth={1.5}
              strokeDasharray={isSelected ? '4 2' : undefined}
              className={editable ? 'cursor-move' : 'cursor-pointer'}
              onPointerDown={(e) => {
                if (!editable) {
                  e.stopPropagation();
                  return;
                }
                e.stopPropagation();
                setSelectedPlantId(plant.id);
                setSelectedBedId(null);
                const pt = getSvgPoint(e);
                setDrag({
                  kind: 'plant', id: plant.id,
                  startX: pt.x, startY: pt.y,
                  offsetX: pt.x - cx, offsetY: pt.y - cy,
                });
                (svgRef.current as SVGElement).setPointerCapture(e.pointerId);
              }}
              onClick={(e) => {
                if (editable) return; // selection handled by pointerdown
                e.stopPropagation();
                onPlantClicked?.(plant.id);
              }}
            />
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
            {isSelected && (
              <g
                transform={`translate(${PIN - 4}, ${-PIN - 4})`}
                style={{ cursor: 'pointer' }}
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  onPlantDeleted?.(plant.id);
                  setSelectedPlantId(null);
                }}
              >
                <circle r={8} fill="#B85C5C" />
                <path d="M -3 -3 L 3 3 M 3 -3 L -3 3" stroke="white" strokeWidth={1.6} strokeLinecap="round" />
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
}
