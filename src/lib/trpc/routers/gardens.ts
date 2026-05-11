import { router, publicProcedure } from '../init';

export const gardensRouter = router({
  ping: publicProcedure.query(() => 'pong'),
});
