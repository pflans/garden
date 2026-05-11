import { router, publicProcedure } from '../init';

export const diaryRouter = router({
  ping: publicProcedure.query(() => 'pong'),
});
