import { router } from './init';
import { gardensRouter } from './routers/gardens';
import { bedsRouter } from './routers/beds';
import { gardenPlantsRouter } from './routers/gardenPlants';
import { diaryRouter } from './routers/diary';
import { libraryRouter } from './routers/library';

export const appRouter = router({
  gardens: gardensRouter,
  beds: bedsRouter,
  gardenPlants: gardenPlantsRouter,
  diary: diaryRouter,
  library: libraryRouter,
});

export type AppRouter = typeof appRouter;
