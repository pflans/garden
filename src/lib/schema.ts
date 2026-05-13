import { pgTable, uuid, text, integer, real, timestamp } from 'drizzle-orm/pg-core';

export const gardens = pgTable('gardens', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull(),
  widthM: real('width_m').notNull().default(10),
  heightM: real('height_m').notNull().default(6),
  zipcode: text('zipcode'),
  latitude: real('latitude'),
  longitude: real('longitude'),
  elevationFt: integer('elevation_ft'),
  lastSpringFrost: text('last_spring_frost'),
  firstFallFrost: text('first_fall_frost'),
  growingSeasonDays: integer('growing_season_days'),
  climateFetchedAt: timestamp('climate_fetched_at'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export const beds = pgTable('beds', {
  id: uuid('id').primaryKey().defaultRandom(),
  gardenId: uuid('garden_id').notNull().references(() => gardens.id, { onDelete: 'cascade' }),
  name: text('name').notNull().default(''),
  // % of garden dimensions so it maps to any canvas size
  xPct: real('x_pct').notNull(),
  yPct: real('y_pct').notNull(),
  wPct: real('w_pct').notNull(),
  hPct: real('h_pct').notNull(),
  fillColor: text('fill_color').notNull().default('#86efac'),
  widthFt: real('width_ft'),
  lengthFt: real('length_ft'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

// Declared before gardenPlants to satisfy the forward reference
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
  description: text('description').notNull().default(''),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

export const diaryEntries = pgTable('diary_entries', {
  id: uuid('id').primaryKey().defaultRandom(),
  gardenPlantId: uuid('garden_plant_id').notNull().references(() => gardenPlants.id, { onDelete: 'cascade' }),
  notes: text('notes').notNull().default(''),
  photoUrl: text('photo_url'),
  seasonYear: integer('season_year').notNull(),
  entryDate: timestamp('entry_date').notNull().defaultNow(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});
