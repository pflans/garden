'use client';
import { useState, useEffect } from 'react';
import { trpc } from '@/lib/trpc/client';
import { PlantLibraryCard } from './PlantLibraryCard';
import { Input } from '@/components/ui/Input';

type LibraryPlant = { id: string; commonName: string; category: string; daysToMaturity: number | null; emoji: string };

type Props = {
  onSelect: (plant: { libraryId: string; name: string; emoji: string }) => void;
  onClose: () => void;
};

const CATEGORIES = ['', 'vegetable', 'herb', 'fruit', 'flower'];

export function PlantLibraryModal({ onSelect, onClose }: Props) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');

  useEffect(() => {
    const t = setTimeout(() => setDebouncedQuery(query), 250);
    return () => clearTimeout(t);
  }, [query]);

  const { data: plants = [], isLoading } = trpc.library.search.useQuery({
    query: debouncedQuery,
    category: category || undefined,
  });

  return (
    <>
      <div className="fixed inset-0 bg-ink/30 z-40" onClick={onClose} />
      <div className="fixed bottom-0 left-0 right-0 z-50 bg-surface rounded-t-2xl border border-border shadow-[0_10px_28px_rgba(60,50,30,0.12)] max-h-[80vh] flex flex-col">
        <div className="p-4 border-b border-border">
          <div className="flex justify-between items-center mb-3">
            <h2 className="font-serif font-medium text-lg text-ink">Choose a plant</h2>
            <button className="text-muted text-2xl leading-none" onClick={onClose}>×</button>
          </div>
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search plants…"
            autoFocus
          />
          <div className="flex gap-2 mt-2 text-xs">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`px-2 py-1 rounded-full ${category === cat ? 'bg-sage text-white' : 'bg-paper text-ink-2'}`}
              >{cat || 'all'}</button>
            ))}
          </div>
        </div>
        <div className="overflow-y-auto p-4 grid grid-cols-2 gap-2">
          {isLoading ? (
            <p className="col-span-2 text-center text-muted py-4">Loading…</p>
          ) : plants.length === 0 ? (
            <p className="col-span-2 text-center text-muted py-4">No plants found</p>
          ) : plants.map((plant) => (
            <PlantLibraryCard
              key={plant.id}
              plant={plant}
              onSelect={(p) => onSelect({ libraryId: p.id, name: p.commonName, emoji: p.emoji })}
            />
          ))}
        </div>
      </div>
    </>
  );
}
