type Entry = { id: string; notes: string; photoUrl: string | null; entryDate: Date | string };

export function DiaryEntryCard({ entry, onDelete }: { entry: Entry; onDelete: (id: string) => void }) {
  const date = new Date(entry.entryDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  return (
    <div className="bg-white rounded-xl border border-green-100 p-3 mb-3">
      {entry.photoUrl && (
        <img src={entry.photoUrl} alt="Garden photo" className="w-full rounded-lg mb-2 object-cover max-h-48" />
      )}
      {entry.notes && <p className="text-sm text-gray-800">{entry.notes}</p>}
      <div className="flex justify-between items-center mt-2">
        <span className="text-xs text-gray-400">{date}</span>
        <button onClick={() => onDelete(entry.id)} className="text-xs text-red-400 hover:text-red-600">Delete</button>
      </div>
    </div>
  );
}
