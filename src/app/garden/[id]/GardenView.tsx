'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { GardenCanvas } from '@/components/GardenCanvas';
import { SeasonNav } from '@/components/SeasonNav';
import { PlantLibraryModal } from '@/components/PlantLibraryModal';
import { trpc } from '@/lib/trpc/client';
import { currentSeason } from '@/lib/utils/season';

type Bed = { id: string; xPct: number; yPct: number; wPct: number; hPct: number; fillColor: string; name: string };
type Plant = { id: string; xPct: number; yPct: number; name: string; emoji?: string | null };

type Props = {
  gardenId: string;
  gardenName: string;
  initialBeds: Bed[];
  initialPlants: Plant[];
};

type Mode = 'view' | 'draw-bed' | 'place-plant';

export function GardenView({ gardenId, gardenName, initialBeds, initialPlants }: Props) {
  const router = useRouter();
  const [beds, setBeds] = useState<Bed[]>(initialBeds);
  const [plants, setPlants] = useState<Plant[]>(initialPlants);
  const [season, setSeason] = useState(currentSeason());
  const [mode, setMode] = useState<Mode>('view');
  const [showLibrary, setShowLibrary] = useState(false);
  const [pendingPos, setPendingPos] = useState<{ xPct: number; yPct: number } | null>(null);

  const utils = trpc.useUtils();

  const createBed = trpc.beds.create.useMutation({
    onSuccess: (bed) => { setBeds((b) => [...b, bed]); setMode('view'); },
  });

  const addPlant = trpc.gardenPlants.add.useMutation({
    onSuccess: (plant) => {
      setPlants((p) => [...p, plant]);
      setShowLibrary(false);
      setPendingPos(null);
      setMode('view');
    },
  });

  async function handleSeasonChange(year: number) {
    setSeason(year);
    const data = await utils.gardenPlants.listByGardenAndSeason.fetch({ gardenId, seasonYear: year });
    setPlants(data);
  }

  function handleCanvasClicked(pos: { xPct: number; yPct: number }) {
    setPendingPos(pos);
    setShowLibrary(true);
  }

  function handlePlantSelected(selected: { libraryId: string; name: string; emoji: string }) {
    if (!pendingPos) return;
    addPlant.mutate({
      gardenId,
      libraryId: selected.libraryId,
      name: selected.name,
      emoji: selected.emoji,
      seasonYear: season,
      xPct: pendingPos.xPct,
      yPct: pendingPos.yPct,
    });
  }

  return (
    <div className="flex flex-col h-screen bg-green-50">
      <header className="flex items-center justify-between px-4 py-3 bg-white border-b border-green-100">
        <h1 className="font-bold text-green-800 text-lg">{gardenName}</h1>
        <SeasonNav current={season} onChange={handleSeasonChange} />
      </header>

      <div className="flex-1 p-3 overflow-auto">
        <GardenCanvas
          beds={beds}
          plants={plants}
          mode={mode}
          onBedDrawn={(rect) => createBed.mutate({ gardenId, ...rect })}
          onCanvasClicked={handleCanvasClicked}
          onPlantClicked={(id) => router.push(`/garden/${gardenId}/plant/${id}`)}
        />
      </div>

      <footer className="bg-white border-t border-green-100 flex justify-around py-2 px-4">
        {(['view', 'draw-bed', 'place-plant'] as Mode[]).map((m) => (
          <button
            key={m}
            onClick={() => setMode(m)}
            className={`flex flex-col items-center text-xs ${mode === m ? 'text-green-700 font-bold' : 'text-gray-400'}`}
          >
            <span className="text-xl">{m === 'view' ? '👁' : m === 'draw-bed' ? '✏️' : '🌱'}</span>
            {m === 'view' ? 'View' : m === 'draw-bed' ? 'Draw Bed' : 'Add Plant'}
          </button>
        ))}
      </footer>

      {showLibrary && (
        <PlantLibraryModal
          onSelect={handlePlantSelected}
          onClose={() => { setShowLibrary(false); setMode('view'); }}
        />
      )}
    </div>
  );
}
