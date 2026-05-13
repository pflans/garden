'use client';
import { useState, useRef } from 'react';
import { trpc } from '@/lib/trpc/client';
import { Textarea } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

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
    <div>
      <Textarea
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder="How is it growing? Any problems? Yield?"
        className="mb-3"
      />
      <div className="flex items-center justify-between">
        <Button
          variant="secondary"
          size="sm"
          type="button"
          onClick={() => fileRef.current?.click()}
        >
          {file ? file.name : 'Add photo'}
        </Button>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="sr-only"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
        />
        <Button
          variant="primary"
          onClick={submit}
          disabled={submitting || (!notes.trim() && !file)}
        >
          {submitting ? 'Saving…' : 'Add Entry'}
        </Button>
      </div>
      {addEntry.isError && <p className="text-danger text-xs mt-2">Failed to save entry.</p>}
    </div>
  );
}
