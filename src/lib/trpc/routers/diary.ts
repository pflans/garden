import { router, publicProcedure } from '../init';
import { db } from '@/lib/db';
import { diaryEntries } from '@/lib/schema';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { isR2Configured, getUploadUrl, getPublicUrl } from '@/lib/r2';
import { randomUUID } from 'crypto';

export const diaryRouter = router({
  listByPlant: publicProcedure
    .input(z.object({ gardenPlantId: z.string().uuid() }))
    .query(async ({ input }) => {
      return db.select().from(diaryEntries)
        .where(eq(diaryEntries.gardenPlantId, input.gardenPlantId))
        .orderBy(diaryEntries.entryDate);
    }),

  add: publicProcedure
    .input(z.object({
      gardenPlantId: z.string().uuid(),
      notes: z.string().default(''),
      photoUrl: z.string().optional(),
      seasonYear: z.number().int(),
    }))
    .mutation(async ({ input }) => {
      if (!input.notes.trim() && !input.photoUrl) throw new Error('Entry needs notes or a photo');
      const [entry] = await db.insert(diaryEntries).values(input).returning();
      return entry;
    }),

  delete: publicProcedure
    .input(z.object({ id: z.string().uuid() }))
    .mutation(async ({ input }) => {
      await db.delete(diaryEntries).where(eq(diaryEntries.id, input.id));
    }),

  getPhotoUploadUrl: publicProcedure
    .input(z.object({ filename: z.string(), contentType: z.string() }))
    .mutation(async ({ input }) => {
      if (!isR2Configured()) {
        return { mode: 'local' as const, uploadUrl: '/api/upload-local' };
      }
      const ext = input.filename.split('.').pop();
      const key = `diary/${randomUUID()}.${ext}`;
      return {
        mode: 'r2' as const,
        uploadUrl: await getUploadUrl(key, input.contentType),
        publicUrl: getPublicUrl(key),
      };
    }),
});
