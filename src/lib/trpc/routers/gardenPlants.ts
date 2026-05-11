import { router, publicProcedure } from '../init';
import { db } from '@/lib/db';
import { gardenPlants } from '@/lib/schema';
import { eq, and } from 'drizzle-orm';
import { z } from 'zod';

export const gardenPlantsRouter = router({
  add: publicProcedure
    .input(z.object({
      gardenId: z.string().uuid(),
      bedId: z.string().uuid().optional(),
      libraryId: z.string().uuid().optional(),
      name: z.string().min(1),
      emoji: z.string().default('🌱'),
      variety: z.string().default(''),
      seasonYear: z.number().int(),
      xPct: z.number().min(0).max(100),
      yPct: z.number().min(0).max(100),
      plantedAt: z.string().datetime().optional(),
    }))
    .mutation(async ({ input }) => {
      const [plant] = await db.insert(gardenPlants).values({
        ...input,
        plantedAt: input.plantedAt ? new Date(input.plantedAt) : null,
      }).returning();
      return plant;
    }),

  move: publicProcedure
    .input(z.object({ id: z.string().uuid(), xPct: z.number(), yPct: z.number() }))
    .mutation(async ({ input }) => {
      const [plant] = await db.update(gardenPlants)
        .set({ xPct: input.xPct, yPct: input.yPct })
        .where(eq(gardenPlants.id, input.id))
        .returning();
      return plant;
    }),

  remove: publicProcedure
    .input(z.object({ id: z.string().uuid() }))
    .mutation(async ({ input }) => {
      await db.delete(gardenPlants).where(eq(gardenPlants.id, input.id));
    }),

  listByGardenAndSeason: publicProcedure
    .input(z.object({ gardenId: z.string().uuid(), seasonYear: z.number().int() }))
    .query(async ({ input }) => {
      return db.select().from(gardenPlants).where(
        and(eq(gardenPlants.gardenId, input.gardenId), eq(gardenPlants.seasonYear, input.seasonYear))
      );
    }),
});
