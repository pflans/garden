# Garden app UI redesign — design spec

**Date:** 2026-05-12
**Status:** Approved design, ready for implementation planning
**Direction:** Modern Sage editorial (botanical editorial vibe, modern execution)

## Overview

The current UI is functional but generic: stock Tailwind greens, Arial fallback, emoji-driven nav, a "Create garden" form as the home page, and a single garden view that lumps everyday updates and one-time setup into the same toolbar.

This redesign rebuilds the visual layer and rethinks the everyday flow:

- **Visual:** botanical editorial — cream paper, sage as the primary, modern serif headings (Fraunces) over a clean sans body (Inter), botanical line illustrations replacing emoji.
- **Behavioral:** the garden splits into two modes — **Update mode** (default, optimized for daily notes/photos with grow stats) and **Setup mode** (occasional, for drawing beds and placing plants).
- **Data:** the plant library gains grow-cycle fields so the UI can show "X days growing · ready in ~Y days" and surface harvest cadence.

Light mode only. Phone-first; desktop adapts but is secondary. Three pages stay (home, garden, plant diary); no new top-level routes.

## 1. Design tokens

### 1.1 Palette

| Token | Hex | Use |
|---|---|---|
| `paper` | `#FAF8F3` | App background |
| `surface` | `#FFFFFF` | Cards, headers, modals |
| `surface-alt` | `#F2EFE6` | Soft cards, hover, chips-neutral |
| `border` | `#E8E4D8` | Default border |
| `border-subtle` | `#EFEBE0` | Dashed dividers |
| `ink` | `#1F2A24` | Primary text |
| `ink-2` | `#4A5550` | Secondary text |
| `muted` | `#8A8F87` | Tertiary text, meta |
| `sage` | `#8AA899` | Primary brand — buttons, active, eyebrows |
| `sage-deep` | `#6B8475` | Hover/pressed on sage |
| `clay` | `#C97B5A` | Secondary accent — dates, harvest, setup banner |
| `danger` | `#B85C5C` | Destructive actions (desaturated) |

**Light mode only.** Editorial palettes lose their warmth under a dark inversion; out of scope.

### 1.2 Typography

Two type families, both loaded via `next/font/google` (variable, self-hosted, no runtime fetches):

- **Fraunces** (variable serif, optical sizes) — display + headings (h1/h2 only)
- **Inter** (variable sans) — body, UI, smaller headings (h3)

| Token | Family · weight | Mobile | Desktop | Letter-spacing |
|---|---|---|---|---|
| `display` | Fraunces 500 | 30 / 32 | 44 / 46 | -0.025em |
| `h1` | Fraunces 500 | 26 / 30 | 30 / 34 | -0.02em |
| `h2` | Fraunces 500 | 22 / 28 | 22 / 28 | -0.01em |
| `h3` | Inter 600 | 17 / 22 | 17 / 22 | normal |
| `body-lg` | Inter 400 | 17 / 26 | 17 / 26 | normal |
| `body` | Inter 400 | 15 / 23 | 15 / 23 | normal |
| `small` | Inter 400 (`ink-2`) | 13 / 20 | 13 / 20 | normal |
| `caption` | Inter 500 (`muted`) | 12 / 17 | 12 / 17 | normal |
| `eyebrow` | Inter 600 (`sage`) | 11 / 13 | 11 / 13 | +0.18em, uppercase |

### 1.3 Spacing, radii, shadows

- **Spacing:** Tailwind defaults (4px base). Preferred steps: 4, 8, 12, 16, 24, 32, 48, 64.
- **Radii:** `sm` 8 (inputs), `md` 12 (buttons, chips), `lg` 16 (cards), `xl` 24 (modals, hero containers), `pill` 999.
- **Shadows:**
  - `xs`: `0 1px 2px rgba(0,0,0,0.04)`
  - `sm`: `0 2px 8px rgba(0,0,0,0.05)`
  - `md`: `0 8px 24px rgba(0,0,0,0.08)`
  - `fab`: `0 6px 16px rgba(107,132,117,0.35)` (sage-tinted, used on the primary FAB)

## 2. Component primitives

### 2.1 Buttons

Four variants, three sizes (`sm` / default / `lg`).

- **Primary** — sage filled, white text. One per view. Hover: `sage-deep`.
- **Secondary** — white surface, ink text, border. Hover: border → `sage`, text → `sage-deep`.
- **Ghost** — transparent, `ink-2` text. Hover: `surface-alt` background.
- **Danger** — transparent text in `danger` color, subtle red-tinted border. Hover: `#FBF1F1` background.

Disabled state: `opacity: 0.45; cursor: not-allowed;`. Touch target ≥ 40px.

### 2.2 Inputs

Single `Input` + `Textarea` primitive. White surface, `border` 1px, radius `sm`. Focus: border becomes `sage`, plus a 3px `rgba(138,168,153,0.18)` outer ring. Placeholders in `#A8AFAA`. Optional `<label>` (Inter 500, 13px, `ink-2`) and hint (Inter 400, 12px, `muted`).

### 2.3 Cards

- **Card** (default): `surface` background, `border` 1px, radius `lg`, padding 20.
- **Soft card**: `surface-alt` background, no border. Used for archived/secondary content.

### 2.4 Chips

Pill-shaped (`pill` radius), Inter 500, 12px:

- `chip-sage` — `#E6EEE9` bg, `#4A6B58` text — seasons, status
- `chip-clay` — `#F6E5DC` bg, `#8C4A2E` text — harvest, events, "New"
- `chip-neutral` — `surface-alt` bg, `ink-2` text — metadata
- `chip-outline` — transparent, `border`, `ink-2` — filters

### 2.5 Page chrome

- **Header**: `surface` background, `border` bottom, padding `14 20`. Left: back `‹` + Fraunces title (16px on mobile, 20 on desktop). Right: optional season-nav and `⋯` overflow.
- **Season-nav**: pill-shaped (`surface-alt` bg), two arrow buttons + label. Label format: `Spr '26` on mobile, `Spring 2026` on desktop.
- **Overflow menu** (`⋯`): popover anchored to top-right, white surface, radius `md`, shadow `md`. Items have a 16px monoline icon + 13px label. Danger items use `danger` color.
- **FAB**: sage pill with white text and `fab` shadow, anchored bottom-right at 16/18 inset. Used only in Setup mode for "+ Add plant" (paired with a secondary "▭ Draw bed" pill stacked above it). Update mode has no FAB — per-card "+" buttons handle the quick-note shortcut instead.

### 2.6 Icons

Use **Lucide React** throughout (monoline, pairs with Inter). No emoji in UI. Stroke 1.5–2px. 16px in dense UI (menus, chips), 18–22px in toolbars/headers, 32px+ as decorative.

## 3. Page layouts

### 3.1 Home — `/`

Two states, decided by whether the user has any gardens:

- **Has 1+ gardens**: shows the most recent garden as the hero (Fraunces display title, "Started Mar 2024 · 12 plants this season", primary **Open garden** button). Below: "In the bed now" — a soft card with the 3–5 most-recent-activity plants (thumb, name, variety, season chip). Bottom: ghost link "+ Start another garden".
- **Has 0 gardens** (empty state): centered hero with a large botanical illustration, Fraunces display heading "Start your garden", and the create-garden form (name input + primary button). The current home page becomes this empty state.

On garden creation, prompt the user once: *"Set up first (draw beds, place plants) or jump in?"* — choice persisted to localStorage and respected for subsequent new gardens. If they pick "set up," navigate to `/garden/[id]?setup=1`; otherwise navigate to `/garden/[id]`. Empty Update mode keeps an "Enter setup" CTA in case they change their mind.

### 3.2 Garden view — `/garden/[id]`

Two modes share the same route. Mode state is local React state, plus a URL search param (`?setup=1`) so deep-linking and refresh preserve mode.

#### Update mode (default)

Chrome: standard header (back, Fraunces title) + season-nav + `⋯`.

Below the header: two-tab control — **Plants** (default, with count badge) and **Map**. Tabs are flat, underlined on active, no border-radius. Sage underline on active.

##### Plants tab
A scrollable list grouped into sections by readiness. Section eyebrows in `sage` (or `clay` for "Ready soon"):

- **Ready soon** — `progressPercent ≥ 0.8` for one-shot crops, OR `daysGrowing ≥ averageDaysToMaturity` for cut-and-come-again plants (i.e., first harvest reached). Eyebrow in `clay`.
- **Growing** — everything else with a known `progressPercent`. Eyebrow in `sage`.
- **Unknown cycle** — plants whose library entry has no `averageDaysToMaturity`. Section shown only if such plants exist; no progress bar in those rows, just "X days growing".

Within each section, order by `daysGrowing` descending. No "done" section in v1 (no end-of-life signal in the library schema yet).

Each row is a card (`Card`, radius `lg`, padding 12):
- Left: 44px circular thumb with botanical illustration on `surface-alt`
- Center: name (Fraunces 16), variety + entry count (12 muted)
- Right: bed name (10 muted, top-right)
- Below center: 4px progress bar (`surface-alt` track, `sage` fill — `clay` fill when in "Ready soon")
- Below progress: stats line — left "X days growing" (`ink`); right one of:
  - one-shot crops: "~Y days to first fruit" / "Ready in ~Z days" (clay if close)
  - cut-and-come-again: "Pick every ~N days" (sage)
- Far right: small circular `+` action button (`surface-alt` bg, `sage-deep` text) — quick "add note" shortcut that pushes to the diary's add form
- Tapping the body of the card navigates to the plant diary

Empty state (no plants placed yet): centered ghost-card with a botanical illustration, "No plants yet" h2, and a primary **Enter setup** button.

##### Map tab
The current garden canvas, paper-tinted (`#F4EFE2` background, `border` 1px, radius `lg`). Beds are dashed `ink-2` outlines with a label "tab" (small `paper`-on-`ink-2` text strap at top-left). Plants render as 32px circular pins (`surface` bg, `sage` border) with the botanical illustration. Tapping a pin opens that plant's diary. Read-only in Update mode.

#### Setup mode

Same header. Below the header, in place of the tabs: a **setup banner** — `#F4E6D9` background, clay-tinted eyebrow "SETUP", short title "Draw beds, place plants", and a black "Done" pill at the right that exits to Update mode. Forces the mode is obvious.

The map fills the body. Beds gain solid clay borders when selected and four small white-on-clay handle dots at the corners for resize. Plants gain a dashed clay border when selected and become draggable. Two stacked floating buttons at bottom-right: a secondary **▭ Draw bed** and a primary sage **+ Add plant**.

The ⋯ overflow menu in Update mode contains setup-related actions:
- Return to setup
- Rename garden
- Copy last season's layout (clones beds + plant positions from previous year; plants start ungrown — i.e., no `plantedAt` until user confirms)
- Delete garden (danger)

### 3.3 Plant diary — `/garden/[id]/plant/[plantId]`

Header: back arrow, eyebrow "Spring 2026", Fraunces title (plant name).

**Hero block** — white card, radius `lg`, padding 18, contains:
- Left: 70px circular illustration thumb
- Right: eyebrow "Sungold · annual", Fraunces 22 title (e.g., "In the warm bed" — the bed name), small meta "Planted Mar 12 · 3 entries"
- **Grow stats band** under the hero (full-width, inside or below the hero card):
  - "22 days growing · 35% of 60-day cycle · ~38 days to first fruit"
  - 4px progress bar (same treatment as the list cards)
  - For cut-and-come-again plants: replace the right-hand stat with "Pick every ~5 days · last picked Apr 3"

**Add entry** — collapsed by default as a soft card (`surface-alt`, sage text "+ Add a note or photo"). Tapping expands into the existing form (textarea + photo upload + Save).

**Timeline** — entries in reverse chronological order. Each entry:
- Date eyebrow in `clay` (small caps): `APR 03`
- Body text (Inter 13)
- Optional photo: full-width, radius `md`, max-height 280
- Trailing row: ghost "Delete entry" button (danger ghost, only visible on hover/focus on desktop; always shown on mobile)

## 4. Data model additions

### 4.1 Plant library (`plantLibrary` table)

Two new columns:

| Column | Type | Notes |
|---|---|---|
| `averageDaysToMaturity` | `int` nullable | Days from planting to first harvest. Null = unknown. |
| `harvestFrequencyDays` | `int` nullable | For ongoing-harvest plants. Null = one-shot crop. |

Seed script (`scripts/seed-library.ts`) updated to include realistic values for the current library entries. Source data: a curated CSV (committed alongside the seed) drawn from common-knowledge averages; not a perfect estimate, just a directional one.

### 4.2 Garden plants (`gardenPlants` table)

| Column | Type | Notes |
|---|---|---|
| `plantedAt` | `date` nullable | Falls back to `createdAt` for plants placed before this field existed. |
| `lastHarvestedAt` | `date` nullable | Optional; powers "last picked Apr 3" for cut-and-come-again plants. Updated when a diary entry is tagged as a harvest (out of scope for v1 — add the column now, plumb the UI later). |

Derived in the API layer (not stored):
- `daysGrowing = differenceInDays(today, plantedAt ?? createdAt)`
- `progressPercent = clamp(daysGrowing / averageDaysToMaturity, 0, 1)` (null if `averageDaysToMaturity` is null)
- `daysToFirstHarvest = max(averageDaysToMaturity - daysGrowing, 0)`

### 4.3 User preferences

Local `localStorage` key `garden:newGardenIntent` with values `"setup"` or `"jump"` or absent. Set by the post-create-garden prompt. No DB column.

## 5. Implementation notes

### 5.1 Fonts

```ts
// src/lib/fonts.ts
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

Applied to `<html>` in `layout.tsx` as `${fraunces.variable} ${inter.variable}`. Tailwind theme maps `font-serif` → `var(--font-fraunces)`, `font-sans` → `var(--font-inter)`.

### 5.2 Tailwind theme

Migrate `src/app/globals.css` to define palette tokens via `@theme inline { --color-paper: ...; ... }` so they're usable as utilities (`bg-paper`, `text-ink`, `border-border`). Drop the existing dark-mode block. Set `body { background: var(--color-paper); color: var(--color-ink); font-family: var(--font-inter); }`.

### 5.3 Icons

Add `lucide-react` as a dependency. Replace all emoji in nav and toolbars. Suggested mapping:
- View / map → `LayoutGrid`
- Draw bed → `Square` or `SquarePen`
- Add plant → `Sprout`
- Setup → `Settings2`
- Back → `ChevronLeft`
- Menu → `MoreHorizontal`

### 5.4 Botanical illustrations

Assets are SVG line drawings, single color (rendered with `currentColor` so they pick up `sage-deep`). Sized to a 48×48 viewbox so they swap freely between thumb sizes.

**Sourcing strategy (separate workstream, not blocking the redesign code):**
1. Use the existing `emoji` field on each library plant as a fallback during transition.
2. Add an `illustrationSlug` column (nullable text) to `plantLibrary`. Components prefer the illustration when present, fall back to the emoji.
3. Curate ~30 SVGs from public-domain botanical sources (Biodiversity Heritage Library, USDA, Wikimedia Commons) and store under `public/illustrations/<slug>.svg`. Tracked in a separate issue.

### 5.5 Out of scope

- Dark mode
- New top-level pages (plant library browse, harvest log, multi-user)
- Real-time grow-stage calendar (just the simple linear `daysGrowing / averageDaysToMaturity` for v1)
- Tagging diary entries as harvest events (DB column added, UI deferred)
- Sourcing the illustration assets (tracked separately)
- PWA/offline UX changes
