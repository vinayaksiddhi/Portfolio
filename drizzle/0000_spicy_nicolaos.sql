CREATE TABLE "account" (
	"id" text PRIMARY KEY NOT NULL,
	"account_id" text NOT NULL,
	"provider_id" text NOT NULL,
	"user_id" text NOT NULL,
	"access_token" text,
	"refresh_token" text,
	"id_token" text,
	"access_token_expires_at" timestamp,
	"refresh_token_expires_at" timestamp,
	"scope" text,
	"password" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "achievements" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"display_code" text DEFAULT '01' NOT NULL,
	"title" text NOT NULL,
	"recognition" text DEFAULT '' NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"achieved_date" text DEFAULT '' NOT NULL,
	"link_url" text,
	"image_url" text,
	"category" text DEFAULT 'Milestone' NOT NULL,
	"display_order" integer DEFAULT 0 NOT NULL,
	"published" boolean DEFAULT true NOT NULL,
	"featured" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "audit_logs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"entity_type" text NOT NULL,
	"entity_id" text NOT NULL,
	"action" text NOT NULL,
	"summary" text NOT NULL,
	"actor_email" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "beyond_items" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"display_code" text DEFAULT '01' NOT NULL,
	"title" text NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"category" text DEFAULT 'Interest' NOT NULL,
	"image_url" text,
	"display_order" integer DEFAULT 0 NOT NULL,
	"published" boolean DEFAULT true NOT NULL,
	"featured" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "certifications" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"display_code" text DEFAULT '01' NOT NULL,
	"title" text NOT NULL,
	"issuer" text NOT NULL,
	"issued_date" text NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"image_url" text,
	"credential_url" text,
	"category" text DEFAULT 'Certification' NOT NULL,
	"display_order" integer DEFAULT 0 NOT NULL,
	"published" boolean DEFAULT true NOT NULL,
	"featured" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "experience" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"display_code" text DEFAULT '01' NOT NULL,
	"title" text NOT NULL,
	"organization" text NOT NULL,
	"duration" text NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"contributions" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"skills" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"category" text DEFAULT 'Leadership' NOT NULL,
	"display_order" integer DEFAULT 0 NOT NULL,
	"published" boolean DEFAULT true NOT NULL,
	"featured" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "hackathons" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"display_code" text DEFAULT '01' NOT NULL,
	"title" text NOT NULL,
	"project_name" text NOT NULL,
	"description" text NOT NULL,
	"event_date" text NOT NULL,
	"link_url" text,
	"category" text DEFAULT 'Hackathon' NOT NULL,
	"display_order" integer DEFAULT 0 NOT NULL,
	"published" boolean DEFAULT true NOT NULL,
	"featured" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "profile" (
	"id" text PRIMARY KEY DEFAULT 'primary' NOT NULL,
	"first_name" text NOT NULL,
	"last_name" text NOT NULL,
	"tagline" text NOT NULL,
	"portfolio_version" text DEFAULT 'Portfolio Index 2026–27 · Ver. 02' NOT NULL,
	"availability_label" text DEFAULT 'Available for internships' NOT NULL,
	"is_available" boolean DEFAULT true NOT NULL,
	"hero_statement" text NOT NULL,
	"location" text NOT NULL,
	"coordinates" text DEFAULT '12.97° N, 77.59° E' NOT NULL,
	"study" text NOT NULL,
	"college" text NOT NULL,
	"current_role" text NOT NULL,
	"bio_primary" text NOT NULL,
	"bio_secondary" text NOT NULL,
	"margin_note" text NOT NULL,
	"specs" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"beyond_quote" text NOT NULL,
	"beyond_journey" text NOT NULL,
	"beyond_exploring" text NOT NULL,
	"email" text NOT NULL,
	"phone" text NOT NULL,
	"city_label" text NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "projects" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"display_code" text DEFAULT '01' NOT NULL,
	"slug" text NOT NULL,
	"title" text NOT NULL,
	"subtitle" text DEFAULT '' NOT NULL,
	"short_description" text NOT NULL,
	"full_description" text NOT NULL,
	"category" text DEFAULT 'Build' NOT NULL,
	"year" text DEFAULT '2026' NOT NULL,
	"role" text DEFAULT '' NOT NULL,
	"context" text DEFAULT '' NOT NULL,
	"status" text DEFAULT 'Completed' NOT NULL,
	"accent_color" text DEFAULT '#d13b22' NOT NULL,
	"tech_stack" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"highlights" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"cover_image" text,
	"gallery_images" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"github_url" text,
	"live_url" text,
	"note" text,
	"display_order" integer DEFAULT 0 NOT NULL,
	"published" boolean DEFAULT false NOT NULL,
	"featured" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "rate_limits" (
	"key" text PRIMARY KEY NOT NULL,
	"count" integer DEFAULT 0 NOT NULL,
	"reset_at" timestamp NOT NULL
);
--> statement-breakpoint
CREATE TABLE "session" (
	"id" text PRIMARY KEY NOT NULL,
	"expires_at" timestamp NOT NULL,
	"token" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"ip_address" text,
	"user_agent" text,
	"user_id" text NOT NULL,
	CONSTRAINT "session_token_unique" UNIQUE("token")
);
--> statement-breakpoint
CREATE TABLE "skills" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"display_code" text DEFAULT '01' NOT NULL,
	"title" text NOT NULL,
	"level" text DEFAULT '' NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"category" text DEFAULT 'Engineering' NOT NULL,
	"display_order" integer DEFAULT 0 NOT NULL,
	"published" boolean DEFAULT true NOT NULL,
	"featured" boolean DEFAULT false NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "social_links" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"display_code" text DEFAULT '01' NOT NULL,
	"title" text NOT NULL,
	"handle" text NOT NULL,
	"url" text NOT NULL,
	"category" text DEFAULT 'Social' NOT NULL,
	"display_order" integer DEFAULT 0 NOT NULL,
	"published" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "user" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"email_verified" boolean DEFAULT false NOT NULL,
	"image" text,
	"role" text DEFAULT 'user' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "user_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "verification" (
	"id" text PRIMARY KEY NOT NULL,
	"identifier" text NOT NULL,
	"value" text NOT NULL,
	"expires_at" timestamp NOT NULL,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
ALTER TABLE "account" ADD CONSTRAINT "account_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "session" ADD CONSTRAINT "session_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "account_user_id_idx" ON "account" USING btree ("user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "achievements_title_uidx" ON "achievements" USING btree ("title");--> statement-breakpoint
CREATE INDEX "achievements_pub_order_idx" ON "achievements" USING btree ("published","display_order");--> statement-breakpoint
CREATE INDEX "audit_logs_created_idx" ON "audit_logs" USING btree ("created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "beyond_items_title_uidx" ON "beyond_items" USING btree ("title");--> statement-breakpoint
CREATE INDEX "beyond_items_pub_order_idx" ON "beyond_items" USING btree ("published","display_order");--> statement-breakpoint
CREATE UNIQUE INDEX "certifications_title_issuer_uidx" ON "certifications" USING btree ("title","issuer");--> statement-breakpoint
CREATE INDEX "certifications_pub_order_idx" ON "certifications" USING btree ("published","display_order");--> statement-breakpoint
CREATE UNIQUE INDEX "experience_role_org_uidx" ON "experience" USING btree ("title","organization");--> statement-breakpoint
CREATE INDEX "experience_pub_order_idx" ON "experience" USING btree ("published","display_order");--> statement-breakpoint
CREATE UNIQUE INDEX "hackathons_title_project_uidx" ON "hackathons" USING btree ("title","project_name");--> statement-breakpoint
CREATE INDEX "hackathons_pub_order_idx" ON "hackathons" USING btree ("published","display_order");--> statement-breakpoint
CREATE UNIQUE INDEX "projects_slug_uidx" ON "projects" USING btree ("slug");--> statement-breakpoint
CREATE INDEX "projects_pub_order_idx" ON "projects" USING btree ("published","display_order");--> statement-breakpoint
CREATE INDEX "projects_featured_idx" ON "projects" USING btree ("featured");--> statement-breakpoint
CREATE INDEX "session_user_id_idx" ON "session" USING btree ("user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "skills_title_uidx" ON "skills" USING btree ("title");--> statement-breakpoint
CREATE INDEX "skills_pub_order_idx" ON "skills" USING btree ("published","display_order");--> statement-breakpoint
CREATE UNIQUE INDEX "social_links_title_uidx" ON "social_links" USING btree ("title");--> statement-breakpoint
CREATE INDEX "social_links_order_idx" ON "social_links" USING btree ("display_order");