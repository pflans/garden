import { router, publicProcedure } from '../init';

export const bedsRouter = router({
  ping: publicProcedure.query(() => 'pong'),
});
