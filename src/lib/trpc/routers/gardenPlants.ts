import { router, publicProcedure } from '../init';
import { db } from '@/lib/db';
import { gardenPlants, plantLibrary, beds } from '@/lib/schema';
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

  byId: publicProcedure
    .input(z.object({ id: z.string().uuid() }))
    .query(async ({ input }) => {
      const [row] = await db
        .select({
          id: gardenPlants.id,
          gardenId: gardenPlants.gardenId,
          name: gardenPlants.name,
          variety: gardenPlants.variety,
          seasonYear: gardenPlants.seasonYear,
          plantedAt: gardenPlants.plantedAt,
          lastHarvestedAt: gardenPlants.lastHarvestedAt,
          emoji: gardenPlants.emoji,
          description: gardenPlants.description,
          bedId: gardenPlants.bedId,
          bedName: beds.name,
          daysToMaturity: plantLibrary.daysToMaturity,
          harvestFrequencyDays: plantLibrary.harvestFrequencyDays,
          illustrationSlug: plantLibrary.illustrationSlug,
        })
        .from(gardenPlants)
        .leftJoin(plantLibrary, eq(gardenPlants.libraryId, plantLibrary.id))
        .leftJoin(beds, eq(gardenPlants.bedId, beds.id))
        .where(eq(gardenPlants.id, input.id));
      if (!row) throw new Error('Plant not found');
      return row;
    }),

  update: publicProcedure
    .input(z.object({
      id: z.string().uuid(),
      name: z.string().min(1).max(100).optional(),
      description: z.string().max(2000).optional(),
    }))
    .mutation(async ({ input }) => {
      const { id, ...patch } = input;
      const [plant] = await db.update(gardenPlants)
        .set(patch)
        .where(eq(gardenPlants.id, id))
        .returning();
      return plant;
    }),

  // Beds are per-garden (not per-season), so cloning plants into the new
  // season preserves the same bedId references; no bed copy is needed.
  copyLastSeason: publicProcedure
    .input(z.object({ gardenId: z.string().uuid(), fromYear: z.number().int(), toYear: z.number().int() }))
    .mutation(async ({ input }) => {
      const source = await db.select().from(gardenPlants).where(
        and(eq(gardenPlants.gardenId, input.gardenId), eq(gardenPlants.seasonYear, input.fromYear)),
      );
      if (source.length === 0) return { copied: 0 };
      const cloned = source.map((p) => ({
        gardenId: p.gardenId,
        bedId: p.bedId,
        libraryId: p.libraryId,
        name: p.name,
        variety: p.variety,
        seasonYear: input.toYear,
        xPct: p.xPct,
        yPct: p.yPct,
        plantedAt: null,
        lastHarvestedAt: null,
        emoji: p.emoji,
      }));
      await db.insert(gardenPlants).values(cloned);
      return { copied: cloned.length };
    }),

  listByGardenAndSeason: publicProcedure
    .input(z.object({ gardenId: z.string().uuid(), seasonYear: z.number().int() }))
    .query(async ({ input }) => {
      const rows = await db
        .select({
          id: gardenPlants.id,
          name: gardenPlants.name,
          variety: gardenPlants.variety,
          seasonYear: gardenPlants.seasonYear,
          xPct: gardenPlants.xPct,
          yPct: gardenPlants.yPct,
          plantedAt: gardenPlants.plantedAt,
          lastHarvestedAt: gardenPlants.lastHarvestedAt,
          emoji: gardenPlants.emoji,
          bedId: gardenPlants.bedId,
          bedName: beds.name,
          libraryId: gardenPlants.libraryId,
          daysToMaturity: plantLibrary.daysToMaturity,
          harvestFrequencyDays: plantLibrary.harvestFrequencyDays,
          illustrationSlug: plantLibrary.illustrationSlug,
        })
        .from(gardenPlants)
        .leftJoin(plantLibrary, eq(gardenPlants.libraryId, plantLibrary.id))
        .leftJoin(beds, eq(gardenPlants.bedId, beds.id))
        .where(
          and(
            eq(gardenPlants.gardenId, input.gardenId),
            eq(gardenPlants.seasonYear, input.seasonYear),
          ),
        );
      return rows;
    }),
});
