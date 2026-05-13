ALTER TABLE "garden_plants" ADD COLUMN "last_harvested_at" timestamp;--> statement-breakpoint
ALTER TABLE "plant_library" ADD COLUMN "harvest_frequency_days" integer;--> statement-breakpoint
ALTER TABLE "plant_library" ADD COLUMN "illustration_slug" text;