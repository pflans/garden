import { db } from '@/lib/db';
import { gardenPlants, diaryEntries } from '@/lib/schema';
import { eq } from 'drizzle-orm';
import { notFound } from 'next/navigation';
import { DiaryView } from './DiaryView';

export default async function PlantDiaryPage({ params }: { params: Promise<{ id: string; plantId: string }> }) {
  const { id: gardenId, plantId } = await params;

  const [plant] = await db.select().from(gardenPlants).where(eq(gardenPlants.id, plantId));
  if (!plant) notFound();

  const entries = await db.select().from(diaryEntries)
    .where(eq(diaryEntries.gardenPlantId, plantId))
    .orderBy(diaryEntries.entryDate);

  return <DiaryView gardenId={gardenId} plant={plant} initialEntries={entries} />;
}
