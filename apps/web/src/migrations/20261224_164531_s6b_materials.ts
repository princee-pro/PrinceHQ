import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_materials_kind" AS ENUM('notebook', 'document', 'cv');
  CREATE TYPE "public"."enum_materials_visibility" AS ENUM('private', 'public');
  CREATE TYPE "public"."enum_materials_verification" AS ENUM('unverified', 'verified');
  CREATE TYPE "public"."enum_materials_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__materials_v_version_kind" AS ENUM('notebook', 'document', 'cv');
  CREATE TYPE "public"."enum__materials_v_version_visibility" AS ENUM('private', 'public');
  CREATE TYPE "public"."enum__materials_v_version_verification" AS ENUM('unverified', 'verified');
  CREATE TYPE "public"."enum__materials_v_version_status" AS ENUM('draft', 'published');
  CREATE TABLE "projects_blocks_material" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"material_id" integer,
  	"block_name" varchar
  );
  
  CREATE TABLE "_projects_v_blocks_material" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"material_id" integer,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "rooms_blocks_material" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"material_id" integer,
  	"block_name" varchar
  );
  
  CREATE TABLE "_rooms_v_blocks_material" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"material_id" integer,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "materials_facts" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"value" varchar
  );
  
  CREATE TABLE "materials_contents" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"part" varchar,
  	"says" varchar
  );
  
  CREATE TABLE "materials_limits" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"limit" varchar
  );
  
  CREATE TABLE "materials" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"slug" varchar,
  	"kind" "enum_materials_kind" DEFAULT 'document',
  	"project_id" integer,
  	"summary" varchar,
  	"version" varchar,
  	"version_date" timestamp(3) with time zone,
  	"terms" varchar,
  	"file_id" integer,
  	"checked_privacy" boolean DEFAULT false,
  	"checked_licence" boolean DEFAULT false,
  	"checked_publication" boolean DEFAULT false,
  	"offer_download" boolean DEFAULT false,
  	"file_name" varchar,
  	"file_bytes" numeric,
  	"checked_sha256" varchar,
  	"visibility" "enum_materials_visibility" DEFAULT 'private',
  	"verification" "enum_materials_verification" DEFAULT 'unverified',
  	"search_terms" varchar,
  	"sources" varchar,
  	"internal_notes" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_materials_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "_materials_v_version_facts" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"value" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_materials_v_version_contents" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"part" varchar,
  	"says" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_materials_v_version_limits" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"limit" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_materials_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_title" varchar,
  	"version_slug" varchar,
  	"version_kind" "enum__materials_v_version_kind" DEFAULT 'document',
  	"version_project_id" integer,
  	"version_summary" varchar,
  	"version_version" varchar,
  	"version_version_date" timestamp(3) with time zone,
  	"version_terms" varchar,
  	"version_file_id" integer,
  	"version_checked_privacy" boolean DEFAULT false,
  	"version_checked_licence" boolean DEFAULT false,
  	"version_checked_publication" boolean DEFAULT false,
  	"version_offer_download" boolean DEFAULT false,
  	"version_file_name" varchar,
  	"version_file_bytes" numeric,
  	"version_checked_sha256" varchar,
  	"version_visibility" "enum__materials_v_version_visibility" DEFAULT 'private',
  	"version_verification" "enum__materials_v_version_verification" DEFAULT 'unverified',
  	"version_search_terms" varchar,
  	"version_sources" varchar,
  	"version_internal_notes" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__materials_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "files" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"sha256" varchar,
  	"note" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "materials_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "files_id" integer;
  ALTER TABLE "projects_blocks_material" ADD CONSTRAINT "projects_blocks_material_material_id_materials_id_fk" FOREIGN KEY ("material_id") REFERENCES "public"."materials"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "projects_blocks_material" ADD CONSTRAINT "projects_blocks_material_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_blocks_material" ADD CONSTRAINT "_projects_v_blocks_material_material_id_materials_id_fk" FOREIGN KEY ("material_id") REFERENCES "public"."materials"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_projects_v_blocks_material" ADD CONSTRAINT "_projects_v_blocks_material_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "rooms_blocks_material" ADD CONSTRAINT "rooms_blocks_material_material_id_materials_id_fk" FOREIGN KEY ("material_id") REFERENCES "public"."materials"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "rooms_blocks_material" ADD CONSTRAINT "rooms_blocks_material_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."rooms"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_rooms_v_blocks_material" ADD CONSTRAINT "_rooms_v_blocks_material_material_id_materials_id_fk" FOREIGN KEY ("material_id") REFERENCES "public"."materials"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_rooms_v_blocks_material" ADD CONSTRAINT "_rooms_v_blocks_material_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_rooms_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "materials_facts" ADD CONSTRAINT "materials_facts_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."materials"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "materials_contents" ADD CONSTRAINT "materials_contents_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."materials"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "materials_limits" ADD CONSTRAINT "materials_limits_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."materials"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "materials" ADD CONSTRAINT "materials_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "materials" ADD CONSTRAINT "materials_file_id_files_id_fk" FOREIGN KEY ("file_id") REFERENCES "public"."files"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_materials_v_version_facts" ADD CONSTRAINT "_materials_v_version_facts_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_materials_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_materials_v_version_contents" ADD CONSTRAINT "_materials_v_version_contents_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_materials_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_materials_v_version_limits" ADD CONSTRAINT "_materials_v_version_limits_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_materials_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_materials_v" ADD CONSTRAINT "_materials_v_parent_id_materials_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."materials"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_materials_v" ADD CONSTRAINT "_materials_v_version_project_id_projects_id_fk" FOREIGN KEY ("version_project_id") REFERENCES "public"."projects"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_materials_v" ADD CONSTRAINT "_materials_v_version_file_id_files_id_fk" FOREIGN KEY ("version_file_id") REFERENCES "public"."files"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "projects_blocks_material_order_idx" ON "projects_blocks_material" USING btree ("_order");
  CREATE INDEX "projects_blocks_material_parent_id_idx" ON "projects_blocks_material" USING btree ("_parent_id");
  CREATE INDEX "projects_blocks_material_path_idx" ON "projects_blocks_material" USING btree ("_path");
  CREATE INDEX "projects_blocks_material_material_idx" ON "projects_blocks_material" USING btree ("material_id");
  CREATE INDEX "_projects_v_blocks_material_order_idx" ON "_projects_v_blocks_material" USING btree ("_order");
  CREATE INDEX "_projects_v_blocks_material_parent_id_idx" ON "_projects_v_blocks_material" USING btree ("_parent_id");
  CREATE INDEX "_projects_v_blocks_material_path_idx" ON "_projects_v_blocks_material" USING btree ("_path");
  CREATE INDEX "_projects_v_blocks_material_material_idx" ON "_projects_v_blocks_material" USING btree ("material_id");
  CREATE INDEX "rooms_blocks_material_order_idx" ON "rooms_blocks_material" USING btree ("_order");
  CREATE INDEX "rooms_blocks_material_parent_id_idx" ON "rooms_blocks_material" USING btree ("_parent_id");
  CREATE INDEX "rooms_blocks_material_path_idx" ON "rooms_blocks_material" USING btree ("_path");
  CREATE INDEX "rooms_blocks_material_material_idx" ON "rooms_blocks_material" USING btree ("material_id");
  CREATE INDEX "_rooms_v_blocks_material_order_idx" ON "_rooms_v_blocks_material" USING btree ("_order");
  CREATE INDEX "_rooms_v_blocks_material_parent_id_idx" ON "_rooms_v_blocks_material" USING btree ("_parent_id");
  CREATE INDEX "_rooms_v_blocks_material_path_idx" ON "_rooms_v_blocks_material" USING btree ("_path");
  CREATE INDEX "_rooms_v_blocks_material_material_idx" ON "_rooms_v_blocks_material" USING btree ("material_id");
  CREATE INDEX "materials_facts_order_idx" ON "materials_facts" USING btree ("_order");
  CREATE INDEX "materials_facts_parent_id_idx" ON "materials_facts" USING btree ("_parent_id");
  CREATE INDEX "materials_contents_order_idx" ON "materials_contents" USING btree ("_order");
  CREATE INDEX "materials_contents_parent_id_idx" ON "materials_contents" USING btree ("_parent_id");
  CREATE INDEX "materials_limits_order_idx" ON "materials_limits" USING btree ("_order");
  CREATE INDEX "materials_limits_parent_id_idx" ON "materials_limits" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "materials_slug_idx" ON "materials" USING btree ("slug");
  CREATE INDEX "materials_project_idx" ON "materials" USING btree ("project_id");
  CREATE INDEX "materials_file_idx" ON "materials" USING btree ("file_id");
  CREATE INDEX "materials_visibility_idx" ON "materials" USING btree ("visibility");
  CREATE INDEX "materials_updated_at_idx" ON "materials" USING btree ("updated_at");
  CREATE INDEX "materials_created_at_idx" ON "materials" USING btree ("created_at");
  CREATE INDEX "materials__status_idx" ON "materials" USING btree ("_status");
  CREATE INDEX "_materials_v_version_facts_order_idx" ON "_materials_v_version_facts" USING btree ("_order");
  CREATE INDEX "_materials_v_version_facts_parent_id_idx" ON "_materials_v_version_facts" USING btree ("_parent_id");
  CREATE INDEX "_materials_v_version_contents_order_idx" ON "_materials_v_version_contents" USING btree ("_order");
  CREATE INDEX "_materials_v_version_contents_parent_id_idx" ON "_materials_v_version_contents" USING btree ("_parent_id");
  CREATE INDEX "_materials_v_version_limits_order_idx" ON "_materials_v_version_limits" USING btree ("_order");
  CREATE INDEX "_materials_v_version_limits_parent_id_idx" ON "_materials_v_version_limits" USING btree ("_parent_id");
  CREATE INDEX "_materials_v_parent_idx" ON "_materials_v" USING btree ("parent_id");
  CREATE INDEX "_materials_v_version_version_slug_idx" ON "_materials_v" USING btree ("version_slug");
  CREATE INDEX "_materials_v_version_version_project_idx" ON "_materials_v" USING btree ("version_project_id");
  CREATE INDEX "_materials_v_version_version_file_idx" ON "_materials_v" USING btree ("version_file_id");
  CREATE INDEX "_materials_v_version_version_visibility_idx" ON "_materials_v" USING btree ("version_visibility");
  CREATE INDEX "_materials_v_version_version_updated_at_idx" ON "_materials_v" USING btree ("version_updated_at");
  CREATE INDEX "_materials_v_version_version_created_at_idx" ON "_materials_v" USING btree ("version_created_at");
  CREATE INDEX "_materials_v_version_version__status_idx" ON "_materials_v" USING btree ("version__status");
  CREATE INDEX "_materials_v_created_at_idx" ON "_materials_v" USING btree ("created_at");
  CREATE INDEX "_materials_v_updated_at_idx" ON "_materials_v" USING btree ("updated_at");
  CREATE INDEX "_materials_v_latest_idx" ON "_materials_v" USING btree ("latest");
  CREATE INDEX "files_updated_at_idx" ON "files" USING btree ("updated_at");
  CREATE INDEX "files_created_at_idx" ON "files" USING btree ("created_at");
  CREATE UNIQUE INDEX "files_filename_idx" ON "files" USING btree ("filename");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_materials_fk" FOREIGN KEY ("materials_id") REFERENCES "public"."materials"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_files_fk" FOREIGN KEY ("files_id") REFERENCES "public"."files"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_materials_id_idx" ON "payload_locked_documents_rels" USING btree ("materials_id");
  CREATE INDEX "payload_locked_documents_rels_files_id_idx" ON "payload_locked_documents_rels" USING btree ("files_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "projects_blocks_material" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_projects_v_blocks_material" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "rooms_blocks_material" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_rooms_v_blocks_material" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "materials_facts" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "materials_contents" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "materials_limits" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "materials" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_materials_v_version_facts" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_materials_v_version_contents" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_materials_v_version_limits" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_materials_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "files" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "projects_blocks_material" CASCADE;
  DROP TABLE "_projects_v_blocks_material" CASCADE;
  DROP TABLE "rooms_blocks_material" CASCADE;
  DROP TABLE "_rooms_v_blocks_material" CASCADE;
  DROP TABLE "materials_facts" CASCADE;
  DROP TABLE "materials_contents" CASCADE;
  DROP TABLE "materials_limits" CASCADE;
  DROP TABLE "materials" CASCADE;
  DROP TABLE "_materials_v_version_facts" CASCADE;
  DROP TABLE "_materials_v_version_contents" CASCADE;
  DROP TABLE "_materials_v_version_limits" CASCADE;
  DROP TABLE "_materials_v" CASCADE;
  DROP TABLE "files" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_materials_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_files_fk";
  
  DROP INDEX "payload_locked_documents_rels_materials_id_idx";
  DROP INDEX "payload_locked_documents_rels_files_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "materials_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "files_id";
  DROP TYPE "public"."enum_materials_kind";
  DROP TYPE "public"."enum_materials_visibility";
  DROP TYPE "public"."enum_materials_verification";
  DROP TYPE "public"."enum_materials_status";
  DROP TYPE "public"."enum__materials_v_version_kind";
  DROP TYPE "public"."enum__materials_v_version_visibility";
  DROP TYPE "public"."enum__materials_v_version_verification";
  DROP TYPE "public"."enum__materials_v_version_status";`)
}
