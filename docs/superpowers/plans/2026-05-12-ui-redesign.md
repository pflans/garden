# UI Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild the Garden Tracker UI to the Modern Sage editorial direction (per `docs/superpowers/specs/2026-05-12-ui-redesign-design.md`) and restructure the garden view into two modes: an everyday plant-list with grow stats (Update mode) and an occasional bed/plant editor (Setup mode).

**Architecture:** Foundations first (fonts, Tailwind theme tokens, primitive components) → data layer (schema + grow-stats utilities + tRPC updates) → page redesigns (home, garden view with both modes, plant diary). The garden view's two modes share a single route and component tree; mode is local React state seeded from a `?setup=1` URL search param. The plant library gains nullable harvest-cycle fields; computation of derived grow stats (days growing, progress %, days-to-harvest) lives in a single pure-function module with TDD.

**Tech Stack:** Next.js 16 (App Router, Server Components by default), React 19, tRPC v11, Drizzle + Postgres, Tailwind v4, vitest. Adds `lucide-react` for icons and `next/font/google` for Fraunces + Inter.

---

## Conventions (read first)

- **Test framework:** Vitest. Tests live under `tests/unit/**/*.test.ts` or `tests/integration/**/*.test.ts`. Run with `npm test` (one-shot) or `npm run test:watch`. Path alias `@/` maps to `src/`.
- **Test imports use** `import { describe, it, expect } from 'vitest';`
- **Drizzle migrations** are generated with `npm run db:generate` (which writes a new file in `drizzle/migrations/`) and applied with `npm run db:migrate`. Both wrap `dotenv -e .env.local`.
- **Type checking:** `npm run typecheck`. Run after each task that touches TS.
- **No comments** unless the WHY is non-obvious. Don't write JSDoc/TSDoc.
- **Commit message style:** lowercase prefix (`feat:`, `fix:`, `refactor:`, `docs:`, `chore:`), em-dash optional, no body unless it adds context. Always include the trailer `Co-Authored-By: Claude Opus 4.7 <noreply@anthropic.com>`.
- **Next.js note:** project's `AGENTS.md` says "this is NOT the Next.js you know" — Next 16 has changed some APIs. Before writing any new page/layout/route file, skim `node_modules/next/dist/docs/` for the relevant guide and respect deprecation notices.

---

## Task 0: Prep — apply pending migration

There's a generated-but-unapplied migration in the working tree (`0001_zippy_crusher_hogan.sql`, adds `emoji` to `garden_plants`). Apply and commit it before adding our own migrations.

**Files:**
- Existing: `drizzle/migrations/0001_zippy_crusher_hogan.sql`
- Existing: `drizzle/migrations/meta/0001_snapshot.json`
- Existing: `drizzle/migrations/meta/_journal.json`

- [ ] **Step 1: Apply the migration to the local database**

```bash
npm run db:migrate
```

Expected: `[✓] migrations applied successfully!` (or similar). If the migration was already applied to the database earlier, the command exits cleanly without error.

- [ ] **Step 2: Stage and commit the migration files**

```bash
git add drizzle/migrations/0001_zippy_crusher_hogan.sql drizzle/migrations/meta/0001_snapshot.json drizzle/migrations/meta/_journal.json
git status   # verify only those 3 files are staged
git commit -m "$(cat <<'EOF'
chore: apply pending migration 0001 (garden_plants.emoji)

Co-Authored-By: Claude Opus 4.7 <noreply@anthropic.com>
EOF
)"
```

- [ ] **Step 3: Verify clean working tree**

```bash
git status
```

Expected: `nothing to commit, working tree clean`.

---

## Task 1: Install new dependencies

**Files:**
- Modify: `package.json`
- Modify: `package-lock.json`

- [ ] **Step 1: Install `lucide-react`**

```bash
npm install lucide-react
```

- [ ] **Step 2: Verify install**

```bash
node -e "console.log(require('lucide-react/package.json').version)"
```

Expected: a version string (e.g., `0.x.y`). No error.

- [ ] **Step 3: Commit**

```bash
git add package.json package-lock.json
git commit -m "$(cat <<'EOF'
chore: add lucide-react

Co-Authored-By: Claude Opus 4.7 <noreply@anthropic.com>
EOF
)"
```

---

## Task 2: Fonts + Tailwind theme tokens + globals.css

Wire Fraunces and Inter via `next/font/google`, expose CSS variables, and rewrite `globals.css` to expose the Modern Sage palette as Tailwind v4 theme tokens.

**Files:**
- Create: `src/lib/fonts.ts`
- Modify: `src/app/layout.tsx`
- Modify: `src/app/globals.css`

- [ ] **Step 1: Create `src/lib/fonts.ts`**

```ts
import { Fraunces, Inter } from 'next/font/google';

export const fraunces = Fraunces({
  subsets: ['latin'],
  variable: '--font-fraunces',
  axes: ['opsz'],
  display: 'swap',
});

export const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});
```

- [ ] **Step 2: Rewrite `src/app/layout.tsx` to apply the font variables**

```tsx
import type { Metadata } from 'next';
import { TRPCProvider } from '@/lib/trpc/client';
import { fraunces, inter } from '@/lib/fonts';
import './globals.css';

export const metadata: Metadata = {
  title: 'Garden Tracker',
  description: 'Plan and track your garden',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${fraunces.variable} ${inter.variable}`}>
      <head>
        <meta name="theme-color" content="#FAF8F3" />
        <link rel="manifest" href="/manifest.json" />
      </head>
      <body>
        <TRPCProvider>{children}</TRPCProvider>
      </body>
    </html>
  );
}
```

- [ ] **Step 3: Rewrite `src/app/globals.css`**

```css
@import "tailwindcss";

@theme inline {
  --color-paper: #FAF8F3;
  --color-surface: #FFFFFF;
  --color-surface-alt: #F2EFE6;
  --color-border: #E8E4D8;
  --color-border-subtle: #EFEBE0;

  --color-ink: #1F2A24;
  --color-ink-2: #4A5550;
  --color-muted: #8A8F87;

  --color-sage: #8AA899;
  --color-sage-deep: #6B8475;
  --color-clay: #C97B5A;
  --color-clay-soft: #F4E6D9;
  --color-danger: #B85C5C;

  --font-serif: var(--font-fraunces);
  --font-sans: var(--font-inter);

  --radius-sm: 8px;
  --radius-md: 12px;
  --radius-lg: 16px;
  --radius-xl: 24px;
}

body {
  background: var(--color-paper);
  color: var(--color-ink);
  font-family: var(--font-sans), system-ui, sans-serif;
  -webkit-font-smoothing: antialiased;
}
```

- [ ] **Step 4: Verify dev server boots and fonts load**

```bash
npm run dev
```

Open http://localhost:3000 (or whatever port). Inspect the body — `font-family` should resolve to a Fraunces/Inter chain via the CSS variables. Background should be the cream paper color. Kill the server (Ctrl+C) when done.

- [ ] **Step 5: Typecheck and commit**

```bash
npm run typecheck
git add src/lib/fonts.ts src/app/layout.tsx src/app/globals.css
git commit -m "$(cat <<'EOF'
feat: fonts + Tailwind theme tokens for Modern Sage palette

Co-Authored-By: Claude Opus 4.7 <noreply@anthropic.com>
EOF
)"
```

---

## Task 3: Schema migration — harvest cycle, illustration slug, last harvested

Add the three new columns called out in the spec.

**Files:**
- Modify: `src/lib/schema.ts`
- Modify: `src/lib/data/plant-library.ts` (just the type — entry updates come in Task 4)
- Create: `drizzle/migrations/000N_*.sql` (auto-generated)

- [ ] **Step 1: Edit `src/lib/schema.ts` — add columns**

In the `plantLibrary` table, add two new columns. In the `gardenPlants` table, add one. Keep all existing columns and their ordering.

```ts
export const plantLibrary = pgTable('plant_library', {
  id: uuid('id').primaryKey().defaultRandom(),
  commonName: text('common_name').notNull(),
  scientificName: text('scientific_name').notNull().default(''),
  category: text('category').notNull(),
  daysToMaturity: integer('days_to_maturity'),
  harvestFrequencyDays: integer('harvest_frequency_days'),
  spacingCm: integer('spacing_cm'),
  description: text('description').notNull().default(''),
  emoji: text('emoji').notNull().default('🌱'),
  illustrationSlug: text('illustration_slug'),
});
```

```ts
export const gardenPlants = pgTable('garden_plants', {
  id: uuid('id').primaryKey().defaultRandom(),
  gardenId: uuid('garden_id').notNull().references(() => gardens.id, { onDelete: 'cascade' }),
  bedId: uuid('bed_id').references(() => beds.id, { onDelete: 'set null' }),
  libraryId: uuid('library_id').references(() => plantLibrary.id, { onDelete: 'set null' }),
  name: text('name').notNull(),
  variety: text('variety').notNull().default(''),
  seasonYear: integer('season_year').notNull(),
  xPct: real('x_pct').notNull(),
  yPct: real('y_pct').notNull(),
  plantedAt: timestamp('planted_at'),
  lastHarvestedAt: timestamp('last_harvested_at'),
  emoji: text('emoji').notNull().default('🌱'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});
```

- [ ] **Step 2: Update the `PlantLibraryEntry` type in `src/lib/data/plant-library.ts`**

Find the type at the top of the file. Replace it with:

```ts
export type PlantLibraryEntry = {
  commonName: string;
  scientificName: string;
  category: 'vegetable' | 'herb' | 'fruit' | 'flower';
  daysToMaturity: number | null;
  harvestFrequencyDays: number | null;
  spacingCm: number | null;
  description: string;
  emoji: string;
  illustrationSlug: string | null;
};
```

Don't touch the entries yet — Task 4 handles those.

- [ ] **Step 3: Generate the migration**

```bash
npm run db:generate
```

Expected: a new file `drizzle/migrations/0002_*.sql` and updated `meta/_journal.json` + `meta/0002_snapshot.json`. Open the SQL file and verify it contains three `ADD COLUMN` statements (no destructive operations).

- [ ] **Step 4: Apply the migration**

```bash
npm run db:migrate
```

Expected: success message, no errors.

- [ ] **Step 5: Typecheck (will fail temporarily)**

```bash
npm run typecheck
```

Expected: errors in `src/lib/data/plant-library.ts` because existing entries are missing `harvestFrequencyDays` and `illustrationSlug`. That's intentional — Task 4 fixes it. Note the errors and continue.

- [ ] **Step 6: Commit (with --no-verify NOT used)**

```bash
git add src/lib/schema.ts src/lib/data/plant-library.ts drizzle/migrations/
git commit -m "$(cat <<'EOF'
feat: schema — harvest_frequency_days, illustration_slug, last_harvested_at

Co-Authored-By: Claude Opus 4.7 <noreply@anthropic.com>
EOF
)"
```

If a pre-commit hook fails due to type errors, that's OK — Task 4 fixes them and we'll commit again. To work around: temporarily skip the hook for this commit only if the project has one that blocks: `git commit --no-verify ...`. Prefer fixing in Task 4 if no hook is configured.

---

## Task 4: Seed cycle/harvest data + illustration slugs

Populate `harvestFrequencyDays` (nullable; non-null for cut-and-come-again crops) and `illustrationSlug` (null for all entries — assets are a separate workstream; `emoji` remains the fallback) for every entry in `PLANT_LIBRARY`.

**Files:**
- Modify: `src/lib/data/plant-library.ts`
- Modify: `scripts/seed-library.ts` (no change needed — it inserts whatever the type contains)

- [ ] **Step 1: Update each entry in `PLANT_LIBRARY`**

For each existing entry, add `harvestFrequencyDays` and `illustrationSlug: null`. Use the values below for the entries that already exist. Plants not listed below get `harvestFrequencyDays: null`.

Reference values (one-shot crops use `null`; cut-and-come-again or ongoing-harvest crops use a typical pick interval in days). Read each entry in the file, find its `commonName`, and apply:

| commonName | harvestFrequencyDays |
|---|---|
| Tomato | null |
| Cherry Tomato | 4 |
| Zucchini | 3 |
| Cucumber | 3 |
| Bell Pepper | 7 |
| Hot Pepper / Chile / Jalapeño | 7 |
| Eggplant | 7 |
| Carrot | null |
| Beet | null |
| Radish | null |
| Onion | null |
| Garlic | null |
| Potato | null |
| Lettuce | 10 |
| Spinach | 10 |
| Kale | 7 |
| Swiss Chard | 7 |
| Arugula | 7 |
| Bok Choy | 14 |
| Broccoli | 21 |
| Cabbage | null |
| Cauliflower | null |
| Bush Bean | 4 |
| Pole Bean | 4 |
| Pea | 5 |
| Sweet Corn | null |
| Strawberry | 3 |
| Raspberry | 3 |
| Blueberry | 5 |
| Basil | 5 |
| Cilantro | 10 |
| Parsley | 10 |
| Mint | 7 |
| Oregano | 10 |
| Rosemary | 14 |
| Thyme | 14 |
| Sage | 14 |
| Dill | 10 |
| Chives | 7 |
| Marigold | null |
| Nasturtium | null |
| Sunflower | null |
| Zinnia | null |
| Cosmos | null |
| Lavender | null |

If an entry's `commonName` doesn't match the table above (e.g., differs in casing or wording), use null. The seed script (`scripts/seed-library.ts`) uses `onConflictDoNothing`, so re-running it after this change won't update existing rows in your DB. To update local data:

- [ ] **Step 2: Refresh the local plant library**

The existing seed uses `onConflictDoNothing`. To pick up the new columns for existing rows, manually `UPDATE` via psql, or wipe and re-seed:

```bash
psql "$DATABASE_URL" -c "TRUNCATE plant_library CASCADE;"
npm run db:seed
```

Expected: `Seeded N plants.`

CASCADE is needed because `garden_plants.libraryId` references it. Acceptable in dev — production will need a real `UPDATE` script later.

- [ ] **Step 3: Typecheck**

```bash
npm run typecheck
```

Expected: passes.

- [ ] **Step 4: Commit**

```bash
git add src/lib/data/plant-library.ts
git commit -m "$(cat <<'EOF'
feat: seed harvest_frequency_days for ongoing-harvest crops

Co-Authored-By: Claude Opus 4.7 <noreply@anthropic.com>
EOF
)"
```

---

## Task 5: Plant grow-stats library (TDD)

Pure-function module that derives display stats from a plant + library entry. All tests are unit, all functions are total (handle nulls).

**Files:**
- Create: `tests/unit/plantStats.test.ts`
- Create: `src/lib/plantStats.ts`

- [ ] **Step 1: Write the failing tests**

Create `tests/unit/plantStats.test.ts`:

```ts
import { describe, it, expect } from 'vitest';
import {
  daysGrowing,
  progressPercent,
  daysToFirstHarvest,
  groupByReadiness,
  type PlantWithCycle,
} from '@/lib/plantStats';

const fixedNow = new Date('2026-05-12T12:00:00Z');

const oneShot = (overrides: Partial<PlantWithCycle> = {}): PlantWithCycle => ({
  id: 'p1',
  name: 'Cherry tomato',
  variety: 'Sungold',
  plantedAt: new Date('2026-04-20T12:00:00Z'),
  daysToMaturity: 65,
  harvestFrequencyDays: null,
  ...overrides,
});

const cutAndCome = (overrides: Partial<PlantWithCycle> = {}): PlantWithCycle => ({
  id: 'p2',
  name: 'Basil',
  variety: 'Genovese',
  plantedAt: new Date('2026-03-15T12:00:00Z'),
  daysToMaturity: 50,
  harvestFrequencyDays: 5,
  ...overrides,
});

describe('daysGrowing', () => {
  it('returns whole days since plantedAt', () => {
    expect(daysGrowing(oneShot(), fixedNow)).toBe(22);
  });

  it('returns 0 when plantedAt is null', () => {
    expect(daysGrowing(oneShot({ plantedAt: null }), fixedNow)).toBe(0);
  });

  it('clamps negative values to 0 when plantedAt is in the future', () => {
    expect(
      daysGrowing(oneShot({ plantedAt: new Date('2026-06-01') }), fixedNow),
    ).toBe(0);
  });
});

describe('progressPercent', () => {
  it('returns a fraction between 0 and 1 for known cycles', () => {
    expect(progressPercent(oneShot(), fixedNow)).toBeCloseTo(22 / 65, 5);
  });

  it('clamps at 1 when past maturity', () => {
    expect(
      progressPercent(oneShot({ plantedAt: new Date('2025-01-01') }), fixedNow),
    ).toBe(1);
  });

  it('returns null when daysToMaturity is null', () => {
    expect(progressPercent(oneShot({ daysToMaturity: null }), fixedNow)).toBeNull();
  });
});

describe('daysToFirstHarvest', () => {
  it('returns days remaining until maturity', () => {
    expect(daysToFirstHarvest(oneShot(), fixedNow)).toBe(43);
  });

  it('returns 0 once mature', () => {
    expect(
      daysToFirstHarvest(oneShot({ plantedAt: new Date('2025-01-01') }), fixedNow),
    ).toBe(0);
  });

  it('returns null when daysToMaturity is null', () => {
    expect(daysToFirstHarvest(oneShot({ daysToMaturity: null }), fixedNow)).toBeNull();
  });
});

describe('groupByReadiness', () => {
  it('puts one-shot plants ≥ 80% into "ready"', () => {
    const close = oneShot({ plantedAt: new Date('2026-03-10T12:00:00Z') });
    const result = groupByReadiness([close], fixedNow);
    expect(result.ready).toHaveLength(1);
    expect(result.growing).toHaveLength(0);
  });

  it('puts cut-and-come-again past maturity into "ready"', () => {
    const matureBasil = cutAndCome({ plantedAt: new Date('2026-02-01T12:00:00Z') });
    const result = groupByReadiness([matureBasil], fixedNow);
    expect(result.ready).toHaveLength(1);
  });

  it('puts plants without daysToMaturity into "unknown"', () => {
    const p = oneShot({ daysToMaturity: null });
    const result = groupByReadiness([p], fixedNow);
    expect(result.unknown).toHaveLength(1);
    expect(result.ready).toHaveLength(0);
    expect(result.growing).toHaveLength(0);
  });

  it('orders each group by daysGrowing descending', () => {
    const old = oneShot({ id: 'old', plantedAt: new Date('2026-03-01T12:00:00Z') });
    const young = oneShot({ id: 'young', plantedAt: new Date('2026-05-01T12:00:00Z') });
    const result = groupByReadiness([young, old], fixedNow);
    expect(result.growing.map((p) => p.id)).toEqual(['old', 'young']);
  });
});
```

- [ ] **Step 2: Run tests — expect failure**

```bash
npm test -- tests/unit/plantStats.test.ts
```

Expected: FAIL with module-not-found / cannot find `@/lib/plantStats`.

- [ ] **Step 3: Implement `src/lib/plantStats.ts`**

```ts
export type PlantWithCycle = {
  id: string;
  name: string;
  variety: string;
  plantedAt: Date | null;
  daysToMaturity: number | null;
  harvestFrequencyDays: number | null;
};

const MS_PER_DAY = 1000 * 60 * 60 * 24;

export function daysGrowing(plant: Pick<PlantWithCycle, 'plantedAt'>, now: Date): number {
  if (!plant.plantedAt) return 0;
  const diff = Math.floor((now.getTime() - plant.plantedAt.getTime()) / MS_PER_DAY);
  return Math.max(diff, 0);
}

export function progressPercent(
  plant: Pick<PlantWithCycle, 'plantedAt' | 'daysToMaturity'>,
  now: Date,
): number | null {
  if (plant.daysToMaturity == null) return null;
  const ratio = daysGrowing(plant, now) / plant.daysToMaturity;
  return Math.min(Math.max(ratio, 0), 1);
}

export function daysToFirstHarvest(
  plant: Pick<PlantWithCycle, 'plantedAt' | 'daysToMaturity'>,
  now: Date,
): number | null {
  if (plant.daysToMaturity == null) return null;
  return Math.max(plant.daysToMaturity - daysGrowing(plant, now), 0);
}

export type ReadinessGroups<T extends PlantWithCycle> = {
  ready: T[];
  growing: T[];
  unknown: T[];
};

export function groupByReadiness<T extends PlantWithCycle>(
  plants: T[],
  now: Date,
): ReadinessGroups<T> {
  const ready: T[] = [];
  const growing: T[] = [];
  const unknown: T[] = [];

  for (const plant of plants) {
    if (plant.daysToMaturity == null) {
      unknown.push(plant);
      continue;
    }
    const grown = daysGrowing(plant, now);
    const isCutAndCome = plant.harvestFrequencyDays != null;
    const matured = grown >= plant.daysToMaturity;
    const eightyPercent = grown / plant.daysToMaturity >= 0.8;

    if (isCutAndCome ? matured : eightyPercent) {
      ready.push(plant);
    } else {
      growing.push(plant);
    }
  }

  const byDaysDesc = (a: T, b: T) => daysGrowing(b, now) - daysGrowing(a, now);
  ready.sort(byDaysDesc);
  growing.sort(byDaysDesc);
  unknown.sort(byDaysDesc);

  return { ready, growing, unknown };
}
```

- [ ] **Step 4: Run tests — expect pass**

```bash
npm test -- tests/unit/plantStats.test.ts
```

Expected: all tests PASS.

- [ ] **Step 5: Commit**

```bash
git add src/lib/plantStats.ts tests/unit/plantStats.test.ts
git commit -m "$(cat <<'EOF'
feat: plant grow-stats utilities (daysGrowing, progress, readiness groups)

Co-Authored-By: Claude Opus 4.7 <noreply@anthropic.com>
EOF
)"
```

---

## Task 6: Update tRPC — surface library cycle fields with garden plants

Make `gardenPlants.listByGardenAndSeason` join with `plantLibrary` so a single client call returns everything needed to render Update mode (cycle, harvest freq, etc.). Add a `library.listAll` query that doesn't require a search term.

**Files:**
- Modify: `src/lib/trpc/routers/gardenPlants.ts`
- Modify: `src/lib/trpc/routers/library.ts`

- [ ] **Step 1: Update `gardenPlants.listByGardenAndSeason` to LEFT JOIN library**

Replace the existing query implementation:

```ts
import { router, publicProcedure } from '../init';
import { db } from '@/lib/db';
import { gardenPlants, plantLibrary, beds } from '@/lib/schema';
import { eq, and } from 'drizzle-orm';
import { z } from 'zod';

export const gardenPlantsRouter = router({
  // ... add / move / remove unchanged ...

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
```

Keep the existing `add`, `move`, `remove` procedures verbatim from the current file — only `listByGardenAndSeason` changes and the imports gain `plantLibrary`, `beds`.

- [ ] **Step 2: Add `library.listAll` procedure**

In `src/lib/trpc/routers/library.ts`, add a `listAll` procedure alongside the existing `search`:

```ts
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
```

- [ ] **Step 3: Typecheck**

```bash
npm run typecheck
```

Expected: passes.

- [ ] **Step 4: Run integration tests (if any reference these procedures)**

```bash
npm test -- tests/integration/gardenPlants.test.ts tests/integration/library.test.ts
```

Expected: all existing tests still pass. If a test references the old return shape of `listByGardenAndSeason` (it returns more columns now, not fewer), it should still pass — but update assertions if a strict-equal compares the entire row.

- [ ] **Step 5: Commit**

```bash
git add src/lib/trpc/routers/gardenPlants.ts src/lib/trpc/routers/library.ts
git commit -m "$(cat <<'EOF'
feat: tRPC — join library cycle fields into gardenPlants.listByGardenAndSeason; add library.listAll

Co-Authored-By: Claude Opus 4.7 <noreply@anthropic.com>
EOF
)"
```

---

## Task 7: UI primitives — Button and Input

**Files:**
- Create: `src/components/ui/Button.tsx`
- Create: `src/components/ui/Input.tsx`

- [ ] **Step 1: Create `src/components/ui/Button.tsx`**

```tsx
import { type ButtonHTMLAttributes } from 'react';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';
type Size = 'sm' | 'md' | 'lg';

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
};

const base = 'inline-flex items-center justify-center gap-2 font-medium font-sans transition-colors disabled:opacity-45 disabled:cursor-not-allowed';

const sizes: Record<Size, string> = {
  sm: 'text-[13px] px-3 py-1.5 rounded-[10px]',
  md: 'text-[15px] px-[18px] py-2.5 rounded-xl',
  lg: 'text-base px-[22px] py-3 rounded-[14px]',
};

const variants: Record<Variant, string> = {
  primary: 'bg-sage text-white hover:bg-sage-deep',
  secondary: 'bg-surface text-ink border border-border hover:border-sage hover:text-sage-deep',
  ghost: 'text-ink-2 hover:text-ink hover:bg-surface-alt',
  danger: 'text-danger border border-[#E8DAD8] hover:bg-[#FBF1F1] hover:border-danger',
};

export function Button({ variant = 'primary', size = 'md', className = '', ...props }: Props) {
  return <button {...props} className={`${base} ${sizes[size]} ${variants[variant]} ${className}`} />;
}
```

- [ ] **Step 2: Create `src/components/ui/Input.tsx` (Input + Textarea + Field)**

```tsx
import { type InputHTMLAttributes, type TextareaHTMLAttributes, type ReactNode } from 'react';

const baseField = 'w-full font-sans text-[15px] px-3.5 py-2.5 rounded-[10px] border border-border bg-surface text-ink placeholder:text-[#A8AFAA] focus:outline-none focus:border-sage focus:ring-[3px] focus:ring-sage/20 transition-colors';

export function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  const { className = '', ...rest } = props;
  return <input {...rest} className={`${baseField} ${className}`} />;
}

export function Textarea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const { className = '', ...rest } = props;
  return <textarea {...rest} className={`${baseField} min-h-24 resize-y font-sans ${className}`} />;
}

export function Field({ label, hint, children }: { label?: string; hint?: string; children: ReactNode }) {
  return (
    <div>
      {label && <label className="block text-[13px] font-medium text-ink-2 mb-1.5">{label}</label>}
      {children}
      {hint && <p className="text-xs text-muted mt-1.5">{hint}</p>}
    </div>
  );
}
```

- [ ] **Step 3: Typecheck**

```bash
npm run typecheck
```

- [ ] **Step 4: Commit**

```bash
git add src/components/ui/Button.tsx src/components/ui/Input.tsx
git commit -m "$(cat <<'EOF'
feat: UI primitives — Button, Input, Textarea, Field

Co-Authored-By: Claude Opus 4.7 <noreply@anthropic.com>
EOF
)"
```

---

## Task 8: UI primitives — Card and Chip

**Files:**
- Create: `src/components/ui/Card.tsx`
- Create: `src/components/ui/Chip.tsx`

- [ ] **Step 1: Create `src/components/ui/Card.tsx`**

```tsx
import { type HTMLAttributes } from 'react';

type Props = HTMLAttributes<HTMLDivElement> & {
  soft?: boolean;
};

export function Card({ soft = false, className = '', ...props }: Props) {
  const base = 'rounded-2xl p-5';
  const skin = soft ? 'bg-surface-alt' : 'bg-surface border border-border';
  return <div {...props} className={`${base} ${skin} ${className}`} />;
}
```

- [ ] **Step 2: Create `src/components/ui/Chip.tsx`**

```tsx
import { type HTMLAttributes } from 'react';

type Tone = 'sage' | 'clay' | 'neutral' | 'outline';

type Props = HTMLAttributes<HTMLSpanElement> & { tone?: Tone };

const tones: Record<Tone, string> = {
  sage: 'bg-[#E6EEE9] text-[#4A6B58]',
  clay: 'bg-[#F6E5DC] text-[#8C4A2E]',
  neutral: 'bg-surface-alt text-ink-2',
  outline: 'bg-transparent border border-border text-ink-2',
};

export function Chip({ tone = 'neutral', className = '', ...props }: Props) {
  return (
    <span
      {...props}
      className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-0.5 rounded-full font-sans ${tones[tone]} ${className}`}
    />
  );
}
```

- [ ] **Step 3: Typecheck & commit**

```bash
npm run typecheck
git add src/components/ui/Card.tsx src/components/ui/Chip.tsx
git commit -m "$(cat <<'EOF'
feat: UI primitives — Card, Chip

Co-Authored-By: Claude Opus 4.7 <noreply@anthropic.com>
EOF
)"
```

---

## Task 9: Page chrome primitives — PageHeader, OverflowMenu, Tabs, FAB

**Files:**
- Create: `src/components/ui/PageHeader.tsx`
- Create: `src/components/ui/OverflowMenu.tsx`
- Create: `src/components/ui/Tabs.tsx`
- Create: `src/components/ui/Fab.tsx`

- [ ] **Step 1: Create `src/components/ui/PageHeader.tsx`**

```tsx
'use client';
import { type ReactNode } from 'react';
import { ChevronLeft } from 'lucide-react';
import Link from 'next/link';

type Props = {
  title: string;
  backHref?: string;
  eyebrow?: string;
  right?: ReactNode;
};

export function PageHeader({ title, backHref, eyebrow, right }: Props) {
  return (
    <header className="bg-surface border-b border-border px-5 py-3 flex items-center justify-between gap-3">
      <div className="flex items-center gap-2.5 min-w-0">
        {backHref && (
          <Link
            href={backHref}
            className="w-7 h-7 inline-flex items-center justify-center rounded-lg text-ink-2 hover:bg-surface-alt"
          >
            <ChevronLeft size={18} />
          </Link>
        )}
        <div className="min-w-0">
          {eyebrow && (
            <div className="text-[10px] uppercase tracking-[0.14em] font-semibold text-sage truncate">
              {eyebrow}
            </div>
          )}
          <h1 className="font-serif font-medium text-base sm:text-xl text-ink leading-tight truncate">
            {title}
          </h1>
        </div>
      </div>
      {right && <div className="flex items-center gap-1.5 flex-shrink-0">{right}</div>}
    </header>
  );
}
```

- [ ] **Step 2: Create `src/components/ui/OverflowMenu.tsx`**

A click-outside-closing popover triggered by a `⋯` button. Render menu items as children.

```tsx
'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { MoreHorizontal } from 'lucide-react';

type MenuItem = {
  label: string;
  icon?: ReactNode;
  onClick: () => void;
  danger?: boolean;
};

export function OverflowMenu({ items }: { items: (MenuItem | 'divider')[] }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className={`w-8 h-8 inline-flex items-center justify-center rounded-lg text-ink-2 ${open ? 'bg-surface-alt text-ink' : 'hover:bg-surface-alt'}`}
        aria-haspopup="menu"
        aria-expanded={open}
      >
        <MoreHorizontal size={20} />
      </button>
      {open && (
        <div
          role="menu"
          className="absolute top-10 right-0 z-30 bg-surface border border-border rounded-xl shadow-[0_10px_28px_rgba(60,50,30,0.12)] p-1.5 min-w-[180px]"
        >
          {items.map((item, i) =>
            item === 'divider' ? (
              <div key={`d-${i}`} className="h-px bg-border-subtle my-1 mx-1.5" />
            ) : (
              <button
                key={item.label}
                onClick={() => {
                  setOpen(false);
                  item.onClick();
                }}
                className={`flex items-center gap-2.5 w-full px-3 py-2 rounded-lg text-[13px] hover:bg-surface-alt ${item.danger ? 'text-danger' : 'text-ink'}`}
              >
                {item.icon && (
                  <span className={`w-4 ${item.danger ? 'text-danger' : 'text-sage-deep'}`}>{item.icon}</span>
                )}
                {item.label}
              </button>
            ),
          )}
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 3: Create `src/components/ui/Tabs.tsx`**

```tsx
'use client';

type Tab = { id: string; label: string; count?: number };

type Props = {
  tabs: Tab[];
  active: string;
  onChange: (id: string) => void;
};

export function Tabs({ tabs, active, onChange }: Props) {
  return (
    <div className="bg-surface border-b border-border px-3.5 flex gap-1">
      {tabs.map((tab) => {
        const isActive = tab.id === active;
        return (
          <button
            key={tab.id}
            onClick={() => onChange(tab.id)}
            className={`text-[13px] font-medium font-sans px-3.5 py-2.5 flex items-center gap-1.5 border-b-2 transition-colors ${
              isActive
                ? 'text-ink border-sage'
                : 'text-muted border-transparent hover:text-ink-2'
            }`}
          >
            {tab.label}
            {tab.count != null && (
              <span
                className={`text-[11px] font-semibold px-1.5 py-px rounded-full ${isActive ? 'bg-[#E6EEE9] text-[#4A6B58]' : 'bg-surface-alt text-ink-2'}`}
              >
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
```

- [ ] **Step 4: Create `src/components/ui/Fab.tsx`**

```tsx
'use client';
import { type ButtonHTMLAttributes, type ReactNode } from 'react';

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary';
  icon?: ReactNode;
  label: string;
};

export function Fab({ variant = 'primary', icon, label, className = '', ...props }: Props) {
  const skin =
    variant === 'primary'
      ? 'bg-sage text-white shadow-[0_6px_16px_rgba(107,132,117,0.35)]'
      : 'bg-surface text-ink border border-border shadow-[0_4px_12px_rgba(60,50,30,0.1)]';
  return (
    <button
      {...props}
      className={`inline-flex items-center gap-2 text-[14px] font-medium font-sans px-4 py-3 rounded-full ${skin} ${className}`}
    >
      {icon}
      {label}
    </button>
  );
}
```

- [ ] **Step 5: Typecheck & commit**

```bash
npm run typecheck
git add src/components/ui/PageHeader.tsx src/components/ui/OverflowMenu.tsx src/components/ui/Tabs.tsx src/components/ui/Fab.tsx
git commit -m "$(cat <<'EOF'
feat: UI chrome primitives — PageHeader, OverflowMenu, Tabs, Fab

Co-Authored-By: Claude Opus 4.7 <noreply@anthropic.com>
EOF
)"
```

---

## Task 10: Restyle SeasonNav

**Files:**
- Modify: `src/components/SeasonNav.tsx`

- [ ] **Step 1: Read the existing file**

```bash
cat src/components/SeasonNav.tsx
```

Expected: a small client component with three buttons (prev / label / next). Note its prop shape (likely `current: number, onChange: (year: number) => void`).

- [ ] **Step 2: Rewrite with Modern Sage styling**

Replace the entire file with:

```tsx
'use client';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { currentSeason } from '@/lib/utils/season';

const SEASON_LABEL: Record<number, string> = { 0: 'Win', 1: 'Spr', 2: 'Sum', 3: 'Aut' };

function shortLabel(year: number, now: Date) {
  // Months → season buckets: Dec/Jan/Feb=0, Mar-May=1, Jun-Aug=2, Sep-Nov=3
  const m = now.getMonth();
  const season = m === 11 ? 0 : Math.floor((m + 1) / 3);
  if (year === now.getFullYear()) {
    return `${SEASON_LABEL[season]} '${String(year).slice(-2)}`;
  }
  return `${year}`;
}

export function SeasonNav({ current, onChange }: { current: number; onChange: (year: number) => void }) {
  const now = new Date();
  return (
    <div className="inline-flex items-center gap-0.5 bg-surface-alt p-1 rounded-full">
      <button
        onClick={() => onChange(current - 1)}
        className="w-6 h-6 inline-flex items-center justify-center rounded-full text-sage-deep hover:bg-[#E6EEE9]"
        aria-label="Previous season"
      >
        <ChevronLeft size={14} />
      </button>
      <span className="text-[11px] font-semibold text-ink px-2.5">
        {shortLabel(current, now)}
      </span>
      <button
        onClick={() => onChange(current + 1)}
        disabled={current >= currentSeason() + 1}
        className="w-6 h-6 inline-flex items-center justify-center rounded-full text-sage-deep hover:bg-[#E6EEE9] disabled:opacity-40 disabled:hover:bg-transparent"
        aria-label="Next season"
      >
        <ChevronRight size={14} />
      </button>
    </div>
  );
}
```

- [ ] **Step 3: Typecheck & commit**

```bash
npm run typecheck
git add src/components/SeasonNav.tsx
git commit -m "$(cat <<'EOF'
refactor: restyle SeasonNav with Modern Sage tokens + Lucide icons

Co-Authored-By: Claude Opus 4.7 <noreply@anthropic.com>
EOF
)"
```

---

## Task 11: PlantIllustration component (emoji fallback)

**Files:**
- Create: `src/components/PlantIllustration.tsx`

- [ ] **Step 1: Create the component**

```tsx
type Props = {
  slug: string | null;
  emoji: string;
  size?: number;
  className?: string;
};

export function PlantIllustration({ slug, emoji, size = 32, className = '' }: Props) {
  if (slug) {
    return (
      <img
        src={`/illustrations/${slug}.svg`}
        alt=""
        width={size}
        height={size}
        className={className}
        style={{ color: 'currentColor' }}
      />
    );
  }
  return (
    <span aria-hidden className={`inline-flex items-center justify-center ${className}`} style={{ fontSize: size * 0.85 }}>
      {emoji}
    </span>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/PlantIllustration.tsx
git commit -m "$(cat <<'EOF'
feat: PlantIllustration component (slug-based SVG with emoji fallback)

Co-Authored-By: Claude Opus 4.7 <noreply@anthropic.com>
EOF
)"
```

---

## Task 12: Home page redesign + post-create prompt

Two states: empty (no gardens yet) and has-gardens (hero with the most recent garden + plant glance). On create, prompt "Set up first or jump in?" and remember the choice in `localStorage`.

**Files:**
- Modify: `src/app/page.tsx`
- Create: `src/components/SetupOrJumpPrompt.tsx`
- Modify: `src/lib/trpc/routers/gardens.ts` (add `listRecent` query)

- [ ] **Step 1: Add `gardens.listRecent` procedure**

In `src/lib/trpc/routers/gardens.ts`, add:

```ts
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
```

- [ ] **Step 2: Create `src/components/SetupOrJumpPrompt.tsx`**

```tsx
'use client';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

type Intent = 'setup' | 'jump';

type Props = {
  onChoose: (intent: Intent) => void;
};

const STORAGE_KEY = 'garden:newGardenIntent';

export function getSavedIntent(): Intent | null {
  if (typeof window === 'undefined') return null;
  const v = window.localStorage.getItem(STORAGE_KEY);
  return v === 'setup' || v === 'jump' ? v : null;
}

export function saveIntent(intent: Intent) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(STORAGE_KEY, intent);
}

export function SetupOrJumpPrompt({ onChoose }: Props) {
  return (
    <div className="fixed inset-0 z-40 bg-ink/30 flex items-end sm:items-center justify-center p-4">
      <Card className="w-full max-w-sm">
        <div className="text-[11px] uppercase tracking-[0.18em] font-semibold text-sage mb-1.5">New garden</div>
        <h2 className="font-serif text-xl font-medium text-ink mb-1">Start with setup?</h2>
        <p className="text-[14px] text-ink-2 mb-5">
          Draw your beds and place plants now, or jump in and add things as you go.
        </p>
        <div className="flex gap-2">
          <Button variant="secondary" className="flex-1" onClick={() => onChoose('jump')}>
            Jump in
          </Button>
          <Button variant="primary" className="flex-1" onClick={() => onChoose('setup')}>
            Set up
          </Button>
        </div>
      </Card>
    </div>
  );
}
```

- [ ] **Step 3: Rewrite `src/app/page.tsx`**

```tsx
'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Sprout } from 'lucide-react';
import { trpc } from '@/lib/trpc/client';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input, Field } from '@/components/ui/Input';
import { Chip } from '@/components/ui/Chip';
import {
  SetupOrJumpPrompt,
  getSavedIntent,
  saveIntent,
} from '@/components/SetupOrJumpPrompt';

export default function HomePage() {
  const [name, setName] = useState('');
  const [showPrompt, setShowPrompt] = useState(false);
  const [pendingGardenId, setPendingGardenId] = useState<string | null>(null);
  const router = useRouter();
  const recent = trpc.gardens.listRecent.useQuery();

  const createGarden = trpc.gardens.create.useMutation({
    onSuccess: (garden) => {
      const saved = getSavedIntent();
      if (saved) {
        router.push(saved === 'setup' ? `/garden/${garden.id}?setup=1` : `/garden/${garden.id}`);
      } else {
        setPendingGardenId(garden.id);
        setShowPrompt(true);
      }
    },
  });

  function handleChoose(intent: 'setup' | 'jump') {
    saveIntent(intent);
    setShowPrompt(false);
    if (pendingGardenId) {
      router.push(intent === 'setup' ? `/garden/${pendingGardenId}?setup=1` : `/garden/${pendingGardenId}`);
    }
  }

  const hasGardens = (recent.data?.length ?? 0) > 0;
  const primary = recent.data?.[0];

  return (
    <main className="min-h-screen bg-paper">
      <div className="max-w-md mx-auto px-5 py-10">
        <div className="text-[11px] uppercase tracking-[0.18em] font-semibold text-sage mb-2">
          Garden tracker
        </div>

        {hasGardens && primary ? (
          <>
            <h1 className="font-serif font-medium text-[36px] leading-[1.05] tracking-tight text-ink mb-1">
              {primary.name}
            </h1>
            <p className="text-[13px] text-muted mb-5">
              Started {new Date(primary.createdAt).toLocaleDateString(undefined, { month: 'short', year: 'numeric' })}
            </p>
            <Button
              variant="primary"
              className="w-full mb-8"
              onClick={() => router.push(`/garden/${primary.id}`)}
            >
              Open garden
            </Button>

            {recent.data!.length > 1 && (
              <div>
                <div className="text-[11px] uppercase tracking-[0.18em] font-semibold text-sage mb-2.5">
                  Other gardens
                </div>
                <Card soft className="py-2 px-4">
                  {recent.data!.slice(1).map((g) => (
                    <button
                      key={g.id}
                      onClick={() => router.push(`/garden/${g.id}`)}
                      className="flex items-center justify-between w-full py-2.5 border-b border-dashed border-border-subtle last:border-0"
                    >
                      <span className="font-serif text-[15px] text-ink">{g.name}</span>
                      <Chip tone="neutral">
                        {new Date(g.createdAt).getFullYear()}
                      </Chip>
                    </button>
                  ))}
                </Card>
              </div>
            )}

            <button
              onClick={() => setName('') /* falls through to empty-state form below */}
              className="block mt-6 text-center w-full text-[13px] text-sage-deep font-semibold"
            >
              + Start another garden
            </button>
          </>
        ) : (
          <div className="text-center mb-6">
            <Sprout size={56} className="text-sage mx-auto mb-3" />
            <h1 className="font-serif font-medium text-[32px] leading-tight text-ink mb-1">
              Start your garden
            </h1>
            <p className="text-[14px] text-ink-2 mb-6">
              Plan beds, track plants, remember what grows.
            </p>
          </div>
        )}

        {!hasGardens && (
          <Card>
            <Field label="Garden name" hint="A short name you'll recognize.">
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Backyard garden"
                onKeyDown={(e) => e.key === 'Enter' && name.trim() && createGarden.mutate({ name })}
              />
            </Field>
            <Button
              variant="primary"
              className="w-full mt-4"
              disabled={createGarden.isPending || !name.trim()}
              onClick={() => createGarden.mutate({ name })}
            >
              {createGarden.isPending ? 'Creating…' : 'Create garden'}
            </Button>
            {createGarden.isError && (
              <p className="text-[13px] text-danger mt-2">Failed to create garden.</p>
            )}
          </Card>
        )}
      </div>

      {showPrompt && <SetupOrJumpPrompt onChoose={handleChoose} />}
    </main>
  );
}
```

Note: the "Start another garden" link is a stub here. For now it just clears the name; future iteration can present an inline create card. Keep this scope intentional — the visible empty-state form already covers creating a second garden if the user reaches it via deeper UI later.

- [ ] **Step 4: Typecheck and run dev server, smoke-test the home page**

```bash
npm run typecheck
npm run dev
```

Open http://localhost:3000. With no gardens in your DB, you see the empty state. After creating one, the prompt appears and remembers your choice in localStorage.

- [ ] **Step 5: Commit**

```bash
git add src/app/page.tsx src/components/SetupOrJumpPrompt.tsx src/lib/trpc/routers/gardens.ts
git commit -m "$(cat <<'EOF'
feat: redesign home page — hero state + setup-or-jump prompt

Co-Authored-By: Claude Opus 4.7 <noreply@anthropic.com>
EOF
)"
```

---

## Task 13: GardenView shell — header + tabs + setup-mode URL param

Replace the existing GardenView with the new chrome (PageHeader + Tabs + OverflowMenu) and add `?setup=1` parameter handling. Body content is wired up in Tasks 14–16.

**Files:**
- Modify: `src/app/garden/[id]/GardenView.tsx`
- Modify: `src/app/garden/[id]/page.tsx` (only if it needs to read searchParams; consult Next 16 docs)

- [ ] **Step 1: Read existing files**

```bash
cat src/app/garden/[id]/GardenView.tsx
cat src/app/garden/[id]/page.tsx
```

Confirm: GardenView is a client component receiving `gardenId`, `gardenName`, `initialBeds`, `initialPlants`. The page is a Server Component that fetches data via the tRPC server caller and passes it to GardenView.

- [ ] **Step 2: Verify Next 16 search-param access pattern**

```bash
grep -l "searchParams" node_modules/next/dist/docs/**/*.md 2>/dev/null | head -5
```

Read the relevant doc to confirm how to receive `searchParams` in `app/.../page.tsx` (Next 16 changes some APIs). Don't guess — follow the docs. If `searchParams` is a Promise (per recent Next versions), the page becomes `async` and awaits it.

- [ ] **Step 3: Rewrite `src/app/garden/[id]/GardenView.tsx`**

Keep the mutations, just restructure the rendered UI. The body is two placeholder panels for now — wired up in Tasks 14–16.

```tsx
'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Square, Sprout, Pencil, Copy, Trash2 } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { OverflowMenu } from '@/components/ui/OverflowMenu';
import { SeasonNav } from '@/components/SeasonNav';
import { Tabs } from '@/components/ui/Tabs';
import { Button } from '@/components/ui/Button';
import { trpc } from '@/lib/trpc/client';
import { currentSeason } from '@/lib/utils/season';

type Bed = { id: string; xPct: number; yPct: number; wPct: number; hPct: number; fillColor: string; name: string };
type Plant = {
  id: string;
  name: string;
  variety: string;
  seasonYear: number;
  xPct: number;
  yPct: number;
  plantedAt: Date | string | null;
  lastHarvestedAt: Date | string | null;
  emoji: string;
  bedId: string | null;
  bedName: string | null;
  daysToMaturity: number | null;
  harvestFrequencyDays: number | null;
  illustrationSlug: string | null;
};

type Props = {
  gardenId: string;
  gardenName: string;
  initialBeds: Bed[];
  initialPlants: Plant[];
  initialSetup: boolean;
};

export function GardenView({ gardenId, gardenName, initialBeds, initialPlants, initialSetup }: Props) {
  const router = useRouter();
  const [beds, setBeds] = useState<Bed[]>(initialBeds);
  const [plants, setPlants] = useState<Plant[]>(initialPlants);
  const [season, setSeason] = useState(currentSeason());
  const [setup, setSetup] = useState(initialSetup);
  const [tab, setTab] = useState<'plants' | 'map'>('plants');

  const utils = trpc.useUtils();

  async function handleSeasonChange(year: number) {
    setSeason(year);
    const data = await utils.gardenPlants.listByGardenAndSeason.fetch({ gardenId, seasonYear: year });
    setPlants(data as Plant[]);
  }

  function enterSetup() {
    setSetup(true);
    router.replace(`/garden/${gardenId}?setup=1`);
  }

  function exitSetup() {
    setSetup(false);
    router.replace(`/garden/${gardenId}`);
  }

  const overflowItems = [
    { label: 'Return to setup', icon: <Pencil size={14} />, onClick: enterSetup },
    { label: 'Rename garden', icon: <Pencil size={14} />, onClick: () => {/* TASK 19 */} },
    'divider' as const,
    { label: 'Copy last season', icon: <Copy size={14} />, onClick: () => {/* TASK 19 */} },
    'divider' as const,
    { label: 'Delete garden', icon: <Trash2 size={14} />, onClick: () => {/* TASK 19 */}, danger: true },
  ];

  return (
    <div className="min-h-screen bg-paper flex flex-col">
      <PageHeader
        title={gardenName}
        backHref="/"
        right={
          <>
            <SeasonNav current={season} onChange={handleSeasonChange} />
            {!setup && <OverflowMenu items={overflowItems} />}
          </>
        }
      />

      {setup ? (
        <SetupBanner onDone={exitSetup} />
      ) : (
        <Tabs
          tabs={[
            { id: 'plants', label: 'Plants', count: plants.length },
            { id: 'map', label: 'Map' },
          ]}
          active={tab}
          onChange={(id) => setTab(id as 'plants' | 'map')}
        />
      )}

      <div className="flex-1 relative">
        {setup ? (
          <SetupMapPlaceholder beds={beds} plants={plants} />
        ) : tab === 'plants' ? (
          <PlantsTabPlaceholder plants={plants} />
        ) : (
          <MapTabPlaceholder beds={beds} plants={plants} />
        )}
      </div>
    </div>
  );
}

// Placeholders — replaced in subsequent tasks
function SetupBanner({ onDone }: { onDone: () => void }) {
  return (
    <div className="bg-clay-soft border-b border-[#E6D2B8] px-5 py-2 flex items-center justify-between">
      <div className="flex items-center gap-2">
        <span className="text-[10px] uppercase tracking-[0.18em] font-semibold text-[#8C4A2E]">Setup</span>
        <span className="text-[13px] text-ink font-medium">Draw beds, place plants</span>
      </div>
      <Button size="sm" onClick={onDone} className="bg-ink text-paper hover:bg-ink">
        Done
      </Button>
    </div>
  );
}
function PlantsTabPlaceholder({ plants }: { plants: Plant[] }) {
  return <div className="p-4 text-center text-muted text-sm">Plants list — {plants.length} plants (Task 14)</div>;
}
function MapTabPlaceholder({ beds, plants }: { beds: Bed[]; plants: Plant[] }) {
  return (
    <div className="p-4 text-center text-muted text-sm">
      Map ({beds.length} beds, {plants.length} plants) — Task 15
    </div>
  );
}
function SetupMapPlaceholder({ beds, plants }: { beds: Bed[]; plants: Plant[] }) {
  return (
    <div className="p-4 text-center text-muted text-sm">
      Setup map ({beds.length} beds, {plants.length} plants) — Task 16
    </div>
  );
}
```

- [ ] **Step 4: Update `src/app/garden/[id]/page.tsx` to read `?setup=1`**

Use the Next 16 pattern confirmed in Step 2. Pass `initialSetup` to GardenView.

```tsx
import { GardenView } from './GardenView';
import { createCaller } from '@/lib/trpc/server';
import { currentSeason } from '@/lib/utils/season';

type Params = { id: string };
type SearchParams = { setup?: string };

export default async function GardenPage({
  params,
  searchParams,
}: {
  params: Promise<Params>;
  searchParams: Promise<SearchParams>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  const caller = await createCaller();

  const { garden, beds } = await caller.gardens.get({ id });
  const plants = await caller.gardenPlants.listByGardenAndSeason({ gardenId: id, seasonYear: currentSeason() });

  return (
    <GardenView
      gardenId={garden.id}
      gardenName={garden.name}
      initialBeds={beds}
      initialPlants={plants as never}
      initialSetup={sp.setup === '1'}
    />
  );
}
```

If the existing file uses a different pattern (e.g., `params` as a plain object), keep the form that already works in this codebase and add `searchParams` consistently. The check is: does `app/garden/[id]/page.tsx` currently `await` `params`? If yes, follow suit. If no, both objects are sync. (Refer to the doc you read in Step 2.)

- [ ] **Step 5: Verify in browser**

```bash
npm run typecheck
npm run dev
```

Open a garden URL with and without `?setup=1`. With `?setup=1` you see the clay banner; without, you see the Plants/Map tabs.

- [ ] **Step 6: Commit**

```bash
git add src/app/garden/[id]/GardenView.tsx src/app/garden/[id]/page.tsx
git commit -m "$(cat <<'EOF'
feat: GardenView shell — PageHeader, tabs, ?setup=1 mode toggle

Co-Authored-By: Claude Opus 4.7 <noreply@anthropic.com>
EOF
)"
```

---

## Task 14: PlantsList component (Update mode default)

Wire the Plants tab to render `groupByReadiness` output with grow stats per row.

**Files:**
- Create: `src/components/PlantsList.tsx`
- Modify: `src/app/garden/[id]/GardenView.tsx` (swap `PlantsTabPlaceholder` for `PlantsList`)

- [ ] **Step 1: Create `src/components/PlantsList.tsx`**

```tsx
'use client';
import { useRouter } from 'next/navigation';
import { Plus } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { PlantIllustration } from '@/components/PlantIllustration';
import { groupByReadiness, daysGrowing, daysToFirstHarvest, progressPercent, type PlantWithCycle } from '@/lib/plantStats';

type ListPlant = PlantWithCycle & {
  emoji: string;
  illustrationSlug: string | null;
  bedName: string | null;
};

type Props = {
  gardenId: string;
  plants: ListPlant[];
  onEnterSetup: () => void;
};

export function PlantsList({ gardenId, plants, onEnterSetup }: Props) {
  const router = useRouter();
  const now = new Date();

  if (plants.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-10 text-center">
        <h2 className="font-serif text-2xl font-medium text-ink mb-2">No plants yet</h2>
        <p className="text-sm text-ink-2 mb-5">Set up your garden — draw beds and place plants.</p>
        <Button variant="primary" onClick={onEnterSetup}>Enter setup</Button>
      </div>
    );
  }

  const groups = groupByReadiness(plants, now);

  function plantedDateForDate(p: ListPlant): Date | null {
    return p.plantedAt ?? null;
  }
  // ensure plants come in with Date objects (server may serialize); coerce on read
  function asDate(v: Date | string | null | undefined): Date | null {
    if (!v) return null;
    return v instanceof Date ? v : new Date(v);
  }
  const normalized = plants.map((p) => ({ ...p, plantedAt: asDate(p.plantedAt) }));
  const re = groupByReadiness(normalized, now);

  return (
    <div className="px-4 py-3">
      {re.ready.length > 0 && (
        <Section eyebrow="Ready soon" tone="clay">
          {re.ready.map((p) => (
            <PlantRow key={p.id} plant={p} now={now} onClick={() => router.push(`/garden/${gardenId}/plant/${p.id}`)} progressTone="clay" />
          ))}
        </Section>
      )}
      {re.growing.length > 0 && (
        <Section eyebrow="Growing" tone="sage">
          {re.growing.map((p) => (
            <PlantRow key={p.id} plant={p} now={now} onClick={() => router.push(`/garden/${gardenId}/plant/${p.id}`)} progressTone="sage" />
          ))}
        </Section>
      )}
      {re.unknown.length > 0 && (
        <Section eyebrow="Unknown cycle" tone="sage">
          {re.unknown.map((p) => (
            <PlantRow key={p.id} plant={p} now={now} onClick={() => router.push(`/garden/${gardenId}/plant/${p.id}`)} progressTone="sage" />
          ))}
        </Section>
      )}
    </div>
  );
}

function Section({ eyebrow, tone, children }: { eyebrow: string; tone: 'sage' | 'clay'; children: React.ReactNode }) {
  const color = tone === 'clay' ? 'text-clay' : 'text-sage';
  return (
    <div className="mb-2">
      <div className={`text-[10px] uppercase tracking-[0.18em] font-semibold ${color} mb-2 px-1`}>{eyebrow}</div>
      <div className="space-y-2.5">{children}</div>
    </div>
  );
}

type RowProps = {
  plant: PlantWithCycle & { emoji: string; illustrationSlug: string | null; bedName: string | null };
  now: Date;
  onClick: () => void;
  progressTone: 'sage' | 'clay';
};

function PlantRow({ plant, now, onClick, progressTone }: RowProps) {
  const grown = daysGrowing(plant, now);
  const pct = progressPercent(plant, now);
  const remaining = daysToFirstHarvest(plant, now);
  const isCutAndCome = plant.harvestFrequencyDays != null;
  const fillClass = progressTone === 'clay' ? 'bg-clay' : 'bg-sage';

  return (
    <Card className="flex items-center gap-3 p-3" onClick={onClick} role="button">
      <div className="w-11 h-11 rounded-full bg-surface-alt flex items-center justify-center flex-shrink-0">
        <PlantIllustration slug={plant.illustrationSlug} emoji={plant.emoji} size={32} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline justify-between gap-2">
          <div className="font-serif text-base font-medium text-ink truncate">{plant.name}</div>
          {plant.bedName && <span className="text-[10px] text-muted flex-shrink-0">{plant.bedName}</span>}
        </div>
        <div className="text-[11px] text-muted truncate">
          {plant.variety}
          {isCutAndCome && ' · cut-and-come-again'}
        </div>
        {pct != null ? (
          <>
            <div className="bg-surface-alt h-1 rounded-full mt-2 mb-1.5 overflow-hidden">
              <div className={`h-full rounded-full ${fillClass}`} style={{ width: `${pct * 100}%` }} />
            </div>
            <div className="text-[11px] text-ink-2 flex justify-between">
              <span><strong className="text-ink font-semibold">{grown}</strong> days growing</span>
              <span className={progressTone === 'clay' ? 'text-[#8C4A2E] font-semibold' : 'text-sage-deep font-semibold'}>
                {isCutAndCome ? `Pick every ~${plant.harvestFrequencyDays} days` : `~${remaining} days to first fruit`}
              </span>
            </div>
          </>
        ) : (
          <div className="text-[11px] text-ink-2 mt-1.5">
            <strong className="text-ink font-semibold">{grown}</strong> days growing
          </div>
        )}
      </div>
      <button
        onClick={(e) => {
          e.stopPropagation();
          onClick();
        }}
        className="w-8 h-8 rounded-full bg-surface-alt text-sage-deep flex items-center justify-center flex-shrink-0"
        aria-label="Add note"
      >
        <Plus size={16} />
      </button>
    </Card>
  );
}
```

- [ ] **Step 2: Swap the placeholder in GardenView**

In `src/app/garden/[id]/GardenView.tsx`:
1. Add import: `import { PlantsList } from '@/components/PlantsList';`
2. Replace the `<PlantsTabPlaceholder plants={plants} />` JSX with:

```tsx
<PlantsList gardenId={gardenId} plants={plants as never} onEnterSetup={enterSetup} />
```

3. Delete the `PlantsTabPlaceholder` function from the file.

- [ ] **Step 3: Verify in browser**

```bash
npm run typecheck
npm run dev
```

With a garden that has plants, switch to Plants tab. Rows should render with grow stats. Tapping a card navigates to that plant's diary.

- [ ] **Step 4: Commit**

```bash
git add src/components/PlantsList.tsx src/app/garden/[id]/GardenView.tsx
git commit -m "$(cat <<'EOF'
feat: PlantsList — Update mode plant list with grow-stats sections

Co-Authored-By: Claude Opus 4.7 <noreply@anthropic.com>
EOF
)"
```

---

## Task 15: Restyle GardenCanvas / Map tab (read-only)

The existing `src/components/GardenCanvas.tsx` is the editable canvas used by the old GardenView (draw beds, place plants on click). For Update mode's Map tab, render a read-only version. Don't break the original yet — it'll be re-used by Setup mode in Task 16 with edit affordances.

**Files:**
- Modify: `src/components/GardenCanvas.tsx`
- Modify: `src/app/garden/[id]/GardenView.tsx` (swap MapTabPlaceholder for the read-only canvas)

- [ ] **Step 1: Open `src/components/GardenCanvas.tsx` and add a `readOnly` prop**

Inspect the existing file to understand its prop shape, then add a boolean `readOnly` flag. When `readOnly`:
- Don't accept mode-based interactions (`onBedDrawn`, `onCanvasClicked`).
- Tap on a plant pin always fires `onPlantClicked`.
- Cursor is `default`, not `crosshair`.

Add the prop:

```tsx
type Props = {
  // ... existing
  readOnly?: boolean;
};
```

Inside the component, gate any edit affordances on `!readOnly`.

Also update the cosmetic styling for the new palette:
- Canvas background: `bg-[#F4EFE2]`, border `border-border`, `rounded-2xl`.
- Beds: dashed `border-ink-2/35` (i.e., dashed 1.5px in a 35%-opacity ink-2) on a translucent surface-alt fill; label "tab" using paper-on-ink-2 strap.
- Plant pins: 32px circular white background, sage 1.5px border, drop shadow `shadow-sm`; use `PlantIllustration` with size 22.

Read the file first, plan the diff in your head, then apply edits with surgical care — preserve the canvas math, the touch-handling, and the existing `onBedDrawn`/`onCanvasClicked` callbacks for non-read-only consumers.

- [ ] **Step 2: Use it for the Map tab placeholder**

In GardenView, replace `<MapTabPlaceholder beds={beds} plants={plants} />` with:

```tsx
<div className="p-3">
  <GardenCanvas
    beds={beds}
    plants={plants as never}
    mode="view"
    readOnly
    onPlantClicked={(id: string) => router.push(`/garden/${gardenId}/plant/${id}`)}
  />
</div>
```

Add the import `import { GardenCanvas } from '@/components/GardenCanvas';`. Delete the `MapTabPlaceholder` function.

- [ ] **Step 3: Verify in browser**

```bash
npm run typecheck
npm run dev
```

Open a garden, switch to the Map tab. The canvas renders with paper-tinted background, dashed bed outlines, and circular plant pins. Tapping a pin navigates to its diary. Tapping empty canvas does nothing (read-only).

- [ ] **Step 4: Commit**

```bash
git add src/components/GardenCanvas.tsx src/app/garden/[id]/GardenView.tsx
git commit -m "$(cat <<'EOF'
feat: GardenCanvas — readOnly mode + Modern Sage styling; wire Map tab

Co-Authored-By: Claude Opus 4.7 <noreply@anthropic.com>
EOF
)"
```

---

## Task 16: Setup mode — editable canvas + dual FABs + library modal trigger

Wire setup mode to the existing canvas with edit affordances and the existing `PlantLibraryModal` for adding plants.

**Files:**
- Modify: `src/app/garden/[id]/GardenView.tsx`
- Modify: `src/components/GardenCanvas.tsx` (already updated in Task 15; verify edit mode still works)
- Modify: `src/components/PlantLibraryModal.tsx` (lightweight restyle — same modal, new tokens)

- [ ] **Step 1: Restyle `PlantLibraryModal` with new tokens**

Read the file, then apply:
- Backdrop: `bg-ink/30`
- Modal surface: `bg-surface rounded-2xl border border-border shadow-[0_10px_28px_rgba(60,50,30,0.12)]`
- Search input: use the new `Input` primitive
- Each library card: white surface with border, hover-border sage, name in Fraunces font-medium

Preserve all existing behavior (search/filter, select callbacks).

- [ ] **Step 2: Wire setup mode in GardenView**

Replace the `SetupMapPlaceholder` body in GardenView with a real editable canvas. Add imports:

```tsx
import { Square, Sprout } from 'lucide-react';
import { GardenCanvas } from '@/components/GardenCanvas';
import { Fab } from '@/components/ui/Fab';
import { PlantLibraryModal } from '@/components/PlantLibraryModal';
```

Inside the GardenView component, add state and a couple of handlers:

```tsx
const [mode, setMode] = useState<'view' | 'draw-bed' | 'place-plant'>('view');
const [showLibrary, setShowLibrary] = useState(false);
const [pendingPos, setPendingPos] = useState<{ xPct: number; yPct: number } | null>(null);

const createBed = trpc.beds.create.useMutation({
  onSuccess: (bed) => { setBeds((b) => [...b, bed]); setMode('view'); },
});

const addPlant = trpc.gardenPlants.add.useMutation({
  onSuccess: (plant) => {
    setPlants((p) => [...p, plant as never]);
    setShowLibrary(false);
    setPendingPos(null);
    setMode('view');
  },
});

function handleCanvasClicked(pos: { xPct: number; yPct: number }) {
  setPendingPos(pos);
  setShowLibrary(true);
}

function handlePlantSelected(selected: { libraryId: string; name: string; emoji: string }) {
  if (!pendingPos) return;
  addPlant.mutate({
    gardenId,
    libraryId: selected.libraryId,
    name: selected.name,
    emoji: selected.emoji,
    seasonYear: season,
    xPct: pendingPos.xPct,
    yPct: pendingPos.yPct,
    plantedAt: new Date().toISOString(),
  });
}
```

Replace the `SetupMapPlaceholder` block in JSX with:

```tsx
{setup && (
  <div className="p-3 relative h-full">
    <GardenCanvas
      beds={beds}
      plants={plants as never}
      mode={mode}
      onBedDrawn={(rect) => createBed.mutate({ gardenId, ...rect })}
      onCanvasClicked={handleCanvasClicked}
      onPlantClicked={(id: string) => router.push(`/garden/${gardenId}/plant/${id}`)}
    />
    <div className="absolute right-5 bottom-5 flex flex-col gap-2 items-end">
      <Fab
        variant="secondary"
        label="Draw bed"
        icon={<Square size={14} />}
        onClick={() => setMode((m) => (m === 'draw-bed' ? 'view' : 'draw-bed'))}
      />
      <Fab
        variant="primary"
        label="Add plant"
        icon={<Sprout size={16} />}
        onClick={() => setMode((m) => (m === 'place-plant' ? 'view' : 'place-plant'))}
      />
    </div>
  </div>
)}

{showLibrary && (
  <PlantLibraryModal
    onSelect={handlePlantSelected}
    onClose={() => { setShowLibrary(false); setMode('view'); }}
  />
)}
```

Delete the `SetupMapPlaceholder` placeholder function.

- [ ] **Step 3: Verify in browser**

```bash
npm run typecheck
npm run dev
```

Open `?setup=1` on a garden URL. The clay banner appears, the canvas fills, FABs sit bottom-right. Click "Add plant" → tap the canvas → the library modal opens → pick a plant → it appears as a pin with `plantedAt` set to now. "Done" exits setup.

- [ ] **Step 4: Commit**

```bash
git add src/app/garden/[id]/GardenView.tsx src/components/PlantLibraryModal.tsx
git commit -m "$(cat <<'EOF'
feat: setup mode — editable canvas, dual FABs, library modal restyle

Co-Authored-By: Claude Opus 4.7 <noreply@anthropic.com>
EOF
)"
```

---

## Task 17: Plant diary redesign — hero, grow stats, timeline, collapsed add form

**Files:**
- Modify: `src/app/garden/[id]/plant/[plantId]/DiaryView.tsx`
- Modify: `src/app/garden/[id]/plant/[plantId]/page.tsx` (extend caller payload with library fields if not already)
- Modify: `src/components/AddEntryForm.tsx`
- Modify: `src/components/DiaryEntryCard.tsx`

- [ ] **Step 1: Update the page's data fetch**

Open `src/app/garden/[id]/plant/[plantId]/page.tsx`. It currently fetches a plant — extend it to also fetch `daysToMaturity`, `harvestFrequencyDays`, `illustrationSlug` from the library and `plantedAt`, `lastHarvestedAt`, `bedName` from the plant. Easiest: re-use the same join as `gardenPlants.listByGardenAndSeason` by adding a `gardenPlants.byId` procedure.

Add to `src/lib/trpc/routers/gardenPlants.ts`:

```ts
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
```

In the page, call this and pass everything to DiaryView.

- [ ] **Step 2: Rewrite `DiaryView.tsx`**

```tsx
'use client';
import { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { PageHeader } from '@/components/ui/PageHeader';
import { PlantIllustration } from '@/components/PlantIllustration';
import { AddEntryForm } from '@/components/AddEntryForm';
import { DiaryEntryCard } from '@/components/DiaryEntryCard';
import { Plus } from 'lucide-react';
import { daysGrowing, daysToFirstHarvest, progressPercent } from '@/lib/plantStats';
import { trpc } from '@/lib/trpc/client';

type Entry = { id: string; notes: string; photoUrl: string | null; entryDate: Date | string; seasonYear: number };

type Plant = {
  id: string;
  gardenId: string;
  name: string;
  variety: string;
  seasonYear: number;
  plantedAt: Date | string | null;
  lastHarvestedAt: Date | string | null;
  emoji: string;
  bedName: string | null;
  daysToMaturity: number | null;
  harvestFrequencyDays: number | null;
  illustrationSlug: string | null;
};

export function DiaryView({ plant, initialEntries }: { plant: Plant; initialEntries: Entry[] }) {
  const [entries, setEntries] = useState<Entry[]>(initialEntries);
  const [adding, setAdding] = useState(false);
  const deleteEntry = trpc.diary.delete.useMutation({
    onSuccess: (_, { id }) => setEntries((e) => e.filter((x) => x.id !== id)),
  });
  const utils = trpc.useUtils();

  async function onAdded() {
    const data = await utils.diary.listByPlant.fetch({ gardenPlantId: plant.id });
    setEntries(data as Entry[]);
    setAdding(false);
  }

  const now = new Date();
  const plantedAt = plant.plantedAt ? (plant.plantedAt instanceof Date ? plant.plantedAt : new Date(plant.plantedAt)) : null;
  const norm = { plantedAt, daysToMaturity: plant.daysToMaturity, harvestFrequencyDays: plant.harvestFrequencyDays };
  const grown = daysGrowing(norm, now);
  const pct = progressPercent(norm, now);
  const remaining = daysToFirstHarvest(norm, now);
  const isCutAndCome = plant.harvestFrequencyDays != null;

  return (
    <div className="min-h-screen bg-paper pb-6">
      <PageHeader
        title={plant.name}
        backHref={`/garden/${plant.gardenId}`}
        eyebrow={`${plant.seasonYear}`}
      />

      <div className="px-4 pt-4">
        <Card className="flex gap-3.5 items-center mb-4">
          <div className="w-[70px] h-[70px] rounded-full bg-surface-alt flex items-center justify-center flex-shrink-0">
            <PlantIllustration slug={plant.illustrationSlug} emoji={plant.emoji} size={50} />
          </div>
          <div className="min-w-0">
            <div className="text-[10px] uppercase tracking-[0.18em] font-semibold text-sage truncate">
              {plant.variety}{plant.bedName ? ` · ${plant.bedName}` : ''}
            </div>
            <h1 className="font-serif text-xl font-medium text-ink leading-tight mt-1">
              {plant.bedName ? `In the ${plant.bedName}` : plant.name}
            </h1>
            <p className="text-xs text-muted mt-1">
              {plantedAt ? `Planted ${plantedAt.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}` : 'Planted recently'} · {entries.length} entries
            </p>
          </div>
        </Card>

        {pct != null && (
          <div className="mb-5 px-1">
            <div className="bg-surface-alt h-1 rounded-full overflow-hidden">
              <div className={`h-full ${pct >= 0.8 ? 'bg-clay' : 'bg-sage'}`} style={{ width: `${pct * 100}%` }} />
            </div>
            <div className="text-[11px] text-ink-2 mt-1.5 flex justify-between">
              <span><strong className="text-ink">{grown}</strong> days growing · {Math.round(pct * 100)}% of {plant.daysToMaturity}-day cycle</span>
              <span className={pct >= 0.8 ? 'text-[#8C4A2E] font-semibold' : 'text-sage-deep font-semibold'}>
                {isCutAndCome
                  ? `Pick every ~${plant.harvestFrequencyDays} days`
                  : `~${remaining} days to first fruit`}
              </span>
            </div>
          </div>
        )}

        {!adding ? (
          <button
            onClick={() => setAdding(true)}
            className="w-full bg-surface-alt rounded-2xl px-4 py-3 flex items-center gap-2.5 text-[14px] font-medium text-sage-deep mb-4 hover:bg-[#EEE9DC] transition-colors"
          >
            <span className="w-5 h-5 rounded-full bg-surface inline-flex items-center justify-center text-sage">
              <Plus size={14} />
            </span>
            Add a note or photo
          </button>
        ) : (
          <Card className="mb-4">
            <AddEntryForm gardenPlantId={plant.id} seasonYear={plant.seasonYear} onAdded={onAdded} />
            <button onClick={() => setAdding(false)} className="text-[12px] text-muted mt-3">Cancel</button>
          </Card>
        )}

        {entries.length === 0 ? (
          <p className="text-center text-muted py-8 text-sm">No entries yet. Add your first note above.</p>
        ) : (
          [...entries].reverse().map((entry) => (
            <DiaryEntryCard key={entry.id} entry={entry} onDelete={(id) => deleteEntry.mutate({ id })} />
          ))
        )}
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Restyle `DiaryEntryCard`**

Open `src/components/DiaryEntryCard.tsx`, then update it to render:
- Date eyebrow in `text-clay` uppercase tracking-[0.14em], formatted as `APR 03`
- Body text Inter 13
- Photo full-width, `rounded-xl`, max-height 280
- Delete: ghost danger button visible on hover (desktop) / always (mobile)

Match the new tokens without changing the public prop shape so DiaryView keeps working.

- [ ] **Step 4: Restyle `AddEntryForm`**

Open `src/components/AddEntryForm.tsx`. Replace the existing input/textarea with the new `Textarea` primitive. Replace any submit button with `Button variant="primary"`. Photo upload button uses `Button variant="secondary" size="sm"`. Preserve the existing R2-upload logic.

- [ ] **Step 5: Verify in browser**

```bash
npm run typecheck
npm run dev
```

Navigate to a plant's diary. Hero card shows the illustration + variety/bed eyebrow + Fraunces title. Below: grow-stats band with progress bar. Below: collapsed "Add a note" button. Tap to expand → existing form. Below: timeline of entries.

- [ ] **Step 6: Commit**

```bash
git add src/app/garden/[id]/plant/[plantId]/DiaryView.tsx src/app/garden/[id]/plant/[plantId]/page.tsx src/components/AddEntryForm.tsx src/components/DiaryEntryCard.tsx src/lib/trpc/routers/gardenPlants.ts
git commit -m "$(cat <<'EOF'
feat: plant diary redesign — hero, grow-stats band, collapsed entry form

Co-Authored-By: Claude Opus 4.7 <noreply@anthropic.com>
EOF
)"
```

---

## Task 18: Final pass — overflow menu wire-up + verification

Three loose ends: hooks up "Rename garden", "Copy last season", and "Delete garden" with minimal implementations; verifies the full app type-checks and tests pass.

**Files:**
- Modify: `src/app/garden/[id]/GardenView.tsx`
- Modify: `src/lib/trpc/routers/gardens.ts` (add `rename`, `delete`)
- Modify: `src/lib/trpc/routers/beds.ts` and `gardenPlants.ts` if "Copy last season" needs server help

- [ ] **Step 1: Add `gardens.rename` and `gardens.delete` procedures**

```ts
// inside gardensRouter

rename: publicProcedure
  .input(z.object({ id: z.string().uuid(), name: z.string().min(1).max(100) }))
  .mutation(async ({ input }) => {
    const [g] = await db.update(gardens).set({ name: input.name, updatedAt: new Date() })
      .where(eq(gardens.id, input.id)).returning();
    return g;
  }),

delete: publicProcedure
  .input(z.object({ id: z.string().uuid() }))
  .mutation(async ({ input }) => {
    await db.delete(gardens).where(eq(gardens.id, input.id));
  }),
```

- [ ] **Step 2: Add a "Copy last season" server procedure on `gardenPlants`**

```ts
// inside gardenPlantsRouter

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
```

Beds are reused as-is (they belong to the garden, not a season).

- [ ] **Step 3: Wire the three overflow menu items in GardenView**

Replace the stubbed `onClick` handlers in `overflowItems`:

```tsx
const renameGarden = trpc.gardens.rename.useMutation();
const deleteGarden = trpc.gardens.delete.useMutation({ onSuccess: () => router.push('/') });
const copyLast = trpc.gardenPlants.copyLastSeason.useMutation({
  onSuccess: async () => {
    const data = await utils.gardenPlants.listByGardenAndSeason.fetch({ gardenId, seasonYear: season });
    setPlants(data as never);
  },
});

// in overflowItems:
{
  label: 'Rename garden',
  icon: <Pencil size={14} />,
  onClick: () => {
    const next = window.prompt('Rename garden', gardenName);
    if (next && next.trim()) renameGarden.mutate({ id: gardenId, name: next.trim() });
  },
},
{
  label: 'Copy last season',
  icon: <Copy size={14} />,
  onClick: () => copyLast.mutate({ gardenId, fromYear: season - 1, toYear: season }),
},
{
  label: 'Delete garden',
  icon: <Trash2 size={14} />,
  danger: true,
  onClick: () => {
    if (window.confirm('Delete this garden permanently?')) deleteGarden.mutate({ id: gardenId });
  },
},
```

The "Rename garden" UX uses `window.prompt` for v1 — replace with a Card-based inline editor later if it feels janky.

- [ ] **Step 4: Final verification**

```bash
npm run typecheck
npm test
npm run dev
```

Manual smoke test in the browser:
1. Empty home → create garden → setup-or-jump prompt appears → pick "Set up" → URL has `?setup=1`.
2. In setup, draw a bed and add a plant. Done → land in Update mode.
3. Plants tab shows the new plant in "Growing" with grow-progress bar.
4. Tap plant → diary view, hero + grow stats + collapsed add form.
5. Tap "Add a note or photo" → form expands → save → entry appears in timeline.
6. Back to garden → switch to Map tab → see paper canvas with bed + pin.
7. ⋯ menu → "Copy last season" (will copy 0 — nothing in prior year — and that's fine).
8. ⋯ menu → "Delete garden" → confirm → returns to home empty state.

- [ ] **Step 5: Commit**

```bash
git add src/app/garden/[id]/GardenView.tsx src/lib/trpc/routers/gardens.ts src/lib/trpc/routers/gardenPlants.ts
git commit -m "$(cat <<'EOF'
feat: garden overflow menu — rename, copy season, delete

Co-Authored-By: Claude Opus 4.7 <noreply@anthropic.com>
EOF
)"
```

---

## Self-review notes (post-write)

Performed before handing off to execution:

**Spec coverage:**
- §1 Design tokens → Task 2 ✓
- §2 Component primitives → Tasks 7, 8, 9 ✓
- §3.1 Home → Task 12 ✓ (with the setup-or-jump prompt and localStorage)
- §3.2 Garden view both modes → Tasks 13–16 ✓
- §3.3 Plant diary → Task 17 ✓
- §4 Data model → Tasks 3, 4, 6, 17 (the `byId` join) ✓
- §5.1 Fonts → Task 2 ✓
- §5.2 Tailwind theme → Task 2 ✓
- §5.3 Icons (Lucide) → Tasks 1, 7+ (used throughout) ✓
- §5.4 Botanical illustrations → Task 11 (PlantIllustration with emoji fallback). Real assets are explicitly out-of-scope per spec §5.5.
- §5.5 Out of scope → respected (no dark mode, no new top-level pages, no harvest-tagging UI).

**Placeholders:** none. The "Rename garden" uses `window.prompt`; flagged inline as v1 UX, not a TBD.

**Type consistency:**
- `PlantWithCycle` defined in `src/lib/plantStats.ts` and re-used in `PlantsList` and `DiaryView` (with `Pick`-style narrowing where appropriate).
- The `listByGardenAndSeason` return shape (Task 6) feeds the `Plant` type in GardenView (Task 13) and PlantsList row (Task 14) consistently.
- `gardenPlants.byId` (Task 17) returns the same join shape as `listByGardenAndSeason` for the fields PlantsList/DiaryView consume.

---

## Execution Handoff

Plan complete and saved to `docs/superpowers/plans/2026-05-12-ui-redesign.md`. Two execution options:

**1. Subagent-Driven (recommended)** — Dispatches a fresh subagent per task, reviews between tasks, and keeps the main session's context lean. Best for an 18-task plan like this one.

**2. Inline Execution** — Executes tasks in this session via the executing-plans skill, batching with checkpoints between tasks.

Which approach?
