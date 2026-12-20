import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_home_focus_items_target" AS ENUM('work', 'collections', 'laboratory', 'writing', 'record', 'record-experience', 'record-education', 'archive', 'cv', 'about', 'correspondence', 'ask', 'colophon');
  CREATE TYPE "public"."enum_home_sections_section" AS ENUM('hero', 'focus', 'flagships', 'feature', 'capabilities', 'record', 'credentials', 'contact');
  CREATE TYPE "public"."enum_home_primary_action_target" AS ENUM('work', 'collections', 'laboratory', 'writing', 'record', 'record-experience', 'record-education', 'archive', 'cv', 'about', 'correspondence', 'ask', 'colophon');
  CREATE TYPE "public"."enum_home_secondary_action_target" AS ENUM('work', 'collections', 'laboratory', 'writing', 'record', 'record-experience', 'record-education', 'archive', 'cv', 'about', 'correspondence', 'ask', 'colophon');
  CREATE TYPE "public"."enum_home_scrim" AS ENUM('soft', 'standard', 'strong');
  CREATE TYPE "public"."enum_home_motion_level" AS ENUM('full', 'calm', 'off');
  CREATE TYPE "public"."enum_home_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__home_v_version_focus_items_target" AS ENUM('work', 'collections', 'laboratory', 'writing', 'record', 'record-experience', 'record-education', 'archive', 'cv', 'about', 'correspondence', 'ask', 'colophon');
  CREATE TYPE "public"."enum__home_v_version_sections_section" AS ENUM('hero', 'focus', 'flagships', 'feature', 'capabilities', 'record', 'credentials', 'contact');
  CREATE TYPE "public"."enum__home_v_version_primary_action_target" AS ENUM('work', 'collections', 'laboratory', 'writing', 'record', 'record-experience', 'record-education', 'archive', 'cv', 'about', 'correspondence', 'ask', 'colophon');
  CREATE TYPE "public"."enum__home_v_version_secondary_action_target" AS ENUM('work', 'collections', 'laboratory', 'writing', 'record', 'record-experience', 'record-education', 'archive', 'cv', 'about', 'correspondence', 'ask', 'colophon');
  CREATE TYPE "public"."enum__home_v_version_scrim" AS ENUM('soft', 'standard', 'strong');
  CREATE TYPE "public"."enum__home_v_version_motion_level" AS ENUM('full', 'calm', 'off');
  CREATE TYPE "public"."enum__home_v_version_status" AS ENUM('draft', 'published');
  CREATE TABLE "home_focus_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"line" varchar,
  	"target" "enum_home_focus_items_target"
  );
  
  CREATE TABLE "home_sections" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"section" "enum_home_sections_section",
  	"visible" boolean DEFAULT true
  );
  
  CREATE TABLE "home" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"positioning" varchar,
  	"description" varchar,
  	"primary_action_label" varchar DEFAULT 'Explore the work',
  	"primary_action_target" "enum_home_primary_action_target" DEFAULT 'work',
  	"secondary_action_label" varchar DEFAULT 'Read the record',
  	"secondary_action_target" "enum_home_secondary_action_target" DEFAULT 'record',
  	"portrait_id" integer,
  	"portrait_focus_x" numeric DEFAULT 50,
  	"portrait_focus_y" numeric DEFAULT 50,
  	"show_portrait" boolean DEFAULT false,
  	"scrim" "enum_home_scrim" DEFAULT 'strong',
  	"motion_level" "enum_home_motion_level" DEFAULT 'calm',
  	"effects_magnetic" boolean DEFAULT true,
  	"effects_spotlight" boolean DEFAULT true,
  	"effects_tilt" boolean DEFAULT true,
  	"effects_cursor" boolean DEFAULT true,
  	"effects_drift" boolean DEFAULT true,
  	"effects_reveal" boolean DEFAULT true,
  	"_status" "enum_home_status" DEFAULT 'draft',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "home_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"projects_id" integer
  );
  
  CREATE TABLE "_home_v_version_focus_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"line" varchar,
  	"target" "enum__home_v_version_focus_items_target",
  	"_uuid" varchar
  );
  
  CREATE TABLE "_home_v_version_sections" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"section" "enum__home_v_version_sections_section",
  	"visible" boolean DEFAULT true,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_home_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_positioning" varchar,
  	"version_description" varchar,
  	"version_primary_action_label" varchar DEFAULT 'Explore the work',
  	"version_primary_action_target" "enum__home_v_version_primary_action_target" DEFAULT 'work',
  	"version_secondary_action_label" varchar DEFAULT 'Read the record',
  	"version_secondary_action_target" "enum__home_v_version_secondary_action_target" DEFAULT 'record',
  	"version_portrait_id" integer,
  	"version_portrait_focus_x" numeric DEFAULT 50,
  	"version_portrait_focus_y" numeric DEFAULT 50,
  	"version_show_portrait" boolean DEFAULT false,
  	"version_scrim" "enum__home_v_version_scrim" DEFAULT 'strong',
  	"version_motion_level" "enum__home_v_version_motion_level" DEFAULT 'calm',
  	"version_effects_magnetic" boolean DEFAULT true,
  	"version_effects_spotlight" boolean DEFAULT true,
  	"version_effects_tilt" boolean DEFAULT true,
  	"version_effects_cursor" boolean DEFAULT true,
  	"version_effects_drift" boolean DEFAULT true,
  	"version_effects_reveal" boolean DEFAULT true,
  	"version__status" "enum__home_v_version_status" DEFAULT 'draft',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "_home_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"projects_id" integer
  );
  
  ALTER TABLE "media" ADD COLUMN "sizes_hero_390_url" varchar;
  ALTER TABLE "media" ADD COLUMN "sizes_hero_390_width" numeric;
  ALTER TABLE "media" ADD COLUMN "sizes_hero_390_height" numeric;
  ALTER TABLE "media" ADD COLUMN "sizes_hero_390_mime_type" varchar;
  ALTER TABLE "media" ADD COLUMN "sizes_hero_390_filesize" numeric;
  ALTER TABLE "media" ADD COLUMN "sizes_hero_390_filename" varchar;
  ALTER TABLE "media" ADD COLUMN "sizes_hero_768_url" varchar;
  ALTER TABLE "media" ADD COLUMN "sizes_hero_768_width" numeric;
  ALTER TABLE "media" ADD COLUMN "sizes_hero_768_height" numeric;
  ALTER TABLE "media" ADD COLUMN "sizes_hero_768_mime_type" varchar;
  ALTER TABLE "media" ADD COLUMN "sizes_hero_768_filesize" numeric;
  ALTER TABLE "media" ADD COLUMN "sizes_hero_768_filename" varchar;
  ALTER TABLE "media" ADD COLUMN "sizes_hero_1440_url" varchar;
  ALTER TABLE "media" ADD COLUMN "sizes_hero_1440_width" numeric;
  ALTER TABLE "media" ADD COLUMN "sizes_hero_1440_height" numeric;
  ALTER TABLE "media" ADD COLUMN "sizes_hero_1440_mime_type" varchar;
  ALTER TABLE "media" ADD COLUMN "sizes_hero_1440_filesize" numeric;
  ALTER TABLE "media" ADD COLUMN "sizes_hero_1440_filename" varchar;
  ALTER TABLE "media" ADD COLUMN "sizes_hero_1920_url" varchar;
  ALTER TABLE "media" ADD COLUMN "sizes_hero_1920_width" numeric;
  ALTER TABLE "media" ADD COLUMN "sizes_hero_1920_height" numeric;
  ALTER TABLE "media" ADD COLUMN "sizes_hero_1920_mime_type" varchar;
  ALTER TABLE "media" ADD COLUMN "sizes_hero_1920_filesize" numeric;
  ALTER TABLE "media" ADD COLUMN "sizes_hero_1920_filename" varchar;
  ALTER TABLE "home_focus_items" ADD CONSTRAINT "home_focus_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_sections" ADD CONSTRAINT "home_sections_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home" ADD CONSTRAINT "home_portrait_id_media_id_fk" FOREIGN KEY ("portrait_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home_rels" ADD CONSTRAINT "home_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_rels" ADD CONSTRAINT "home_rels_projects_fk" FOREIGN KEY ("projects_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_v_version_focus_items" ADD CONSTRAINT "_home_v_version_focus_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_v_version_sections" ADD CONSTRAINT "_home_v_version_sections_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_v" ADD CONSTRAINT "_home_v_version_portrait_id_media_id_fk" FOREIGN KEY ("version_portrait_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_home_v_rels" ADD CONSTRAINT "_home_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_home_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_v_rels" ADD CONSTRAINT "_home_v_rels_projects_fk" FOREIGN KEY ("projects_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "home_focus_items_order_idx" ON "home_focus_items" USING btree ("_order");
  CREATE INDEX "home_focus_items_parent_id_idx" ON "home_focus_items" USING btree ("_parent_id");
  CREATE INDEX "home_sections_order_idx" ON "home_sections" USING btree ("_order");
  CREATE INDEX "home_sections_parent_id_idx" ON "home_sections" USING btree ("_parent_id");
  CREATE INDEX "home_portrait_idx" ON "home" USING btree ("portrait_id");
  CREATE INDEX "home__status_idx" ON "home" USING btree ("_status");
  CREATE INDEX "home_rels_order_idx" ON "home_rels" USING btree ("order");
  CREATE INDEX "home_rels_parent_idx" ON "home_rels" USING btree ("parent_id");
  CREATE INDEX "home_rels_path_idx" ON "home_rels" USING btree ("path");
  CREATE INDEX "home_rels_projects_id_idx" ON "home_rels" USING btree ("projects_id");
  CREATE INDEX "_home_v_version_focus_items_order_idx" ON "_home_v_version_focus_items" USING btree ("_order");
  CREATE INDEX "_home_v_version_focus_items_parent_id_idx" ON "_home_v_version_focus_items" USING btree ("_parent_id");
  CREATE INDEX "_home_v_version_sections_order_idx" ON "_home_v_version_sections" USING btree ("_order");
  CREATE INDEX "_home_v_version_sections_parent_id_idx" ON "_home_v_version_sections" USING btree ("_parent_id");
  CREATE INDEX "_home_v_version_version_portrait_idx" ON "_home_v" USING btree ("version_portrait_id");
  CREATE INDEX "_home_v_version_version__status_idx" ON "_home_v" USING btree ("version__status");
  CREATE INDEX "_home_v_created_at_idx" ON "_home_v" USING btree ("created_at");
  CREATE INDEX "_home_v_updated_at_idx" ON "_home_v" USING btree ("updated_at");
  CREATE INDEX "_home_v_latest_idx" ON "_home_v" USING btree ("latest");
  CREATE INDEX "_home_v_rels_order_idx" ON "_home_v_rels" USING btree ("order");
  CREATE INDEX "_home_v_rels_parent_idx" ON "_home_v_rels" USING btree ("parent_id");
  CREATE INDEX "_home_v_rels_path_idx" ON "_home_v_rels" USING btree ("path");
  CREATE INDEX "_home_v_rels_projects_id_idx" ON "_home_v_rels" USING btree ("projects_id");
  CREATE INDEX "media_sizes_hero_390_sizes_hero_390_filename_idx" ON "media" USING btree ("sizes_hero_390_filename");
  CREATE INDEX "media_sizes_hero_768_sizes_hero_768_filename_idx" ON "media" USING btree ("sizes_hero_768_filename");
  CREATE INDEX "media_sizes_hero_1440_sizes_hero_1440_filename_idx" ON "media" USING btree ("sizes_hero_1440_filename");
  CREATE INDEX "media_sizes_hero_1920_sizes_hero_1920_filename_idx" ON "media" USING btree ("sizes_hero_1920_filename");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "home_focus_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "home_sections" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "home" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "home_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_home_v_version_focus_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_home_v_version_sections" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_home_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_home_v_rels" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "home_focus_items" CASCADE;
  DROP TABLE "home_sections" CASCADE;
  DROP TABLE "home" CASCADE;
  DROP TABLE "home_rels" CASCADE;
  DROP TABLE "_home_v_version_focus_items" CASCADE;
  DROP TABLE "_home_v_version_sections" CASCADE;
  DROP TABLE "_home_v" CASCADE;
  DROP TABLE "_home_v_rels" CASCADE;
  DROP INDEX "media_sizes_hero_390_sizes_hero_390_filename_idx";
  DROP INDEX "media_sizes_hero_768_sizes_hero_768_filename_idx";
  DROP INDEX "media_sizes_hero_1440_sizes_hero_1440_filename_idx";
  DROP INDEX "media_sizes_hero_1920_sizes_hero_1920_filename_idx";
  ALTER TABLE "media" DROP COLUMN "sizes_hero_390_url";
  ALTER TABLE "media" DROP COLUMN "sizes_hero_390_width";
  ALTER TABLE "media" DROP COLUMN "sizes_hero_390_height";
  ALTER TABLE "media" DROP COLUMN "sizes_hero_390_mime_type";
  ALTER TABLE "media" DROP COLUMN "sizes_hero_390_filesize";
  ALTER TABLE "media" DROP COLUMN "sizes_hero_390_filename";
  ALTER TABLE "media" DROP COLUMN "sizes_hero_768_url";
  ALTER TABLE "media" DROP COLUMN "sizes_hero_768_width";
  ALTER TABLE "media" DROP COLUMN "sizes_hero_768_height";
  ALTER TABLE "media" DROP COLUMN "sizes_hero_768_mime_type";
  ALTER TABLE "media" DROP COLUMN "sizes_hero_768_filesize";
  ALTER TABLE "media" DROP COLUMN "sizes_hero_768_filename";
  ALTER TABLE "media" DROP COLUMN "sizes_hero_1440_url";
  ALTER TABLE "media" DROP COLUMN "sizes_hero_1440_width";
  ALTER TABLE "media" DROP COLUMN "sizes_hero_1440_height";
  ALTER TABLE "media" DROP COLUMN "sizes_hero_1440_mime_type";
  ALTER TABLE "media" DROP COLUMN "sizes_hero_1440_filesize";
  ALTER TABLE "media" DROP COLUMN "sizes_hero_1440_filename";
  ALTER TABLE "media" DROP COLUMN "sizes_hero_1920_url";
  ALTER TABLE "media" DROP COLUMN "sizes_hero_1920_width";
  ALTER TABLE "media" DROP COLUMN "sizes_hero_1920_height";
  ALTER TABLE "media" DROP COLUMN "sizes_hero_1920_mime_type";
  ALTER TABLE "media" DROP COLUMN "sizes_hero_1920_filesize";
  ALTER TABLE "media" DROP COLUMN "sizes_hero_1920_filename";
  DROP TYPE "public"."enum_home_focus_items_target";
  DROP TYPE "public"."enum_home_sections_section";
  DROP TYPE "public"."enum_home_primary_action_target";
  DROP TYPE "public"."enum_home_secondary_action_target";
  DROP TYPE "public"."enum_home_scrim";
  DROP TYPE "public"."enum_home_motion_level";
  DROP TYPE "public"."enum_home_status";
  DROP TYPE "public"."enum__home_v_version_focus_items_target";
  DROP TYPE "public"."enum__home_v_version_sections_section";
  DROP TYPE "public"."enum__home_v_version_primary_action_target";
  DROP TYPE "public"."enum__home_v_version_secondary_action_target";
  DROP TYPE "public"."enum__home_v_version_scrim";
  DROP TYPE "public"."enum__home_v_version_motion_level";
  DROP TYPE "public"."enum__home_v_version_status";`)
}
