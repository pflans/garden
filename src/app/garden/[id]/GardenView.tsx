'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Pencil, Copy, Trash2 } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { OverflowMenu } from '@/components/ui/OverflowMenu';
import { SeasonNav } from '@/components/SeasonNav';
import { Tabs } from '@/components/ui/Tabs';
import { Button } from '@/components/ui/Button';
import { trpc } from '@/lib/trpc/client';
import { currentSeason } from '@/lib/utils/season';

type Bed = { id: string; xPct: number; yPct: number; wPct: number; hPct: number; fillColor: string; name: string };
type Plant = {
  id: string;
  name: string;
  variety: string;
  seasonYear: number;
  xPct: number;
  yPct: number;
  plantedAt: Date | string | null;
  lastHarvestedAt: Date | string | null;
  emoji: string;
  bedId: string | null;
  bedName: string | null;
  daysToMaturity: number | null;
  harvestFrequencyDays: number | null;
  illustrationSlug: string | null;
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
  const [beds, setBeds] = useState<Bed[]>(initialBeds);
  const [plants, setPlants] = useState<Plant[]>(initialPlants);
  const [season, setSeason] = useState(currentSeason());
  const [setup, setSetup] = useState(initialSetup);
  const [tab, setTab] = useState<'plants' | 'map'>('plants');

  const utils = trpc.useUtils();

  async function handleSeasonChange(year: number) {
    setSeason(year);
    const data = await utils.gardenPlants.listByGardenAndSeason.fetch({ gardenId, seasonYear: year });
    setPlants(data as Plant[]);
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
    { label: 'Rename garden', icon: <Pencil size={14} />, onClick: () => {/* TASK 18 */} },
    'divider' as const,
    { label: 'Copy last season', icon: <Copy size={14} />, onClick: () => {/* TASK 18 */} },
    'divider' as const,
    { label: 'Delete garden', icon: <Trash2 size={14} />, onClick: () => {/* TASK 18 */}, danger: true },
  ];

  return (
    <div className="min-h-screen bg-paper flex flex-col">
      <PageHeader
        title={gardenName}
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
          <SetupMapPlaceholder beds={beds} plants={plants} />
        ) : tab === 'plants' ? (
          <PlantsTabPlaceholder plants={plants} />
        ) : (
          <MapTabPlaceholder beds={beds} plants={plants} />
        )}
      </div>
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
      <Button size="sm" onClick={onDone} className="bg-ink text-paper hover:bg-ink">
        Done
      </Button>
    </div>
  );
}

function PlantsTabPlaceholder({ plants }: { plants: Plant[] }) {
  return <div className="p-4 text-center text-muted text-sm">Plants list — {plants.length} plants (Task 14)</div>;
}
function MapTabPlaceholder({ beds, plants }: { beds: Bed[]; plants: Plant[] }) {
  return (
    <div className="p-4 text-center text-muted text-sm">
      Map ({beds.length} beds, {plants.length} plants) — Task 15
    </div>
  );
}
function SetupMapPlaceholder({ beds, plants }: { beds: Bed[]; plants: Plant[] }) {
  return (
    <div className="p-4 text-center text-muted text-sm">
      Setup map ({beds.length} beds, {plants.length} plants) — Task 16
    </div>
  );
}
