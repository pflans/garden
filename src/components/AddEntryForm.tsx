'use client';
import { useState, useRef } from 'react';
import { trpc } from '@/lib/trpc/client';
import { Textarea } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

type Props = { gardenPlantId: string; seasonYear: number; onAdded: () => void };

export function AddEntryForm({ gardenPlantId, seasonYear, onAdded }: Props) {
  const [notes, setNotes] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const getUploadInfo = trpc.diary.getPhotoUploadUrl.useMutation();
  const addEntry = trpc.diary.add.useMutation({
    onSuccess: () => { setNotes(''); setFile(null); setUploadError(null); onAdded(); },
  });

  async function submit() {
    if (!notes.trim() && !file) return;
    setUploadError(null);
    let photoUrl: string | undefined;

    if (file) {
      setUploading(true);
      try {
        const info = await getUploadInfo.mutateAsync({ filename: file.name, contentType: file.type });
        if (info.mode === 'r2') {
          const resp = await fetch(info.uploadUrl, {
            method: 'PUT',
            body: file,
            headers: { 'Content-Type': file.type },
          });
          if (!resp.ok) throw new Error(`Upload failed (${resp.status})`);
          photoUrl = info.publicUrl;
        } else {
          const fd = new FormData();
          fd.append('file', file);
          const resp = await fetch(info.uploadUrl, { method: 'POST', body: fd });
          if (!resp.ok) throw new Error(`Upload failed (${resp.status})`);
          const data = await resp.json() as { publicUrl?: string; error?: string };
          if (!data.publicUrl) throw new Error(data.error || 'Upload failed');
          photoUrl = data.publicUrl;
        }
      } catch (err) {
        setUploadError(err instanceof Error ? err.message : 'Upload failed');
        setUploading(false);
        return;
      }
      setUploading(false);
    }

    addEntry.mutate({ gardenPlantId, notes, photoUrl, seasonYear });
  }

  const submitting = uploading || addEntry.isPending;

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
      {uploadError && <p className="text-danger text-xs mt-2">{uploadError}</p>}
      {addEntry.isError && <p className="text-danger text-xs mt-2">Failed to save entry.</p>}
    </div>
  );
}
