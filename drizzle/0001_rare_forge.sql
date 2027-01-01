CREATE TABLE "journal_album_photos" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"album_id" uuid NOT NULL,
	"photo_id" uuid NOT NULL,
	"display_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "journal_albums" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"title" text NOT NULL,
	"slug" text NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"cover_image" text,
	"category" text DEFAULT 'Collection' NOT NULL,
	"album_date" timestamp,
	"location" text DEFAULT '' NOT NULL,
	"city" text DEFAULT '' NOT NULL,
	"country" text DEFAULT '' NOT NULL,
	"display_order" integer DEFAULT 0 NOT NULL,
	"published" boolean DEFAULT false NOT NULL,
	"featured" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "journal_blogs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"title" text NOT NULL,
	"slug" text NOT NULL,
	"cover_image" text,
	"excerpt" text DEFAULT '' NOT NULL,
	"content" text DEFAULT '' NOT NULL,
	"category" text DEFAULT 'Thoughts' NOT NULL,
	"tags" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"published_at" timestamp DEFAULT now() NOT NULL,
	"reading_time" integer DEFAULT 3 NOT NULL,
	"featured" boolean DEFAULT false NOT NULL,
	"published" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "journal_life_entries" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"title" text NOT NULL,
	"caption" text DEFAULT '' NOT NULL,
	"notes" text DEFAULT '' NOT NULL,
	"image_url" text,
	"gallery_images" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"location" text DEFAULT '' NOT NULL,
	"city" text DEFAULT '' NOT NULL,
	"country" text DEFAULT '' NOT NULL,
	"entry_date" timestamp,
	"published_at" timestamp DEFAULT now() NOT NULL,
	"tags" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"featured" boolean DEFAULT false NOT NULL,
	"published" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "journal_photos" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"title" text NOT NULL,
	"caption" text DEFAULT '' NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"image_url" text NOT NULL,
	"aspect_ratio" text DEFAULT 'landscape' NOT NULL,
	"location" text DEFAULT '' NOT NULL,
	"city" text DEFAULT '' NOT NULL,
	"country" text DEFAULT '' NOT NULL,
	"captured_at" timestamp,
	"published_at" timestamp DEFAULT now() NOT NULL,
	"category" text DEFAULT 'Street' NOT NULL,
	"tags" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"featured" boolean DEFAULT false NOT NULL,
	"display_order" integer DEFAULT 0 NOT NULL,
	"published" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "journal_recap_settings" (
	"year" integer PRIMARY KEY NOT NULL,
	"cover_image" text,
	"intro" text DEFAULT '' NOT NULL,
	"closing_message" text DEFAULT '' NOT NULL,
	"featured_photo_ids" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"featured_travel_ids" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"featured_blog_ids" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"featured_life_ids" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"visible" boolean DEFAULT true NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "journal_travels" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"title" text NOT NULL,
	"slug" text NOT NULL,
	"destination" text NOT NULL,
	"city" text DEFAULT '' NOT NULL,
	"country" text DEFAULT '' NOT NULL,
	"start_date" timestamp,
	"end_date" timestamp,
	"published_at" timestamp DEFAULT now() NOT NULL,
	"cover_image" text,
	"intro" text DEFAULT '' NOT NULL,
	"story" text DEFAULT '' NOT NULL,
	"gallery_images" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"places_visited" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"experiences" text DEFAULT '' NOT NULL,
	"observations" text DEFAULT '' NOT NULL,
	"tags" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"featured" boolean DEFAULT false NOT NULL,
	"published" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "journal_album_photos" ADD CONSTRAINT "journal_album_photos_album_id_journal_albums_id_fk" FOREIGN KEY ("album_id") REFERENCES "public"."journal_albums"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "journal_album_photos" ADD CONSTRAINT "journal_album_photos_photo_id_journal_photos_id_fk" FOREIGN KEY ("photo_id") REFERENCES "public"."journal_photos"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "journal_album_photos_uidx" ON "journal_album_photos" USING btree ("album_id","photo_id");--> statement-breakpoint
CREATE INDEX "journal_album_photos_album_idx" ON "journal_album_photos" USING btree ("album_id","display_order");--> statement-breakpoint
CREATE UNIQUE INDEX "journal_albums_slug_uidx" ON "journal_albums" USING btree ("slug");--> statement-breakpoint
CREATE INDEX "journal_albums_pub_order_idx" ON "journal_albums" USING btree ("published","display_order");--> statement-breakpoint
CREATE UNIQUE INDEX "journal_blogs_slug_uidx" ON "journal_blogs" USING btree ("slug");--> statement-breakpoint
CREATE INDEX "journal_blogs_pub_date_idx" ON "journal_blogs" USING btree ("published","published_at");--> statement-breakpoint
CREATE INDEX "journal_blogs_featured_idx" ON "journal_blogs" USING btree ("featured");--> statement-breakpoint
CREATE INDEX "journal_life_pub_date_idx" ON "journal_life_entries" USING btree ("published","published_at");--> statement-breakpoint
CREATE INDEX "journal_life_featured_idx" ON "journal_life_entries" USING btree ("featured");--> statement-breakpoint
CREATE INDEX "journal_photos_pub_date_idx" ON "journal_photos" USING btree ("published","published_at");--> statement-breakpoint
CREATE INDEX "journal_photos_order_idx" ON "journal_photos" USING btree ("display_order");--> statement-breakpoint
CREATE INDEX "journal_photos_featured_idx" ON "journal_photos" USING btree ("featured");--> statement-breakpoint
CREATE UNIQUE INDEX "journal_travels_slug_uidx" ON "journal_travels" USING btree ("slug");--> statement-breakpoint
CREATE INDEX "journal_travels_pub_date_idx" ON "journal_travels" USING btree ("published","published_at");--> statement-breakpoint
CREATE INDEX "journal_travels_featured_idx" ON "journal_travels" USING btree ("featured");