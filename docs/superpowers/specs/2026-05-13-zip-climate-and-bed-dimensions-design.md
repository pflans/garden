# ZIP-derived climate info + bed dimensions

**Date:** 2026-05-13
**Status:** Design approved; ready for implementation plan.

## Summary

Let a user attach a US ZIP code to a garden and automatically populate elevation, last spring frost, first fall frost, and average growing-season length. Let a user record optional physical dimensions (feet) on each bed. Display both inline in the existing garden view.

## Scope

In scope:
- One ZIP per garden (no per-bed zip).
- US-only.
- Climate data fetched once via free public APIs and cached on the garden row. Read-only after lookup (no manual override).
- Bed width and length in feet, optional, metadata-only (no effect on canvas geometry).
- A compact climate strip at the top of the garden view; an inline dimensions label on each bed.

Out of scope:
- International postal codes.
- Manual override / microclimate correction.
- Driving canvas geometry from physical dimensions.
- Multiple climate sources or user-selectable providers.

## Data model

### `gardens` — new nullable columns

| Column | Type | Notes |
|---|---|---|
| `zipcode` | `text` | 5-digit US ZIP |
| `latitude` | `real` | from zip lookup |
| `longitude` | `real` | from zip lookup |
| `elevation_ft` | `integer` | from USGS EPQS |
| `last_spring_frost` | `text` | `"MM-DD"`; year-agnostic, statistical average |
| `first_fall_frost` | `text` | `"MM-DD"` |
| `growing_season_days` | `integer` | day-of-year delta between the two frost dates |
| `climate_fetched_at` | `timestamp` | set only on a fully successful fetch; distinguishes "never fetched" from "fetch failed" |

All nullable, no backfill. Existing gardens render with the strip hidden until a ZIP is set.

### `beds` — new nullable columns

| Column | Type | Notes |
|---|---|---|
| `width_ft` | `real` | ≥ 0.1, ≤ 1000 |
| `length_ft` | `real` | ≥ 0.1, ≤ 1000 |

Empty means "not set"; both must be cleared together.

## Climate lookup pipeline

A new tRPC mutation `gardens.setZipcode({ id, zipcode })` runs three sequential steps and writes the result to the garden row.

1. **ZIP → lat/lon** via `api.zippopotam.us/us/{zip}` (free, no key).
2. **lat/lon → elevation** via the USGS Elevation Point Query Service (free, no key, US-only — matches scope). Convert meters → feet, round to nearest integer.
3. **lat/lon → frost dates** via FarmSense's free frost-probability API (`api.farmsense.net/v1/frostdates/...`). Use the 50%-probability values for last-spring and first-fall freezes. `growing_season_days` = day-of-year difference.

Each call wrapped in a 4-second timeout. On any step's failure the procedure still persists the zip and any earlier results, leaves the remaining columns null, and returns `{ ok: false, step, message }`. On full success it sets `climate_fetched_at` and returns the populated record.

No API keys required.

## UI

### Setup banner
Existing `SetupBanner` gets a right-side affordance:
- If `zipcode` is null: a "📍 Set location" button.
- Otherwise: a pill `📍 {elevation_ft} ft · ZIP {zipcode}` that opens the same dialog with the zip pre-filled.

The dialog is a `PromptDialog`-style modal with a 5-digit numeric input. Save calls `gardens.setZipcode`, displays a "Fetching…" state, and either closes (success) or shows an inline error with a Retry button (failure). The zip is saved either way; partial results are preserved.

### Climate strip
A thin row directly under `PageHeader` in `GardenView`, rendered only when `climate_fetched_at` is non-null:

```
ZIP 94110 · 90 ft · last frost Apr 15 · first frost Oct 22 · ~190-day season  [pencil]
```

Typography matches the existing eyebrow rows. The pencil reopens the zip dialog. If some climate fields are null (partial fetch), they are omitted gracefully and the strip shows a small "(refresh)" affordance to retry.

### Bed dimensions
- **Setup mode, bed selected:** an "(add size)" placeholder, or "`4 × 8 ft`" if set, sits just below the bed's name label on the canvas. Tapping opens a small dialog with two numeric inputs ("Width ft" / "Length ft") that writes through an extended `beds.update`.
- **View mode:** if dimensions are set, render the label inline below the bed name — non-interactive.

## Errors and validation

- **Zip format:** client-side 5-digit regex gates the save button; server re-validates.
- **Unknown zip:** zippopotam.us returns 404 → "We couldn't find that ZIP — double-check the digits."
- **Upstream API failure / timeout:** zip persists; surface "Couldn't fetch climate data — Retry."
- **Bed dimensions:** both fields must be `≥ 0.1` and `≤ 1000` ft; empty pair allowed (clears both).
- **Race:** latest-wins (single-user app; collisions negligible).

## Migration

One drizzle migration adds the new nullable columns. Generate with `pnpm db:generate`, apply with `pnpm db:migrate`.

## Tests

- Unit-test the climate pipeline with `vi.fn()` mocks for each fetch — success, 404, timeout, mixed-partial.
- Validation tests for zip format (server + client) and bed dimension bounds.
- A render test for `GardenView` confirming the climate strip appears only when `climate_fetched_at` is set.

## External dependencies

All free, no API keys, no signup:
- `api.zippopotam.us` — zip → lat/lon
- `epqs.nationalmap.gov` — USGS elevation
- `api.farmsense.net` — frost dates

## Open questions

None at this time.
