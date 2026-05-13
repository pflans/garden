import { router, publicProcedure } from '../init';
import { db } from '@/lib/db';
import { plantLibrary } from '@/lib/schema';
import { z } from 'zod';
import { ilike, eq, and, asc } from 'drizzle-orm';

export const libraryRouter = router({
  search: publicProcedure
    .input(z.object({ query: z.string().default(''), category: z.string().optional() }))
    .query(async ({ input }) => {
      const conditions = [];
      if (input.query) conditions.push(ilike(plantLibrary.commonName, `%${input.query}%`));
      if (input.category) conditions.push(eq(plantLibrary.category, input.category));
      return db
        .select()
        .from(plantLibrary)
        .where(conditions.length ? and(...conditions) : undefined)
        .orderBy(plantLibrary.commonName)
        .limit(100);
    }),

  listAll: publicProcedure.query(async () => {
    return db.select().from(plantLibrary).orderBy(asc(plantLibrary.commonName));
  }),
});
