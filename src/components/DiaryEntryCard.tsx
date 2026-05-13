import { Button } from '@/components/ui/Button';

type Entry = { id: string; notes: string; photoUrl: string | null; entryDate: Date | string };

export function DiaryEntryCard({ entry, onDelete }: { entry: Entry; onDelete: (id: string) => void }) {
  const d = new Date(entry.entryDate);
  const dateLabel = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }).toUpperCase();

  return (
    <div className="group bg-surface rounded-2xl border border-border p-4 mb-3">
      {entry.photoUrl && (
        <img
          src={entry.photoUrl}
          alt="Garden photo"
          className="w-full rounded-xl mb-3 object-cover max-h-[280px]"
        />
      )}
      <div className="text-[10px] uppercase tracking-[0.14em] font-semibold text-clay mb-1">{dateLabel}</div>
      {entry.notes && <p className="text-[13px] font-sans text-ink leading-relaxed">{entry.notes}</p>}
      <div className="flex justify-end mt-3">
        <Button
          variant="danger"
          size="sm"
          onClick={() => onDelete(entry.id)}
          className="opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity"
        >
          Delete
        </Button>
      </div>
    </div>
  );
}
