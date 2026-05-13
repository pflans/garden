'use client';
import { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { PageHeader } from '@/components/ui/PageHeader';
import { PlantIllustration } from '@/components/PlantIllustration';
import { AddEntryForm } from '@/components/AddEntryForm';
import { DiaryEntryCard } from '@/components/DiaryEntryCard';
import { Plus, Pencil } from 'lucide-react';
import { daysGrowing, daysToFirstHarvest, progressPercent } from '@/lib/plantStats';
import { asDate } from '@/lib/dateUtils';
import { trpc } from '@/lib/trpc/client';
import { PromptDialog } from '@/components/ui/PromptDialog';
import { Textarea } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

type Entry = { id: string; notes: string; photoUrl: string | null; entryDate: Date | string; seasonYear: number };

type Plant = {
  id: string;
  gardenId: string;
  name: string;
  variety: string;
  seasonYear: number;
  plantedAt: Date | string | null;
  lastHarvestedAt: Date | string | null;
  emoji: string;
  description: string;
  bedName: string | null;
  daysToMaturity: number | null;
  harvestFrequencyDays: number | null;
  illustrationSlug: string | null;
};

export function DiaryView({ plant, initialEntries, initialAdding = false }: { plant: Plant; initialEntries: Entry[]; initialAdding?: boolean }) {
  const [entries, setEntries] = useState<Entry[]>(initialEntries);
  const [adding, setAdding] = useState(initialAdding);
  const [name, setName] = useState(plant.name);
  const [description, setDescription] = useState(plant.description ?? '');
  const [renameOpen, setRenameOpen] = useState(false);
  const [descOpen, setDescOpen] = useState(false);
  const deleteEntry = trpc.diary.delete.useMutation({
    onSuccess: (_, { id }) => setEntries((e) => e.filter((x) => x.id !== id)),
  });
  const updatePlant = trpc.gardenPlants.update.useMutation();
  const utils = trpc.useUtils();

  async function onAdded() {
    const data = await utils.diary.listByPlant.fetch({ gardenPlantId: plant.id });
    setEntries(data as Entry[]);
    setAdding(false);
  }

  const now = new Date();
  const plantedAt = asDate(plant.plantedAt);
  const lastHarvestedAt = asDate(plant.lastHarvestedAt);
  const norm = {
    plantedAt,
    daysToMaturity: plant.daysToMaturity,
    harvestFrequencyDays: plant.harvestFrequencyDays,
  };
  const grown = daysGrowing(norm, now);
  const pct = progressPercent(norm, now);
  const remaining = daysToFirstHarvest(norm, now);
  const isCutAndCome = plant.harvestFrequencyDays != null;

  return (
    <div className="min-h-screen bg-paper pb-6">
      <PageHeader
        backHref={`/garden/${plant.gardenId}`}
        eyebrow={`${plant.seasonYear}`}
      />

      <div className="px-4 pt-4">
        <Card className="flex gap-3.5 items-center mb-4">
          <div className="w-[70px] h-[70px] rounded-full bg-surface-alt flex items-center justify-center flex-shrink-0">
            <PlantIllustration slug={plant.illustrationSlug} emoji={plant.emoji} size={50} />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[10px] uppercase tracking-[0.18em] font-semibold text-sage truncate">
              {plant.variety}{plant.bedName ? ` · ${plant.bedName}` : ''}
            </div>
            <div className="flex items-center gap-2 mt-1">
              <h1 className="font-serif text-xl font-medium text-ink leading-tight truncate min-w-0">
                {plant.bedName ? `In the ${plant.bedName}` : name}
              </h1>
              <button
                onClick={() => setRenameOpen(true)}
                aria-label="Rename plant"
                className="w-7 h-7 inline-flex items-center justify-center rounded-lg text-ink-2 hover:bg-surface-alt flex-shrink-0"
              >
                <Pencil size={14} />
              </button>
            </div>
            <p className="text-xs text-muted mt-1">
              {plantedAt ? `Planted ${plantedAt.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}` : 'Planted recently'} · {entries.length} entries
            </p>
          </div>
        </Card>

        {pct != null && (
          <div className="mb-5 px-1">
            <div className="bg-surface-alt h-1 rounded-full overflow-hidden">
              <div className={`h-full ${pct >= 0.8 ? 'bg-clay' : 'bg-sage'}`} style={{ width: `${pct * 100}%` }} />
            </div>
            <div className="text-[11px] text-ink-2 mt-1.5 flex justify-between">
              <span><strong className="text-ink">{grown}</strong> days growing · {Math.round(pct * 100)}% of {plant.daysToMaturity}-day cycle</span>
              <span className={pct >= 0.8 ? 'text-[#8C4A2E] font-semibold' : 'text-sage-deep font-semibold'}>
                {isCutAndCome
                  ? `Pick every ~${plant.harvestFrequencyDays} days${lastHarvestedAt ? ` · last picked ${lastHarvestedAt.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}` : ''}`
                  : `~${remaining} days to first fruit`}
              </span>
            </div>
          </div>
        )}

        {description ? (
          <button
            onClick={() => setDescOpen(true)}
            className="w-full text-left bg-surface-alt rounded-2xl px-4 py-3 mb-4 flex items-start gap-2.5 hover:bg-[#EEE9DC] transition-colors"
          >
            <span className="flex-1 text-[13px] text-ink whitespace-pre-line">{description}</span>
            <Pencil size={14} className="text-ink-2 mt-0.5 flex-shrink-0" />
          </button>
        ) : (
          <button
            onClick={() => setDescOpen(true)}
            className="w-full bg-surface-alt rounded-2xl px-4 py-3 flex items-center gap-2.5 text-[14px] font-medium text-sage-deep mb-4 hover:bg-[#EEE9DC] transition-colors"
          >
            <span className="w-5 h-5 rounded-full bg-surface inline-flex items-center justify-center text-sage">
              <Plus size={14} />
            </span>
            Add a description
          </button>
        )}

        {!adding ? (
          <button
            onClick={() => setAdding(true)}
            className="w-full bg-surface-alt rounded-2xl px-4 py-3 flex items-center gap-2.5 text-[14px] font-medium text-sage-deep mb-4 hover:bg-[#EEE9DC] transition-colors"
          >
            <span className="w-5 h-5 rounded-full bg-surface inline-flex items-center justify-center text-sage">
              <Plus size={14} />
            </span>
            Add a note or photo
          </button>
        ) : (
          <Card className="mb-4">
            <AddEntryForm gardenPlantId={plant.id} seasonYear={plant.seasonYear} onAdded={onAdded} />
            <button onClick={() => setAdding(false)} className="text-[12px] text-muted mt-3">Cancel</button>
          </Card>
        )}

        {entries.length === 0 ? (
          <p className="text-center text-muted py-8 text-sm">No entries yet. Add your first note above.</p>
        ) : (
          [...entries].reverse().map((entry) => (
            <DiaryEntryCard key={entry.id} entry={entry} onDelete={(id) => deleteEntry.mutate({ id })} />
          ))
        )}
      </div>

      {renameOpen && (
        <PromptDialog
          title="Rename plant"
          initialValue={name}
          onCancel={() => setRenameOpen(false)}
          onSave={(value) => {
            setName(value);
            updatePlant.mutate({ id: plant.id, name: value });
            setRenameOpen(false);
          }}
        />
      )}

      {descOpen && (
        <DescriptionDialog
          initialValue={description}
          onCancel={() => setDescOpen(false)}
          onSave={(value) => {
            setDescription(value);
            updatePlant.mutate({ id: plant.id, description: value });
            setDescOpen(false);
          }}
        />
      )}
    </div>
  );
}

function DescriptionDialog({
  initialValue,
  onCancel,
  onSave,
}: {
  initialValue: string;
  onCancel: () => void;
  onSave: (value: string) => void;
}) {
  const [value, setValue] = useState(initialValue);
  return (
    <div className="fixed inset-0 z-40 bg-ink/30 flex items-end sm:items-center justify-center p-4">
      <Card className="w-full max-w-sm">
        <h2 className="font-serif text-xl font-medium text-ink mb-4">Description</h2>
        <Textarea
          autoFocus
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Notes about this plant — variety, where you got it, sun preference…"
          rows={5}
          className="mb-4"
        />
        <div className="flex gap-2">
          <Button variant="secondary" className="flex-1" onClick={onCancel}>Cancel</Button>
          <Button variant="primary" className="flex-1" onClick={() => onSave(value.trim())}>Save</Button>
        </div>
      </Card>
    </div>
  );
}
