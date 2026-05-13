ALTER TABLE "beds" ADD COLUMN "width_ft" real;--> statement-breakpoint
ALTER TABLE "beds" ADD COLUMN "length_ft" real;--> statement-breakpoint
ALTER TABLE "gardens" ADD COLUMN "zipcode" text;--> statement-breakpoint
ALTER TABLE "gardens" ADD COLUMN "latitude" real;--> statement-breakpoint
ALTER TABLE "gardens" ADD COLUMN "longitude" real;--> statement-breakpoint
ALTER TABLE "gardens" ADD COLUMN "elevation_ft" integer;--> statement-breakpoint
ALTER TABLE "gardens" ADD COLUMN "last_spring_frost" text;--> statement-breakpoint
ALTER TABLE "gardens" ADD COLUMN "first_fall_frost" text;--> statement-breakpoint
ALTER TABLE "gardens" ADD COLUMN "growing_season_days" integer;--> statement-breakpoint
ALTER TABLE "gardens" ADD COLUMN "climate_fetched_at" timestamp;