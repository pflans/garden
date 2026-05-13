import { notFound } from 'next/navigation';
import { DiaryView } from './DiaryView';
import { serverTrpc } from '@/lib/trpc/server';

export default async function PlantDiaryPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string; plantId: string }>;
  searchParams: Promise<{ add?: string }>;
}) {
  const { plantId } = await params;
  const sp = await searchParams;

  let plant: Awaited<ReturnType<typeof serverTrpc.gardenPlants.byId>>;
  try {
    plant = await serverTrpc.gardenPlants.byId({ id: plantId });
  } catch {
    notFound();
  }

  const entries = await serverTrpc.diary.listByPlant({ gardenPlantId: plantId });

  return <DiaryView plant={plant} initialEntries={entries} initialAdding={sp.add === '1'} />;
}
