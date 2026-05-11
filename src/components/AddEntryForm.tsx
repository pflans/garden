'use client';
import { useState, useRef } from 'react';
import { trpc } from '@/lib/trpc/client';

type Props = { gardenPlantId: string; seasonYear: number; onAdded: () => void };

export function AddEntryForm({ gardenPlantId, seasonYear, onAdded }: Props) {
  const [notes, setNotes] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const getUploadUrl = trpc.diary.getPhotoUploadUrl.useMutation();
  const addEntry = trpc.diary.add.useMutation({
    onSuccess: () => { setNotes(''); setFile(null); onAdded(); },
  });

  async function submit() {
    if (!notes.trim() && !file) return;
    let photoUrl: string | undefined;
    if (file) {
      const { uploadUrl, publicUrl } = await getUploadUrl.mutateAsync({
        filename: file.name,
        contentType: file.type,
      });
      await fetch(uploadUrl, { method: 'PUT', body: file, headers: { 'Content-Type': file.type } });
      photoUrl = publicUrl;
    }
    addEntry.mutate({ gardenPlantId, notes, photoUrl, seasonYear });
  }

  const submitting = getUploadUrl.isPending || addEntry.isPending;

  return (
    <div className="bg-white rounded-xl border border-green-100 p-3 mb-4">
      <textarea
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder="How is it growing? Any problems? Yield?"
        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm resize-none h-20 mb-2"
      />
      <div className="flex items-center justify-between">
        <label className="text-xs text-green-700 cursor-pointer">
          📷 {file ? file.name : 'Add photo'}
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="sr-only"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          />
        </label>
        <button
          onClick={submit}
          disabled={submitting || (!notes.trim() && !file)}
          className="bg-green-600 text-white text-sm px-4 py-1.5 rounded-lg disabled:opacity-50"
        >
          {submitting ? 'Saving…' : 'Add Entry'}
        </button>
      </div>
      {addEntry.isError && <p className="text-red-500 text-xs mt-1">Failed to save entry.</p>}
    </div>
  );
}
