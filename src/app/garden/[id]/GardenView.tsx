'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { ListPlant } from '@/components/PlantsList';
import { Pencil, Copy, Trash2, Square, Sprout, MapPin } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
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

type Bed = { id: string; xPct: number; yPct: number; wPct: number; hPct: number; fillColor: string; name: string; widthFt: number | null; lengthFt: number | null };
export type Plant = ListPlant & {
  seasonYear: number;
  xPct: number;
  yPct: number;
  lastHarvestedAt: Date | string | null;
  bedId: string | null;
};

type GardenRecord = {
  id: string;
  name: string;
  zipcode: string | null;
  elevationFt: number | null;
  lastSpringFrost: string | null;
  firstFallFrost: string | null;
  growingSeasonDays: number | null;
  climateFetchedAt: Date | string | null;
};

type Props = {
  initialGarden: GardenRecord;
  initialBeds: Bed[];
  initialPlants: Plant[];
  initialSetup: boolean;
};

export function GardenView({ initialGarden, initialBeds, initialPlants, initialSetup }: Props) {
  const gardenId = initialGarden.id;
  const router = useRouter();
  const [displayName, setDisplayName] = useState(initialGarden.name);
  const [garden, setGarden] = useState<GardenRecord>(initialGarden);
  const [zipOpen, setZipOpen] = useState(false);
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
  const [editingBedSizeId, setEditingBedSizeId] = useState<string | null>(null);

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
  const setZipcode = trpc.gardens.setZipcode.useMutation({
    onSuccess: ({ garden: g }) => {
      setGarden((prev) => ({
        ...prev,
        zipcode: g.zipcode,
        elevationFt: g.elevationFt,
        lastSpringFrost: g.lastSpringFrost,
        firstFallFrost: g.firstFallFrost,
        growingSeasonDays: g.growingSeasonDays,
        climateFetchedAt: g.climateFetchedAt,
      }));
    },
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
    <div className="h-screen overflow-hidden bg-paper flex flex-col">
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
        <SetupBanner
          onDone={exitSetup}
          garden={garden}
          onSetLocation={() => setZipOpen(true)}
        />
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

      {garden.climateFetchedAt && !setup && (
        <ClimateStrip garden={garden} onEdit={() => setZipOpen(true)} />
      )}

      <div className="flex-1 relative min-h-0">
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
              onBedDimensionsEdit={(id) => setEditingBedSizeId(id)}
            />
            <div className="absolute right-5 bottom-5 flex flex-col gap-2 items-end">
              <Fab
                variant="secondary"
                label="Draw bed"
                icon={<Square size={14} />}
                active={mode === 'draw-bed'}
                onClick={() => setMode((m) => (m === 'draw-bed' ? 'view' : 'draw-bed'))}
              />
              <Fab
                variant="primary"
                label="Add plant"
                icon={<Sprout size={16} />}
                active={mode === 'place-plant'}
                onClick={() => setMode((m) => (m === 'place-plant' ? 'view' : 'place-plant'))}
              />
            </div>
          </div>
        ) : tab === 'plants' ? (
          <div className="h-full overflow-y-auto">
            <PlantsList gardenId={gardenId} plants={plants} onEnterSetup={enterSetup} />
          </div>
        ) : (
          <div className="p-3 h-full">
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
      {editingBedSizeId && (() => {
        const b = beds.find((x) => x.id === editingBedSizeId);
        if (!b) return null;
        return (
          <BedSizeDialog
            initialWidth={b.widthFt}
            initialLength={b.lengthFt}
            onCancel={() => setEditingBedSizeId(null)}
            onSave={(widthFt, lengthFt) => {
              updateBed.mutate({ id: b.id, widthFt, lengthFt });
              setEditingBedSizeId(null);
            }}
          />
        );
      })()}
      {zipOpen && (
        <ZipcodeDialog
          initialValue={garden.zipcode ?? ''}
          isPending={setZipcode.isPending}
          error={setZipcode.data && !setZipcode.data.lookup.ok ? setZipcode.data.lookup.message ?? null : null}
          onCancel={() => setZipOpen(false)}
          onSave={async (zipcode) => {
            const res = await setZipcode.mutateAsync({ id: gardenId, zipcode });
            if (res.lookup.ok) setZipOpen(false);
          }}
        />
      )}
    </div>
  );
}

function SetupBanner({
  onDone,
  garden,
  onSetLocation,
}: {
  onDone: () => void;
  garden: GardenRecord;
  onSetLocation: () => void;
}) {
  let pillLabel = 'Set location';
  if (garden.zipcode) {
    const bits: string[] = [`ZIP ${garden.zipcode}`];
    if (garden.elevationFt != null) bits.push(`${garden.elevationFt} ft`);
    const spring = formatFrost(garden.lastSpringFrost);
    const fall = formatFrost(garden.firstFallFrost);
    if (spring) bits.push(`last ${spring}`);
    if (fall) bits.push(`first ${fall}`);
    pillLabel = bits.join(' · ');
  }
  return (
    <div className="bg-clay-soft border-b border-[#E6D2B8] px-5 py-2 flex items-center justify-between gap-2">
      <div className="flex items-center gap-2 min-w-0 flex-shrink">
        <span className="text-[10px] uppercase tracking-[0.18em] font-semibold text-[#8C4A2E] flex-shrink-0">Setup</span>
        <button
          onClick={onSetLocation}
          className="inline-flex items-center gap-1 text-[12px] font-medium text-[#8C4A2E] bg-surface/60 hover:bg-surface px-2.5 py-1 rounded-full min-w-0"
        >
          <MapPin size={12} className="flex-shrink-0" />
          <span className="truncate">{pillLabel}</span>
        </button>
      </div>
      <Button size="sm" variant="dark" onClick={onDone}>Done</Button>
    </div>
  );
}

function formatFrost(mmdd: string | null): string | null {
  if (!mmdd) return null;
  const [m, d] = mmdd.split('-').map(Number);
  if (!m || !d) return null;
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${months[m - 1]} ${d}`;
}

function ClimateStrip({
  garden,
  onEdit,
}: {
  garden: GardenRecord;
  onEdit: () => void;
}) {
  const parts: string[] = [];
  if (garden.zipcode) parts.push(`ZIP ${garden.zipcode}`);
  if (garden.elevationFt != null) parts.push(`${garden.elevationFt} ft`);
  const spring = formatFrost(garden.lastSpringFrost);
  const fall = formatFrost(garden.firstFallFrost);
  if (spring) parts.push(`last frost ${spring}`);
  if (fall) parts.push(`first frost ${fall}`);
  if (garden.growingSeasonDays != null) parts.push(`~${garden.growingSeasonDays}-day season`);
  return (
    <div className="bg-surface-alt border-b border-border px-5 py-1.5 flex items-center justify-between gap-2">
      <span className="text-[11px] text-ink-2 truncate">{parts.join(' · ')}</span>
      <button
        onClick={onEdit}
        aria-label="Edit location"
        className="w-6 h-6 inline-flex items-center justify-center rounded-md text-ink-2 hover:bg-surface flex-shrink-0"
      >
        <Pencil size={12} />
      </button>
    </div>
  );
}

function BedSizeDialog({
  initialWidth,
  initialLength,
  onCancel,
  onSave,
}: {
  initialWidth: number | null;
  initialLength: number | null;
  onCancel: () => void;
  onSave: (widthFt: number | null, lengthFt: number | null) => void;
}) {
  const [width, setWidth] = useState(initialWidth != null ? String(initialWidth) : '');
  const [length, setLength] = useState(initialLength != null ? String(initialLength) : '');
  const w = parseFloat(width);
  const l = parseFloat(length);
  const wValid = !width || (Number.isFinite(w) && w >= 0.1 && w <= 1000);
  const lValid = !length || (Number.isFinite(l) && l >= 0.1 && l <= 1000);
  const bothEmpty = !width && !length;
  const bothFilled = !!width && !!length;
  const canSave = wValid && lValid && (bothEmpty || bothFilled);
  return (
    <div className="fixed inset-0 z-40 bg-ink/30 flex items-end sm:items-center justify-center p-4">
      <Card className="w-full max-w-sm">
        <h2 className="font-serif text-xl font-medium text-ink mb-1">Bed size</h2>
        <p className="text-[12px] text-ink-2 mb-4">Optional — leave both blank to clear.</p>
        <div className="grid grid-cols-2 gap-3 mb-4">
          <label className="block">
            <span className="block text-[12px] text-ink-2 mb-1">Width (ft)</span>
            <Input
              autoFocus
              inputMode="decimal"
              value={width}
              onChange={(e) => setWidth(e.target.value)}
              placeholder="4"
            />
          </label>
          <label className="block">
            <span className="block text-[12px] text-ink-2 mb-1">Length (ft)</span>
            <Input
              inputMode="decimal"
              value={length}
              onChange={(e) => setLength(e.target.value)}
              placeholder="8"
            />
          </label>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" className="flex-1" onClick={onCancel}>Cancel</Button>
          <Button
            variant="primary"
            className="flex-1"
            disabled={!canSave}
            onClick={() => onSave(bothEmpty ? null : w, bothEmpty ? null : l)}
          >Save</Button>
        </div>
      </Card>
    </div>
  );
}

function ZipcodeDialog({
  initialValue,
  isPending,
  error,
  onCancel,
  onSave,
}: {
  initialValue: string;
  isPending: boolean;
  error: string | null;
  onCancel: () => void;
  onSave: (zip: string) => void;
}) {
  const [value, setValue] = useState(initialValue);
  const valid = /^\d{5}$/.test(value);
  return (
    <div className="fixed inset-0 z-40 bg-ink/30 flex items-end sm:items-center justify-center p-4">
      <Card className="w-full max-w-sm">
        <h2 className="font-serif text-xl font-medium text-ink mb-1">Garden location</h2>
        <p className="text-[12px] text-ink-2 mb-4">US ZIP code — we'll pull altitude and frost dates.</p>
        <Input
          autoFocus
          inputMode="numeric"
          pattern="\d{5}"
          maxLength={5}
          value={value}
          onChange={(e) => setValue(e.target.value.replace(/\D/g, '').slice(0, 5))}
          placeholder="94110"
          className="mb-3"
        />
        {error && <p className="text-[12px] text-danger mb-3">{error}</p>}
        <div className="flex gap-2">
          <Button variant="secondary" className="flex-1" onClick={onCancel}>Cancel</Button>
          <Button
            variant="primary"
            className="flex-1"
            disabled={!valid || isPending}
            onClick={() => onSave(value)}
          >
            {isPending ? 'Fetching…' : 'Save'}
          </Button>
        </div>
      </Card>
    </div>
  );
}
