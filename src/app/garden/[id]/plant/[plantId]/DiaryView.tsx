'use client';
import { useState } from 'react';
import { DiaryEntryCard } from '@/components/DiaryEntryCard';
import { AddEntryForm } from '@/components/AddEntryForm';
import { trpc } from '@/lib/trpc/client';

type Entry = { id: string; notes: string; photoUrl: string | null; entryDate: Date | string; seasonYear: number };
type Plant = { id: string; name: string; variety: string; seasonYear: number };

export function DiaryView({ gardenId, plant, initialEntries }: {
  gardenId: string;
  plant: Plant;
  initialEntries: Entry[];
}) {
  const [entries, setEntries] = useState<Entry[]>(initialEntries);
  const deleteEntry = trpc.diary.delete.useMutation({
    onSuccess: (_, { id }) => setEntries((e) => e.filter((x) => x.id !== id)),
  });
  const utils = trpc.useUtils();

  async function onAdded() {
    const data = await utils.diary.listByPlant.fetch({ gardenPlantId: plant.id });
    setEntries(data as Entry[]);
  }

  return (
    <div className="min-h-screen bg-green-50 pb-6">
      <header className="bg-white border-b border-green-100 px-4 py-3 flex items-center gap-3">
        <a href={`/garden/${gardenId}`} className="text-green-700 text-xl">←</a>
        <div>
          <h1 className="font-bold text-green-800">{plant.name}</h1>
          <p className="text-xs text-gray-500">
            {plant.variety ? `${plant.variety} · ` : ''}{plant.seasonYear}
          </p>
        </div>
      </header>
      <div className="p-4">
        <AddEntryForm gardenPlantId={plant.id} seasonYear={plant.seasonYear} onAdded={onAdded} />
        {entries.length === 0 ? (
          <p className="text-center text-gray-400 py-8 text-sm">No entries yet. Add your first note above.</p>
        ) : (
          [...entries].reverse().map((entry) => (
            <DiaryEntryCard key={entry.id} entry={entry} onDelete={(id) => deleteEntry.mutate({ id })} />
          ))
        )}
      </div>
    </div>
  );
}
