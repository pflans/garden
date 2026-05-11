import { router, publicProcedure } from '../init';

export const gardenPlantsRouter = router({
  ping: publicProcedure.query(() => 'pong'),
});
