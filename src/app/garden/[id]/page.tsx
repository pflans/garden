import { db } from '@/lib/db';
import { gardens, beds, gardenPlants } from '@/lib/schema';
import { eq, and } from 'drizzle-orm';
import { notFound } from 'next/navigation';
import { GardenView } from './GardenView';

export default async function GardenPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const [garden] = await db.select().from(gardens).where(eq(gardens.id, id));
  if (!garden) notFound();

  const currentYear = new Date().getFullYear();
  const gardenBeds = await db.select().from(beds).where(eq(beds.gardenId, id));
  const plants = await db.select().from(gardenPlants).where(
    and(eq(gardenPlants.gardenId, id), eq(gardenPlants.seasonYear, currentYear))
  );

  return (
    <GardenView
      gardenId={id}
      gardenName={garden.name}
      initialBeds={gardenBeds}
      initialPlants={plants}
    />
  );
}
