import { router, publicProcedure } from '../init';

export const libraryRouter = router({
  ping: publicProcedure.query(() => 'pong'),
});
