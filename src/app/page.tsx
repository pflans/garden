'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { trpc } from '@/lib/trpc/client';

export default function HomePage() {
  const [name, setName] = useState('');
  const router = useRouter();
  const createGarden = trpc.gardens.create.useMutation({
    onSuccess: (garden) => router.push(`/garden/${garden.id}`),
  });

  return (
    <main className="min-h-screen bg-green-50 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <h1 className="text-3xl font-bold text-green-800 mb-2">🌱 Garden Tracker</h1>
        <p className="text-green-700 mb-6">Plan, log, and remember what grows.</p>
        <div className="bg-white rounded-2xl shadow p-6">
          <h2 className="text-lg font-semibold mb-4">Start a new garden</h2>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && createGarden.mutate({ name })}
            placeholder="My backyard garden"
            className="w-full border border-gray-200 rounded-lg px-3 py-2 mb-3 text-sm"
          />
          <button
            onClick={() => createGarden.mutate({ name })}
            disabled={createGarden.isPending || !name.trim()}
            className="w-full bg-green-600 text-white rounded-lg py-2 font-medium disabled:opacity-50"
          >
            {createGarden.isPending ? 'Creating…' : 'Create Garden'}
          </button>
          {createGarden.isError && (
            <p className="text-red-500 text-sm mt-2">Failed to create garden.</p>
          )}
        </div>
      </div>
    </main>
  );
}
