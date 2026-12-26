import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_tours_next" AS ENUM('cv', 'contact', 'research', 'projects', 'exhibits', 'credentials');
  CREATE TYPE "public"."enum_tours_visibility" AS ENUM('private', 'public');
  CREATE TYPE "public"."enum_tours_verification" AS ENUM('unverified', 'verified');
  CREATE TYPE "public"."enum_tours_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__tours_v_version_next" AS ENUM('cv', 'contact', 'research', 'projects', 'exhibits', 'credentials');
  CREATE TYPE "public"."enum__tours_v_version_visibility" AS ENUM('private', 'public');
  CREATE TYPE "public"."enum__tours_v_version_verification" AS ENUM('unverified', 'verified');
  CREATE TYPE "public"."enum__tours_v_version_status" AS ENUM('draft', 'published');
  ALTER TYPE "public"."enum_navigation_items_page" ADD VALUE 'tours';
  ALTER TYPE "public"."enum__navigation_v_version_items_page" ADD VALUE 'tours';
  ALTER TYPE "public"."enum_home_sections_section" ADD VALUE 'tours';
  ALTER TYPE "public"."enum__home_v_version_sections_section" ADD VALUE 'tours';
  CREATE TABLE "tours_stops" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"address" varchar,
  	"part" varchar,
  	"say" varchar,
  	"title" varchar,
  	"minutes" numeric DEFAULT 2,
  	"short" boolean DEFAULT false
  );
  
  CREATE TABLE "tours" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"question" varchar,
  	"lede" varchar,
  	"ending" varchar,
  	"limits" varchar,
  	"next" "enum_tours_next" DEFAULT 'contact',
  	"sources" varchar,
  	"internal_notes" varchar,
  	"visibility" "enum_tours_visibility" DEFAULT 'private',
  	"slug" varchar,
  	"order" numeric,
  	"search_terms" varchar,
  	"verification" "enum_tours_verification" DEFAULT 'unverified',
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_tours_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "_tours_v_version_stops" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"address" varchar,
  	"part" varchar,
  	"say" varchar,
  	"title" varchar,
  	"minutes" numeric DEFAULT 2,
  	"short" boolean DEFAULT false,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_tours_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_title" varchar,
  	"version_question" varchar,
  	"version_lede" varchar,
  	"version_ending" varchar,
  	"version_limits" varchar,
  	"version_next" "enum__tours_v_version_next" DEFAULT 'contact',
  	"version_sources" varchar,
  	"version_internal_notes" varchar,
  	"version_visibility" "enum__tours_v_version_visibility" DEFAULT 'private',
  	"version_slug" varchar,
  	"version_order" numeric,
  	"version_search_terms" varchar,
  	"version_verification" "enum__tours_v_version_verification" DEFAULT 'unverified',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__tours_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "tours_id" integer;
  ALTER TABLE "tours_stops" ADD CONSTRAINT "tours_stops_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."tours"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_tours_v_version_stops" ADD CONSTRAINT "_tours_v_version_stops_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_tours_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_tours_v" ADD CONSTRAINT "_tours_v_parent_id_tours_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."tours"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "tours_stops_order_idx" ON "tours_stops" USING btree ("_order");
  CREATE INDEX "tours_stops_parent_id_idx" ON "tours_stops" USING btree ("_parent_id");
  CREATE INDEX "tours_visibility_idx" ON "tours" USING btree ("visibility");
  CREATE UNIQUE INDEX "tours_slug_idx" ON "tours" USING btree ("slug");
  CREATE INDEX "tours_order_idx" ON "tours" USING btree ("order");
  CREATE INDEX "tours_updated_at_idx" ON "tours" USING btree ("updated_at");
  CREATE INDEX "tours_created_at_idx" ON "tours" USING btree ("created_at");
  CREATE INDEX "tours__status_idx" ON "tours" USING btree ("_status");
  CREATE INDEX "_tours_v_version_stops_order_idx" ON "_tours_v_version_stops" USING btree ("_order");
  CREATE INDEX "_tours_v_version_stops_parent_id_idx" ON "_tours_v_version_stops" USING btree ("_parent_id");
  CREATE INDEX "_tours_v_parent_idx" ON "_tours_v" USING btree ("parent_id");
  CREATE INDEX "_tours_v_version_version_visibility_idx" ON "_tours_v" USING btree ("version_visibility");
  CREATE INDEX "_tours_v_version_version_slug_idx" ON "_tours_v" USING btree ("version_slug");
  CREATE INDEX "_tours_v_version_version_order_idx" ON "_tours_v" USING btree ("version_order");
  CREATE INDEX "_tours_v_version_version_updated_at_idx" ON "_tours_v" USING btree ("version_updated_at");
  CREATE INDEX "_tours_v_version_version_created_at_idx" ON "_tours_v" USING btree ("version_created_at");
  CREATE INDEX "_tours_v_version_version__status_idx" ON "_tours_v" USING btree ("version__status");
  CREATE INDEX "_tours_v_created_at_idx" ON "_tours_v" USING btree ("created_at");
  CREATE INDEX "_tours_v_updated_at_idx" ON "_tours_v" USING btree ("updated_at");
  CREATE INDEX "_tours_v_latest_idx" ON "_tours_v" USING btree ("latest");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_tours_fk" FOREIGN KEY ("tours_id") REFERENCES "public"."tours"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_tours_id_idx" ON "payload_locked_documents_rels" USING btree ("tours_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "tours_stops" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "tours" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_tours_v_version_stops" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_tours_v" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "tours_stops" CASCADE;
  DROP TABLE "tours" CASCADE;
  DROP TABLE "_tours_v_version_stops" CASCADE;
  DROP TABLE "_tours_v" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_tours_fk";
  
  ALTER TABLE "navigation_items" ALTER COLUMN "page" SET DATA TYPE text;
  DROP TYPE "public"."enum_navigation_items_page";
  CREATE TYPE "public"."enum_navigation_items_page" AS ENUM('projects', 'research', 'experience', 'education', 'skills', 'credentials', 'writing', 'about', 'cv', 'colophon', 'exhibits', 'words');
  ALTER TABLE "navigation_items" ALTER COLUMN "page" SET DATA TYPE "public"."enum_navigation_items_page" USING "page"::"public"."enum_navigation_items_page";
  ALTER TABLE "_navigation_v_version_items" ALTER COLUMN "page" SET DATA TYPE text;
  DROP TYPE "public"."enum__navigation_v_version_items_page";
  CREATE TYPE "public"."enum__navigation_v_version_items_page" AS ENUM('projects', 'research', 'experience', 'education', 'skills', 'credentials', 'writing', 'about', 'cv', 'colophon', 'exhibits', 'words');
  ALTER TABLE "_navigation_v_version_items" ALTER COLUMN "page" SET DATA TYPE "public"."enum__navigation_v_version_items_page" USING "page"::"public"."enum__navigation_v_version_items_page";
  ALTER TABLE "home_sections" ALTER COLUMN "section" SET DATA TYPE text;
  DROP TYPE "public"."enum_home_sections_section";
  CREATE TYPE "public"."enum_home_sections_section" AS ENUM('hero', 'focus', 'flagships', 'feature', 'capabilities', 'record', 'credentials', 'contact', 'desk', 'axiis', 'fxil', 'bench', 'method');
  ALTER TABLE "home_sections" ALTER COLUMN "section" SET DATA TYPE "public"."enum_home_sections_section" USING "section"::"public"."enum_home_sections_section";
  ALTER TABLE "_home_v_version_sections" ALTER COLUMN "section" SET DATA TYPE text;
  DROP TYPE "public"."enum__home_v_version_sections_section";
  CREATE TYPE "public"."enum__home_v_version_sections_section" AS ENUM('hero', 'focus', 'flagships', 'feature', 'capabilities', 'record', 'credentials', 'contact', 'desk', 'axiis', 'fxil', 'bench', 'method');
  ALTER TABLE "_home_v_version_sections" ALTER COLUMN "section" SET DATA TYPE "public"."enum__home_v_version_sections_section" USING "section"::"public"."enum__home_v_version_sections_section";
  DROP INDEX "payload_locked_documents_rels_tours_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "tours_id";
  DROP TYPE "public"."enum_tours_next";
  DROP TYPE "public"."enum_tours_visibility";
  DROP TYPE "public"."enum_tours_verification";
  DROP TYPE "public"."enum_tours_status";
  DROP TYPE "public"."enum__tours_v_version_next";
  DROP TYPE "public"."enum__tours_v_version_visibility";
  DROP TYPE "public"."enum__tours_v_version_verification";
  DROP TYPE "public"."enum__tours_v_version_status";`)
}
