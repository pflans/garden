'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { ListPlant } from '@/components/PlantsList';
import { Pencil, Copy, Trash2, Square, Sprout } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { OverflowMenu } from '@/components/ui/OverflowMenu';
import { SeasonNav } from '@/components/SeasonNav';
import { Tabs } from '@/components/ui/Tabs';
import { Button } from '@/components/ui/Button';
import { trpc } from '@/lib/trpc/client';
import { currentSeason } from '@/lib/utils/season';
import { PlantsList } from '@/components/PlantsList';
import { GardenCanvas } from '@/components/GardenCanvas';
import { Fab } from '@/components/ui/Fab';
import { PlantLibraryModal } from '@/components/PlantLibraryModal';
import { PromptDialog } from '@/components/ui/PromptDialog';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';

type Bed = { id: string; xPct: number; yPct: number; wPct: number; hPct: number; fillColor: string; name: string };
export type Plant = ListPlant & {
  seasonYear: number;
  xPct: number;
  yPct: number;
  lastHarvestedAt: Date | string | null;
  bedId: string | null;
};

type Props = {
  gardenId: string;
  gardenName: string;
  initialBeds: Bed[];
  initialPlants: Plant[];
  initialSetup: boolean;
};

export function GardenView({ gardenId, gardenName, initialBeds, initialPlants, initialSetup }: Props) {
  const router = useRouter();
  const [displayName, setDisplayName] = useState(gardenName);
  const [beds, setBeds] = useState<Bed[]>(initialBeds);
  const [plants, setPlants] = useState<Plant[]>(initialPlants);
  const [season, setSeason] = useState(currentSeason());
  const [setup, setSetup] = useState(initialSetup);
  const [tab, setTab] = useState<'plants' | 'map'>('plants');
  const [mode, setMode] = useState<'view' | 'draw-bed' | 'place-plant'>('view');
  const [showLibrary, setShowLibrary] = useState(false);
  const [pendingPos, setPendingPos] = useState<{ xPct: number; yPct: number } | null>(null);
  const [pendingBedRect, setPendingBedRect] = useState<{ xPct: number; yPct: number; wPct: number; hPct: number } | null>(null);
  const [renameOpen, setRenameOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const utils = trpc.useUtils();

  async function handleSeasonChange(year: number) {
    setSeason(year);
    const data = await utils.gardenPlants.listByGardenAndSeason.fetch({ gardenId, seasonYear: year });
    setPlants(data as Plant[]);
  }

  const renameGarden = trpc.gardens.rename.useMutation({
    onSuccess: (g) => setDisplayName(g.name),
  });
  const deleteGarden = trpc.gardens.delete.useMutation({
    onSuccess: () => router.push('/'),
  });
  const copyLast = trpc.gardenPlants.copyLastSeason.useMutation({
    onSuccess: async () => {
      const data = await utils.gardenPlants.listByGardenAndSeason.fetch({ gardenId, seasonYear: season });
      setPlants(data as Plant[]);
    },
  });

  const createBed = trpc.beds.create.useMutation({
    onSuccess: (bed) => {
      setBeds((b) => [...b, bed]);
      setMode('view');
    },
  });

  const updateBed = trpc.beds.update.useMutation({
    onSuccess: (bed) => setBeds((bs) => bs.map((b) => (b.id === bed.id ? bed : b))),
  });
  const deleteBed = trpc.beds.delete.useMutation({
    onMutate: ({ id }) => setBeds((bs) => bs.filter((b) => b.id !== id)),
  });
  const movePlant = trpc.gardenPlants.move.useMutation({
    onSuccess: (plant) => setPlants((ps) => ps.map((p) => (p.id === plant.id ? { ...p, xPct: plant.xPct, yPct: plant.yPct } : p))),
  });
  const removePlant = trpc.gardenPlants.remove.useMutation({
    onMutate: ({ id }) => setPlants((ps) => ps.filter((p) => p.id !== id)),
  });

  const addPlant = trpc.gardenPlants.add.useMutation({
    onSuccess: (plant) => {
      setPlants((p) => [...p, plant as unknown as Plant]);
      setShowLibrary(false);
      setPendingPos(null);
      setMode('view');
    },
  });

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
      plantedAt: new Date().toISOString(),
    });
  }

  function enterSetup() {
    setSetup(true);
    router.replace(`/garden/${gardenId}?setup=1`);
  }

  function exitSetup() {
    setSetup(false);
    router.replace(`/garden/${gardenId}`);
  }

  const overflowItems = [
    { label: 'Return to setup', icon: <Pencil size={14} />, onClick: enterSetup },
    {
      label: 'Rename garden',
      icon: <Pencil size={14} />,
      onClick: () => setRenameOpen(true),
    },
    'divider' as const,
    {
      label: 'Copy last season',
      icon: <Copy size={14} />,
      onClick: () => copyLast.mutate({ gardenId, fromYear: season - 1, toYear: season }),
    },
    'divider' as const,
    {
      label: 'Delete garden',
      icon: <Trash2 size={14} />,
      danger: true,
      onClick: () => setDeleteOpen(true),
    },
  ];

  return (
    <div className="min-h-screen bg-paper flex flex-col">
      <PageHeader
        title={displayName}
        backHref="/"
        right={
          <>
            <SeasonNav current={season} onChange={handleSeasonChange} />
            {!setup && <OverflowMenu items={overflowItems} />}
          </>
        }
      />

      {setup ? (
        <SetupBanner onDone={exitSetup} />
      ) : (
        <Tabs
          tabs={[
            { id: 'plants', label: 'Plants', count: plants.length },
            { id: 'map', label: 'Map' },
          ]}
          active={tab}
          onChange={(id) => setTab(id as 'plants' | 'map')}
        />
      )}

      <div className="flex-1 relative">
        {setup ? (
          <div className="p-3 relative h-full">
            <GardenCanvas
              beds={beds}
              plants={plants as unknown as Parameters<typeof GardenCanvas>[0]['plants']}
              mode={mode}
              setupMode
              onBedDrawn={(rect) => setPendingBedRect(rect)}
              onCanvasClicked={handleCanvasClicked}
              onPlantClicked={(id: string) => router.push(`/garden/${gardenId}/plant/${id}`)}
              onPlantMoved={(id, pos) => movePlant.mutate({ id, ...pos })}
              onPlantDeleted={(id) => removePlant.mutate({ id })}
              onBedMoved={(id, pos) => updateBed.mutate({ id, ...pos })}
              onBedResized={(id, rect) => updateBed.mutate({ id, ...rect })}
              onBedDeleted={(id) => deleteBed.mutate({ id })}
            />
            <div className="absolute right-5 bottom-5 flex flex-col gap-2 items-end">
              <Fab
                variant="secondary"
                label="Draw bed"
                icon={<Square size={14} />}
                onClick={() => setMode((m) => (m === 'draw-bed' ? 'view' : 'draw-bed'))}
              />
              <Fab
                variant="primary"
                label="Add plant"
                icon={<Sprout size={16} />}
                onClick={() => setMode((m) => (m === 'place-plant' ? 'view' : 'place-plant'))}
              />
            </div>
          </div>
        ) : tab === 'plants' ? (
          <PlantsList gardenId={gardenId} plants={plants} onEnterSetup={enterSetup} />
        ) : (
          <div className="p-3">
            <GardenCanvas
              beds={beds}
              plants={plants as unknown as Parameters<typeof GardenCanvas>[0]['plants']}
              mode="view"
              readOnly
              onPlantClicked={(id: string) => router.push(`/garden/${gardenId}/plant/${id}`)}
            />
          </div>
        )}
      </div>
      {showLibrary && (
        <PlantLibraryModal
          onSelect={handlePlantSelected}
          onClose={() => {
            setShowLibrary(false);
            setMode('view');
          }}
        />
      )}
      {pendingBedRect && (
        <PromptDialog
          title="Name this bed"
          initialValue=""
          saveLabel="Create"
          onCancel={() => setPendingBedRect(null)}
          onSave={(name) => {
            createBed.mutate({ gardenId, ...pendingBedRect, name: name || 'Bed' });
            setPendingBedRect(null);
          }}
        />
      )}
      {renameOpen && (
        <PromptDialog
          title="Rename garden"
          initialValue={displayName}
          onCancel={() => setRenameOpen(false)}
          onSave={(v) => { renameGarden.mutate({ id: gardenId, name: v }); setRenameOpen(false); }}
        />
      )}
      {deleteOpen && (
        <ConfirmDialog
          title="Delete garden?"
          message="This deletes the garden, its beds, and all entries permanently."
          confirmLabel="Delete garden"
          destructive
          onCancel={() => setDeleteOpen(false)}
          onConfirm={() => { deleteGarden.mutate({ id: gardenId }); setDeleteOpen(false); }}
        />
      )}
    </div>
  );
}

function SetupBanner({ onDone }: { onDone: () => void }) {
  return (
    <div className="bg-clay-soft border-b border-[#E6D2B8] px-5 py-2 flex items-center justify-between">
      <div className="flex items-center gap-2">
        <span className="text-[10px] uppercase tracking-[0.18em] font-semibold text-[#8C4A2E]">Setup</span>
        <span className="text-[13px] text-ink font-medium">Draw beds, place plants</span>
      </div>
      <Button size="sm" variant="dark" onClick={onDone}>Done</Button>
    </div>
  );
}
