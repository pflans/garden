import { router, publicProcedure } from '../init';
import { db } from '@/lib/db';
import { gardens, beds } from '@/lib/schema';
import { eq, desc } from 'drizzle-orm';
import { z } from 'zod';
import { lookupClimate } from '@/lib/climate';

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

  rename: publicProcedure
    .input(z.object({ id: z.string().uuid(), name: z.string().min(1).max(100) }))
    .mutation(async ({ input }) => {
      const [g] = await db.update(gardens)
        .set({ name: input.name, updatedAt: new Date() })
        .where(eq(gardens.id, input.id))
        .returning();
      return g;
    }),

  delete: publicProcedure
    .input(z.object({ id: z.string().uuid() }))
    .mutation(async ({ input }) => {
      await db.delete(gardens).where(eq(gardens.id, input.id));
    }),

  setZipcode: publicProcedure
    .input(z.object({
      id: z.string().uuid(),
      zipcode: z.string().regex(/^\d{5}$/, 'ZIP must be 5 digits'),
    }))
    .mutation(async ({ input }) => {
      const result = await lookupClimate(input.zipcode);
      const [garden] = await db.update(gardens)
        .set({
          zipcode: result.zipcode,
          latitude: result.latitude,
          longitude: result.longitude,
          elevationFt: result.elevationFt,
          lastSpringFrost: result.lastSpringFrost,
          firstFallFrost: result.firstFallFrost,
          growingSeasonDays: result.growingSeasonDays,
          climateFetchedAt: result.ok ? new Date() : null,
          updatedAt: new Date(),
        })
        .where(eq(gardens.id, input.id))
        .returning();
      return { garden, lookup: result };
    }),
});
