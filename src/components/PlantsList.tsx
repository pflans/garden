'use client';
import { useRouter } from 'next/navigation';
import { Plus } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { PlantIllustration } from '@/components/PlantIllustration';
import {
  groupByReadiness,
  daysGrowing,
  daysToFirstHarvest,
  progressPercent,
  type PlantWithCycle,
} from '@/lib/plantStats';

export type ListPlant = PlantWithCycle & {
  emoji: string;
  illustrationSlug: string | null;
  bedName: string | null;
};

type Props = {
  gardenId: string;
  plants: ListPlant[];
  onEnterSetup: () => void;
};

function asDate(v: Date | string | null | undefined): Date | null {
  if (!v) return null;
  return v instanceof Date ? v : new Date(v);
}

export function PlantsList({ gardenId, plants, onEnterSetup }: Props) {
  const router = useRouter();
  const now = new Date();

  if (plants.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-10 text-center">
        <h2 className="font-serif text-2xl font-medium text-ink mb-2">No plants yet</h2>
        <p className="text-sm text-ink-2 mb-5">Set up your garden — draw beds and place plants.</p>
        <Button variant="primary" onClick={onEnterSetup}>Enter setup</Button>
      </div>
    );
  }

  const normalized = plants.map((p) => ({ ...p, plantedAt: asDate(p.plantedAt) }));
  const groups = groupByReadiness(normalized, now);

  return (
    <div className="px-4 py-3">
      {groups.ready.length > 0 && (
        <Section eyebrow="Ready soon" tone="clay">
          {groups.ready.map((p) => (
            <PlantRow
              key={p.id}
              plant={p}
              now={now}
              onClick={() => router.push(`/garden/${gardenId}/plant/${p.id}`)}
              onAdd={() => router.push(`/garden/${gardenId}/plant/${p.id}?add=1`)}
              progressTone="clay"
            />
          ))}
        </Section>
      )}
      {groups.growing.length > 0 && (
        <Section eyebrow="Growing" tone="sage">
          {groups.growing.map((p) => (
            <PlantRow
              key={p.id}
              plant={p}
              now={now}
              onClick={() => router.push(`/garden/${gardenId}/plant/${p.id}`)}
              onAdd={() => router.push(`/garden/${gardenId}/plant/${p.id}?add=1`)}
              progressTone="sage"
            />
          ))}
        </Section>
      )}
      {groups.unknown.length > 0 && (
        <Section eyebrow="Unknown cycle" tone="sage">
          {groups.unknown.map((p) => (
            <PlantRow
              key={p.id}
              plant={p}
              now={now}
              onClick={() => router.push(`/garden/${gardenId}/plant/${p.id}`)}
              onAdd={() => router.push(`/garden/${gardenId}/plant/${p.id}?add=1`)}
              progressTone="sage"
            />
          ))}
        </Section>
      )}
    </div>
  );
}

function Section({ eyebrow, tone, children }: { eyebrow: string; tone: 'sage' | 'clay'; children: React.ReactNode }) {
  const color = tone === 'clay' ? 'text-clay' : 'text-sage';
  return (
    <div className="mb-2">
      <div className={`text-[10px] uppercase tracking-[0.18em] font-semibold ${color} mb-2 px-1`}>{eyebrow}</div>
      <div className="space-y-2.5">{children}</div>
    </div>
  );
}

type RowProps = {
  plant: PlantWithCycle & { emoji: string; illustrationSlug: string | null; bedName: string | null };
  now: Date;
  onClick: () => void;
  onAdd: () => void;
  progressTone: 'sage' | 'clay';
};

function PlantRow({ plant, now, onClick, onAdd, progressTone }: RowProps) {
  const grown = daysGrowing(plant, now);
  const pct = progressPercent(plant, now);
  const remaining = daysToFirstHarvest(plant, now);
  const isCutAndCome = plant.harvestFrequencyDays != null;
  const fillClass = progressTone === 'clay' ? 'bg-clay' : 'bg-sage';

  return (
    <Card className="flex items-center gap-3 p-3" onClick={onClick} role="button">
      <div className="w-11 h-11 rounded-full bg-surface-alt flex items-center justify-center flex-shrink-0">
        <PlantIllustration slug={plant.illustrationSlug} emoji={plant.emoji} size={32} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline justify-between gap-2">
          <div className="font-serif text-base font-medium text-ink truncate">{plant.name}</div>
          {plant.bedName && <span className="text-[10px] text-muted flex-shrink-0">{plant.bedName}</span>}
        </div>
        <div className="text-[11px] text-muted truncate">
          {plant.variety}
          {isCutAndCome && ' · cut-and-come-again'}
        </div>
        {pct != null ? (
          <>
            <div className="bg-surface-alt h-1 rounded-full mt-2 mb-1.5 overflow-hidden">
              <div className={`h-full rounded-full ${fillClass}`} style={{ width: `${pct * 100}%` }} />
            </div>
            <div className="text-[11px] text-ink-2 flex justify-between">
              <span><strong className="text-ink font-semibold">{grown}</strong> days growing</span>
              <span className={progressTone === 'clay' ? 'text-[#8C4A2E] font-semibold' : 'text-sage-deep font-semibold'}>
                {isCutAndCome ? `Pick every ~${plant.harvestFrequencyDays} days` : `~${remaining} days to first fruit`}
              </span>
            </div>
          </>
        ) : (
          <div className="text-[11px] text-ink-2 mt-1.5">
            <strong className="text-ink font-semibold">{grown}</strong> days growing
          </div>
        )}
      </div>
      <button
        onClick={(e) => {
          e.stopPropagation();
          onAdd();
        }}
        className="w-8 h-8 rounded-full bg-surface-alt text-sage-deep flex items-center justify-center flex-shrink-0"
        aria-label="Add note"
      >
        <Plus size={16} />
      </button>
    </Card>
  );
}
