import { notFound } from 'next/navigation';
import { GardenView } from './GardenView';
import { serverTrpc } from '@/lib/trpc/server';
import { currentSeason } from '@/lib/utils/season';

type Params = { id: string };
type SearchParams = { setup?: string };

export default async function GardenPage({
  params,
  searchParams,
}: {
  params: Promise<Params>;
  searchParams: Promise<SearchParams>;
}) {
  const { id } = await params;
  const sp = await searchParams;

  let result: Awaited<ReturnType<typeof serverTrpc.gardens.get>>;
  try {
    result = await serverTrpc.gardens.get({ id });
  } catch {
    notFound();
  }

  const { garden, beds } = result;
  const plants = await serverTrpc.gardenPlants.listByGardenAndSeason({
    gardenId: id,
    seasonYear: currentSeason(),
  });

  return (
    <GardenView
      gardenId={garden.id}
      gardenName={garden.name}
      initialBeds={beds}
      initialPlants={plants as never}
      initialSetup={sp.setup === '1'}
    />
  );
}
