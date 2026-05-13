import { router, publicProcedure } from '../init';
import { db } from '@/lib/db';
import { beds } from '@/lib/schema';
import { eq } from 'drizzle-orm';
import { z } from 'zod';

const BedInput = z.object({
  gardenId: z.string().uuid(),
  name: z.string().default(''),
  xPct: z.number().min(0).max(100),
  yPct: z.number().min(0).max(100),
  wPct: z.number().min(1).max(100),
  hPct: z.number().min(1).max(100),
  fillColor: z.string().default('#86efac'),
});

export const bedsRouter = router({
  create: publicProcedure.input(BedInput).mutation(async ({ input }) => {
    const [bed] = await db.insert(beds).values(input).returning();
    return bed;
  }),

  update: publicProcedure
    .input(z.object({
      id: z.string().uuid(),
      name: z.string().optional(),
      xPct: z.number().min(0).max(100).optional(),
      yPct: z.number().min(0).max(100).optional(),
      wPct: z.number().min(1).max(100).optional(),
      hPct: z.number().min(1).max(100).optional(),
      widthFt: z.number().min(0.1).max(1000).nullable().optional(),
      lengthFt: z.number().min(0.1).max(1000).nullable().optional(),
    }))
    .mutation(async ({ input }) => {
      const { id, ...rest } = input;
      const [bed] = await db.update(beds).set(rest).where(eq(beds.id, id)).returning();
      return bed;
    }),

  delete: publicProcedure
    .input(z.object({ id: z.string().uuid() }))
    .mutation(async ({ input }) => {
      await db.delete(beds).where(eq(beds.id, input.id));
    }),
});
