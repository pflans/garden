'use client';
import { useState, useEffect } from 'react';
import { trpc } from '@/lib/trpc/client';
import { PlantLibraryCard } from './PlantLibraryCard';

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
      <div className="fixed inset-0 bg-black/40 z-40" onClick={onClose} />
      <div className="fixed bottom-0 left-0 right-0 z-50 bg-white rounded-t-2xl max-h-[80vh] flex flex-col shadow-xl">
        <div className="p-4 border-b border-gray-100">
          <div className="flex justify-between items-center mb-3">
            <h2 className="font-bold text-lg">Choose a plant</h2>
            <button className="text-gray-400 text-2xl leading-none" onClick={onClose}>×</button>
          </div>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search plants…"
            autoFocus
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm"
          />
          <div className="flex gap-2 mt-2 text-xs">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`px-2 py-1 rounded-full ${category === cat ? 'bg-green-600 text-white' : 'bg-gray-100'}`}
              >{cat || 'all'}</button>
            ))}
          </div>
        </div>
        <div className="overflow-y-auto p-4 grid grid-cols-2 gap-2">
          {isLoading ? (
            <p className="col-span-2 text-center text-gray-400 py-4">Loading…</p>
          ) : plants.length === 0 ? (
            <p className="col-span-2 text-center text-gray-400 py-4">No plants found</p>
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
