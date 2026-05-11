CREATE TABLE "beds" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"garden_id" uuid NOT NULL,
	"name" text DEFAULT '' NOT NULL,
	"x_pct" real NOT NULL,
	"y_pct" real NOT NULL,
	"w_pct" real NOT NULL,
	"h_pct" real NOT NULL,
	"fill_color" text DEFAULT '#86efac' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "diary_entries" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"garden_plant_id" uuid NOT NULL,
	"notes" text DEFAULT '' NOT NULL,
	"photo_url" text,
	"season_year" integer NOT NULL,
	"entry_date" timestamp DEFAULT now() NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "garden_plants" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"garden_id" uuid NOT NULL,
	"bed_id" uuid,
	"library_id" uuid,
	"name" text NOT NULL,
	"variety" text DEFAULT '' NOT NULL,
	"season_year" integer NOT NULL,
	"x_pct" real NOT NULL,
	"y_pct" real NOT NULL,
	"planted_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "gardens" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"width_m" real DEFAULT 10 NOT NULL,
	"height_m" real DEFAULT 6 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "plant_library" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"common_name" text NOT NULL,
	"scientific_name" text DEFAULT '' NOT NULL,
	"category" text NOT NULL,
	"days_to_maturity" integer,
	"spacing_cm" integer,
	"description" text DEFAULT '' NOT NULL,
	"emoji" text DEFAULT '🌱' NOT NULL
);
--> statement-breakpoint
ALTER TABLE "beds" ADD CONSTRAINT "beds_garden_id_gardens_id_fk" FOREIGN KEY ("garden_id") REFERENCES "public"."gardens"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "diary_entries" ADD CONSTRAINT "diary_entries_garden_plant_id_garden_plants_id_fk" FOREIGN KEY ("garden_plant_id") REFERENCES "public"."garden_plants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "garden_plants" ADD CONSTRAINT "garden_plants_garden_id_gardens_id_fk" FOREIGN KEY ("garden_id") REFERENCES "public"."gardens"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "garden_plants" ADD CONSTRAINT "garden_plants_bed_id_beds_id_fk" FOREIGN KEY ("bed_id") REFERENCES "public"."beds"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "garden_plants" ADD CONSTRAINT "garden_plants_library_id_plant_library_id_fk" FOREIGN KEY ("library_id") REFERENCES "public"."plant_library"("id") ON DELETE set null ON UPDATE no action;