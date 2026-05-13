import { router, publicProcedure } from '../init';
import { db } from '@/lib/db';
import { gardens, beds } from '@/lib/schema';
import { eq, desc } from 'drizzle-orm';
import { z } from 'zod';

export const gardensRouter = router({
  create: publicProcedure
    .input(z.object({ name: z.string().min(1).max(100) }))
    .mutation(async ({ input }) => {
      const [garden] = await db.insert(gardens).values(input).returning();
      return garden;
    }),

  get: publicProcedure
    .input(z.object({ id: z.string().uuid() }))
    .query(async ({ input }) => {
      const [garden] = await db.select().from(gardens).where(eq(gardens.id, input.id));
      if (!garden) throw new Error('Garden not found');
      const gardenBeds = await db.select().from(beds).where(eq(beds.gardenId, input.id));
      return { garden, beds: gardenBeds };
    }),

  listRecent: publicProcedure.query(async () => {
    return db.select().from(gardens).orderBy(desc(gardens.updatedAt)).limit(5);
  }),
});
