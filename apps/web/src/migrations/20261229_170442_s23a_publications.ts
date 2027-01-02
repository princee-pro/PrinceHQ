import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_projects_stage" AS ENUM('public', 'candidate', 'local', 'development', 'research', 'proposed');
  CREATE TYPE "public"."enum__projects_v_version_stage" AS ENUM('public', 'candidate', 'local', 'development', 'research', 'proposed');
  CREATE TYPE "public"."enum_publications_subjects" AS ENUM('machine-learning', 'deep-learning', 'reinforcement-learning', 'agentic-ai', 'language-models', 'evaluation', 'data-science', 'statistics', 'causal-inference', 'computational-methods', 'quantitative', 'software-architecture', 'distributed-systems', 'algorithms', 'responsible-ai');
  CREATE TYPE "public"."enum_publications_blocks_chart_kind" AS ENUM('lines', 'dots', 'cells');
  CREATE TYPE "public"."enum_publications_blocks_chart_scale" AS ENUM('linear', 'log');
  CREATE TYPE "public"."enum_publications_visibility" AS ENUM('private', 'public');
  CREATE TYPE "public"."enum_publications_kind" AS ENUM('investigation', 'experiment', 'report', 'review', 'article', 'note', 'demonstration', 'working-paper', 'question', 'proposal');
  CREATE TYPE "public"."enum_publications_progress" AS ENUM('complete', 'ongoing', 'proposed');
  CREATE TYPE "public"."enum_publications_verification" AS ENUM('unverified', 'verified');
  CREATE TYPE "public"."enum_publications_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__publications_v_version_subjects" AS ENUM('machine-learning', 'deep-learning', 'reinforcement-learning', 'agentic-ai', 'language-models', 'evaluation', 'data-science', 'statistics', 'causal-inference', 'computational-methods', 'quantitative', 'software-architecture', 'distributed-systems', 'algorithms', 'responsible-ai');
  CREATE TYPE "public"."enum__publications_v_blocks_chart_kind" AS ENUM('lines', 'dots', 'cells');
  CREATE TYPE "public"."enum__publications_v_blocks_chart_scale" AS ENUM('linear', 'log');
  CREATE TYPE "public"."enum__publications_v_version_visibility" AS ENUM('private', 'public');
  CREATE TYPE "public"."enum__publications_v_version_kind" AS ENUM('investigation', 'experiment', 'report', 'review', 'article', 'note', 'demonstration', 'working-paper', 'question', 'proposal');
  CREATE TYPE "public"."enum__publications_v_version_progress" AS ENUM('complete', 'ongoing', 'proposed');
  CREATE TYPE "public"."enum__publications_v_version_verification" AS ENUM('unverified', 'verified');
  CREATE TYPE "public"."enum__publications_v_version_status" AS ENUM('draft', 'published');
  ALTER TYPE "public"."enum_home_sections_section" ADD VALUE 'research';
  ALTER TYPE "public"."enum_home_sections_section" ADD VALUE 'recent';
  ALTER TYPE "public"."enum_home_focus_items_target" ADD VALUE 'research' BEFORE 'writing';
  ALTER TYPE "public"."enum_home_primary_action_target" ADD VALUE 'research' BEFORE 'writing';
  ALTER TYPE "public"."enum_home_secondary_action_target" ADD VALUE 'research' BEFORE 'writing';
  ALTER TYPE "public"."enum__home_v_version_sections_section" ADD VALUE 'research';
  ALTER TYPE "public"."enum__home_v_version_sections_section" ADD VALUE 'recent';
  ALTER TYPE "public"."enum__home_v_version_focus_items_target" ADD VALUE 'research' BEFORE 'writing';
  ALTER TYPE "public"."enum__home_v_version_primary_action_target" ADD VALUE 'research' BEFORE 'writing';
  ALTER TYPE "public"."enum__home_v_version_secondary_action_target" ADD VALUE 'research' BEFORE 'writing';
  CREATE TABLE "publications_subjects" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_publications_subjects",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "publications_blocks_prose" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"body" jsonb,
  	"block_name" varchar
  );
  
  CREATE TABLE "publications_blocks_equation" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"tex" varchar,
  	"words" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "publications_blocks_chart" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"caption" varchar,
  	"kind" "enum_publications_blocks_chart_kind" DEFAULT 'lines',
  	"scale" "enum_publications_blocks_chart_scale" DEFAULT 'linear',
  	"percent" boolean DEFAULT false,
  	"x_label" varchar,
  	"y_label" varchar,
  	"from" numeric,
  	"to" numeric,
  	"mark" numeric,
  	"mark_label" varchar,
  	"data" varchar,
  	"source" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "publications_blocks_table" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"caption" varchar,
  	"rows" varchar,
  	"note" varchar,
  	"look" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "publications_blocks_code" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"language" varchar,
  	"code" varchar,
  	"caption" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "publications_blocks_callout" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"text" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "publications_blocks_figure" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"image_id" integer,
  	"caption" varchar,
  	"credit" varchar,
  	"reconstruction" boolean DEFAULT false,
  	"look" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "publications_blocks_interface_study" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"exhibit_key" varchar,
  	"caption" varchar,
  	"look" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "publications_references" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"authors" varchar,
  	"title" varchar,
  	"where" varchar,
  	"year" numeric,
  	"url" varchar
  );
  
  CREATE TABLE "publications" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"abstract" varchar,
  	"question" varchar,
  	"finding" varchar,
  	"data_source" varchar,
  	"reproduce" varchar,
  	"code_url" varchar,
  	"assistance" varchar,
  	"reviewed" boolean DEFAULT false,
  	"reviewed_on" timestamp(3) with time zone,
  	"visibility" "enum_publications_visibility" DEFAULT 'private',
  	"kind" "enum_publications_kind" DEFAULT 'investigation',
  	"progress" "enum_publications_progress" DEFAULT 'ongoing',
  	"published_on" timestamp(3) with time zone,
  	"version" varchar,
  	"featured" boolean DEFAULT false,
  	"slug" varchar,
  	"search_terms" varchar,
  	"verification" "enum_publications_verification" DEFAULT 'unverified',
  	"sources" varchar,
  	"internal_notes" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_publications_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "publications_texts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "publications_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"materials_id" integer,
  	"projects_id" integer,
  	"skills_id" integer,
  	"publications_id" integer
  );
  
  CREATE TABLE "_publications_v_version_subjects" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum__publications_v_version_subjects",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "_publications_v_blocks_prose" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"body" jsonb,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_publications_v_blocks_equation" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"tex" varchar,
  	"words" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_publications_v_blocks_chart" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"caption" varchar,
  	"kind" "enum__publications_v_blocks_chart_kind" DEFAULT 'lines',
  	"scale" "enum__publications_v_blocks_chart_scale" DEFAULT 'linear',
  	"percent" boolean DEFAULT false,
  	"x_label" varchar,
  	"y_label" varchar,
  	"from" numeric,
  	"to" numeric,
  	"mark" numeric,
  	"mark_label" varchar,
  	"data" varchar,
  	"source" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_publications_v_blocks_table" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"caption" varchar,
  	"rows" varchar,
  	"note" varchar,
  	"look" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_publications_v_blocks_code" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"language" varchar,
  	"code" varchar,
  	"caption" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_publications_v_blocks_callout" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"text" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_publications_v_blocks_figure" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"image_id" integer,
  	"caption" varchar,
  	"credit" varchar,
  	"reconstruction" boolean DEFAULT false,
  	"look" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_publications_v_blocks_interface_study" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"exhibit_key" varchar,
  	"caption" varchar,
  	"look" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_publications_v_version_references" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"authors" varchar,
  	"title" varchar,
  	"where" varchar,
  	"year" numeric,
  	"url" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_publications_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_title" varchar,
  	"version_abstract" varchar,
  	"version_question" varchar,
  	"version_finding" varchar,
  	"version_data_source" varchar,
  	"version_reproduce" varchar,
  	"version_code_url" varchar,
  	"version_assistance" varchar,
  	"version_reviewed" boolean DEFAULT false,
  	"version_reviewed_on" timestamp(3) with time zone,
  	"version_visibility" "enum__publications_v_version_visibility" DEFAULT 'private',
  	"version_kind" "enum__publications_v_version_kind" DEFAULT 'investigation',
  	"version_progress" "enum__publications_v_version_progress" DEFAULT 'ongoing',
  	"version_published_on" timestamp(3) with time zone,
  	"version_version" varchar,
  	"version_featured" boolean DEFAULT false,
  	"version_slug" varchar,
  	"version_search_terms" varchar,
  	"version_verification" "enum__publications_v_version_verification" DEFAULT 'unverified',
  	"version_sources" varchar,
  	"version_internal_notes" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__publications_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "_publications_v_texts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "_publications_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"materials_id" integer,
  	"projects_id" integer,
  	"skills_id" integer,
  	"publications_id" integer
  );
  
  ALTER TABLE "projects" ADD COLUMN "problem" varchar;
  ALTER TABLE "projects" ADD COLUMN "stage" "enum_projects_stage";
  ALTER TABLE "_projects_v" ADD COLUMN "version_problem" varchar;
  ALTER TABLE "_projects_v" ADD COLUMN "version_stage" "enum__projects_v_version_stage";
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "publications_id" integer;
  ALTER TABLE "publications_subjects" ADD CONSTRAINT "publications_subjects_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."publications"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "publications_blocks_prose" ADD CONSTRAINT "publications_blocks_prose_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."publications"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "publications_blocks_equation" ADD CONSTRAINT "publications_blocks_equation_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."publications"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "publications_blocks_chart" ADD CONSTRAINT "publications_blocks_chart_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."publications"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "publications_blocks_table" ADD CONSTRAINT "publications_blocks_table_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."publications"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "publications_blocks_code" ADD CONSTRAINT "publications_blocks_code_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."publications"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "publications_blocks_callout" ADD CONSTRAINT "publications_blocks_callout_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."publications"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "publications_blocks_figure" ADD CONSTRAINT "publications_blocks_figure_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "publications_blocks_figure" ADD CONSTRAINT "publications_blocks_figure_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."publications"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "publications_blocks_interface_study" ADD CONSTRAINT "publications_blocks_interface_study_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."publications"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "publications_references" ADD CONSTRAINT "publications_references_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."publications"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "publications_texts" ADD CONSTRAINT "publications_texts_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."publications"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "publications_rels" ADD CONSTRAINT "publications_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."publications"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "publications_rels" ADD CONSTRAINT "publications_rels_materials_fk" FOREIGN KEY ("materials_id") REFERENCES "public"."materials"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "publications_rels" ADD CONSTRAINT "publications_rels_projects_fk" FOREIGN KEY ("projects_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "publications_rels" ADD CONSTRAINT "publications_rels_skills_fk" FOREIGN KEY ("skills_id") REFERENCES "public"."skills"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "publications_rels" ADD CONSTRAINT "publications_rels_publications_fk" FOREIGN KEY ("publications_id") REFERENCES "public"."publications"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_publications_v_version_subjects" ADD CONSTRAINT "_publications_v_version_subjects_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_publications_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_publications_v_blocks_prose" ADD CONSTRAINT "_publications_v_blocks_prose_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_publications_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_publications_v_blocks_equation" ADD CONSTRAINT "_publications_v_blocks_equation_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_publications_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_publications_v_blocks_chart" ADD CONSTRAINT "_publications_v_blocks_chart_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_publications_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_publications_v_blocks_table" ADD CONSTRAINT "_publications_v_blocks_table_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_publications_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_publications_v_blocks_code" ADD CONSTRAINT "_publications_v_blocks_code_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_publications_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_publications_v_blocks_callout" ADD CONSTRAINT "_publications_v_blocks_callout_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_publications_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_publications_v_blocks_figure" ADD CONSTRAINT "_publications_v_blocks_figure_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_publications_v_blocks_figure" ADD CONSTRAINT "_publications_v_blocks_figure_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_publications_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_publications_v_blocks_interface_study" ADD CONSTRAINT "_publications_v_blocks_interface_study_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_publications_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_publications_v_version_references" ADD CONSTRAINT "_publications_v_version_references_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_publications_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_publications_v" ADD CONSTRAINT "_publications_v_parent_id_publications_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."publications"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_publications_v_texts" ADD CONSTRAINT "_publications_v_texts_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_publications_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_publications_v_rels" ADD CONSTRAINT "_publications_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_publications_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_publications_v_rels" ADD CONSTRAINT "_publications_v_rels_materials_fk" FOREIGN KEY ("materials_id") REFERENCES "public"."materials"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_publications_v_rels" ADD CONSTRAINT "_publications_v_rels_projects_fk" FOREIGN KEY ("projects_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_publications_v_rels" ADD CONSTRAINT "_publications_v_rels_skills_fk" FOREIGN KEY ("skills_id") REFERENCES "public"."skills"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_publications_v_rels" ADD CONSTRAINT "_publications_v_rels_publications_fk" FOREIGN KEY ("publications_id") REFERENCES "public"."publications"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "publications_subjects_order_idx" ON "publications_subjects" USING btree ("order");
  CREATE INDEX "publications_subjects_parent_idx" ON "publications_subjects" USING btree ("parent_id");
  CREATE INDEX "publications_blocks_prose_order_idx" ON "publications_blocks_prose" USING btree ("_order");
  CREATE INDEX "publications_blocks_prose_parent_id_idx" ON "publications_blocks_prose" USING btree ("_parent_id");
  CREATE INDEX "publications_blocks_prose_path_idx" ON "publications_blocks_prose" USING btree ("_path");
  CREATE INDEX "publications_blocks_equation_order_idx" ON "publications_blocks_equation" USING btree ("_order");
  CREATE INDEX "publications_blocks_equation_parent_id_idx" ON "publications_blocks_equation" USING btree ("_parent_id");
  CREATE INDEX "publications_blocks_equation_path_idx" ON "publications_blocks_equation" USING btree ("_path");
  CREATE INDEX "publications_blocks_chart_order_idx" ON "publications_blocks_chart" USING btree ("_order");
  CREATE INDEX "publications_blocks_chart_parent_id_idx" ON "publications_blocks_chart" USING btree ("_parent_id");
  CREATE INDEX "publications_blocks_chart_path_idx" ON "publications_blocks_chart" USING btree ("_path");
  CREATE INDEX "publications_blocks_table_order_idx" ON "publications_blocks_table" USING btree ("_order");
  CREATE INDEX "publications_blocks_table_parent_id_idx" ON "publications_blocks_table" USING btree ("_parent_id");
  CREATE INDEX "publications_blocks_table_path_idx" ON "publications_blocks_table" USING btree ("_path");
  CREATE INDEX "publications_blocks_code_order_idx" ON "publications_blocks_code" USING btree ("_order");
  CREATE INDEX "publications_blocks_code_parent_id_idx" ON "publications_blocks_code" USING btree ("_parent_id");
  CREATE INDEX "publications_blocks_code_path_idx" ON "publications_blocks_code" USING btree ("_path");
  CREATE INDEX "publications_blocks_callout_order_idx" ON "publications_blocks_callout" USING btree ("_order");
  CREATE INDEX "publications_blocks_callout_parent_id_idx" ON "publications_blocks_callout" USING btree ("_parent_id");
  CREATE INDEX "publications_blocks_callout_path_idx" ON "publications_blocks_callout" USING btree ("_path");
  CREATE INDEX "publications_blocks_figure_order_idx" ON "publications_blocks_figure" USING btree ("_order");
  CREATE INDEX "publications_blocks_figure_parent_id_idx" ON "publications_blocks_figure" USING btree ("_parent_id");
  CREATE INDEX "publications_blocks_figure_path_idx" ON "publications_blocks_figure" USING btree ("_path");
  CREATE INDEX "publications_blocks_figure_image_idx" ON "publications_blocks_figure" USING btree ("image_id");
  CREATE INDEX "publications_blocks_interface_study_order_idx" ON "publications_blocks_interface_study" USING btree ("_order");
  CREATE INDEX "publications_blocks_interface_study_parent_id_idx" ON "publications_blocks_interface_study" USING btree ("_parent_id");
  CREATE INDEX "publications_blocks_interface_study_path_idx" ON "publications_blocks_interface_study" USING btree ("_path");
  CREATE INDEX "publications_references_order_idx" ON "publications_references" USING btree ("_order");
  CREATE INDEX "publications_references_parent_id_idx" ON "publications_references" USING btree ("_parent_id");
  CREATE INDEX "publications_visibility_idx" ON "publications" USING btree ("visibility");
  CREATE UNIQUE INDEX "publications_slug_idx" ON "publications" USING btree ("slug");
  CREATE INDEX "publications_updated_at_idx" ON "publications" USING btree ("updated_at");
  CREATE INDEX "publications_created_at_idx" ON "publications" USING btree ("created_at");
  CREATE INDEX "publications__status_idx" ON "publications" USING btree ("_status");
  CREATE INDEX "publications_texts_order_parent" ON "publications_texts" USING btree ("order","parent_id");
  CREATE INDEX "publications_rels_order_idx" ON "publications_rels" USING btree ("order");
  CREATE INDEX "publications_rels_parent_idx" ON "publications_rels" USING btree ("parent_id");
  CREATE INDEX "publications_rels_path_idx" ON "publications_rels" USING btree ("path");
  CREATE INDEX "publications_rels_materials_id_idx" ON "publications_rels" USING btree ("materials_id");
  CREATE INDEX "publications_rels_projects_id_idx" ON "publications_rels" USING btree ("projects_id");
  CREATE INDEX "publications_rels_skills_id_idx" ON "publications_rels" USING btree ("skills_id");
  CREATE INDEX "publications_rels_publications_id_idx" ON "publications_rels" USING btree ("publications_id");
  CREATE INDEX "_publications_v_version_subjects_order_idx" ON "_publications_v_version_subjects" USING btree ("order");
  CREATE INDEX "_publications_v_version_subjects_parent_idx" ON "_publications_v_version_subjects" USING btree ("parent_id");
  CREATE INDEX "_publications_v_blocks_prose_order_idx" ON "_publications_v_blocks_prose" USING btree ("_order");
  CREATE INDEX "_publications_v_blocks_prose_parent_id_idx" ON "_publications_v_blocks_prose" USING btree ("_parent_id");
  CREATE INDEX "_publications_v_blocks_prose_path_idx" ON "_publications_v_blocks_prose" USING btree ("_path");
  CREATE INDEX "_publications_v_blocks_equation_order_idx" ON "_publications_v_blocks_equation" USING btree ("_order");
  CREATE INDEX "_publications_v_blocks_equation_parent_id_idx" ON "_publications_v_blocks_equation" USING btree ("_parent_id");
  CREATE INDEX "_publications_v_blocks_equation_path_idx" ON "_publications_v_blocks_equation" USING btree ("_path");
  CREATE INDEX "_publications_v_blocks_chart_order_idx" ON "_publications_v_blocks_chart" USING btree ("_order");
  CREATE INDEX "_publications_v_blocks_chart_parent_id_idx" ON "_publications_v_blocks_chart" USING btree ("_parent_id");
  CREATE INDEX "_publications_v_blocks_chart_path_idx" ON "_publications_v_blocks_chart" USING btree ("_path");
  CREATE INDEX "_publications_v_blocks_table_order_idx" ON "_publications_v_blocks_table" USING btree ("_order");
  CREATE INDEX "_publications_v_blocks_table_parent_id_idx" ON "_publications_v_blocks_table" USING btree ("_parent_id");
  CREATE INDEX "_publications_v_blocks_table_path_idx" ON "_publications_v_blocks_table" USING btree ("_path");
  CREATE INDEX "_publications_v_blocks_code_order_idx" ON "_publications_v_blocks_code" USING btree ("_order");
  CREATE INDEX "_publications_v_blocks_code_parent_id_idx" ON "_publications_v_blocks_code" USING btree ("_parent_id");
  CREATE INDEX "_publications_v_blocks_code_path_idx" ON "_publications_v_blocks_code" USING btree ("_path");
  CREATE INDEX "_publications_v_blocks_callout_order_idx" ON "_publications_v_blocks_callout" USING btree ("_order");
  CREATE INDEX "_publications_v_blocks_callout_parent_id_idx" ON "_publications_v_blocks_callout" USING btree ("_parent_id");
  CREATE INDEX "_publications_v_blocks_callout_path_idx" ON "_publications_v_blocks_callout" USING btree ("_path");
  CREATE INDEX "_publications_v_blocks_figure_order_idx" ON "_publications_v_blocks_figure" USING btree ("_order");
  CREATE INDEX "_publications_v_blocks_figure_parent_id_idx" ON "_publications_v_blocks_figure" USING btree ("_parent_id");
  CREATE INDEX "_publications_v_blocks_figure_path_idx" ON "_publications_v_blocks_figure" USING btree ("_path");
  CREATE INDEX "_publications_v_blocks_figure_image_idx" ON "_publications_v_blocks_figure" USING btree ("image_id");
  CREATE INDEX "_publications_v_blocks_interface_study_order_idx" ON "_publications_v_blocks_interface_study" USING btree ("_order");
  CREATE INDEX "_publications_v_blocks_interface_study_parent_id_idx" ON "_publications_v_blocks_interface_study" USING btree ("_parent_id");
  CREATE INDEX "_publications_v_blocks_interface_study_path_idx" ON "_publications_v_blocks_interface_study" USING btree ("_path");
  CREATE INDEX "_publications_v_version_references_order_idx" ON "_publications_v_version_references" USING btree ("_order");
  CREATE INDEX "_publications_v_version_references_parent_id_idx" ON "_publications_v_version_references" USING btree ("_parent_id");
  CREATE INDEX "_publications_v_parent_idx" ON "_publications_v" USING btree ("parent_id");
  CREATE INDEX "_publications_v_version_version_visibility_idx" ON "_publications_v" USING btree ("version_visibility");
  CREATE INDEX "_publications_v_version_version_slug_idx" ON "_publications_v" USING btree ("version_slug");
  CREATE INDEX "_publications_v_version_version_updated_at_idx" ON "_publications_v" USING btree ("version_updated_at");
  CREATE INDEX "_publications_v_version_version_created_at_idx" ON "_publications_v" USING btree ("version_created_at");
  CREATE INDEX "_publications_v_version_version__status_idx" ON "_publications_v" USING btree ("version__status");
  CREATE INDEX "_publications_v_created_at_idx" ON "_publications_v" USING btree ("created_at");
  CREATE INDEX "_publications_v_updated_at_idx" ON "_publications_v" USING btree ("updated_at");
  CREATE INDEX "_publications_v_latest_idx" ON "_publications_v" USING btree ("latest");
  CREATE INDEX "_publications_v_texts_order_parent" ON "_publications_v_texts" USING btree ("order","parent_id");
  CREATE INDEX "_publications_v_rels_order_idx" ON "_publications_v_rels" USING btree ("order");
  CREATE INDEX "_publications_v_rels_parent_idx" ON "_publications_v_rels" USING btree ("parent_id");
  CREATE INDEX "_publications_v_rels_path_idx" ON "_publications_v_rels" USING btree ("path");
  CREATE INDEX "_publications_v_rels_materials_id_idx" ON "_publications_v_rels" USING btree ("materials_id");
  CREATE INDEX "_publications_v_rels_projects_id_idx" ON "_publications_v_rels" USING btree ("projects_id");
  CREATE INDEX "_publications_v_rels_skills_id_idx" ON "_publications_v_rels" USING btree ("skills_id");
  CREATE INDEX "_publications_v_rels_publications_id_idx" ON "_publications_v_rels" USING btree ("publications_id");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_publications_fk" FOREIGN KEY ("publications_id") REFERENCES "public"."publications"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_publications_id_idx" ON "payload_locked_documents_rels" USING btree ("publications_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "publications_subjects" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "publications_blocks_prose" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "publications_blocks_equation" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "publications_blocks_chart" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "publications_blocks_table" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "publications_blocks_code" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "publications_blocks_callout" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "publications_blocks_figure" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "publications_blocks_interface_study" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "publications_references" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "publications" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "publications_texts" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "publications_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_publications_v_version_subjects" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_publications_v_blocks_prose" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_publications_v_blocks_equation" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_publications_v_blocks_chart" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_publications_v_blocks_table" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_publications_v_blocks_code" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_publications_v_blocks_callout" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_publications_v_blocks_figure" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_publications_v_blocks_interface_study" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_publications_v_version_references" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_publications_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_publications_v_texts" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_publications_v_rels" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "publications_subjects" CASCADE;
  DROP TABLE "publications_blocks_prose" CASCADE;
  DROP TABLE "publications_blocks_equation" CASCADE;
  DROP TABLE "publications_blocks_chart" CASCADE;
  DROP TABLE "publications_blocks_table" CASCADE;
  DROP TABLE "publications_blocks_code" CASCADE;
  DROP TABLE "publications_blocks_callout" CASCADE;
  DROP TABLE "publications_blocks_figure" CASCADE;
  DROP TABLE "publications_blocks_interface_study" CASCADE;
  DROP TABLE "publications_references" CASCADE;
  DROP TABLE "publications" CASCADE;
  DROP TABLE "publications_texts" CASCADE;
  DROP TABLE "publications_rels" CASCADE;
  DROP TABLE "_publications_v_version_subjects" CASCADE;
  DROP TABLE "_publications_v_blocks_prose" CASCADE;
  DROP TABLE "_publications_v_blocks_equation" CASCADE;
  DROP TABLE "_publications_v_blocks_chart" CASCADE;
  DROP TABLE "_publications_v_blocks_table" CASCADE;
  DROP TABLE "_publications_v_blocks_code" CASCADE;
  DROP TABLE "_publications_v_blocks_callout" CASCADE;
  DROP TABLE "_publications_v_blocks_figure" CASCADE;
  DROP TABLE "_publications_v_blocks_interface_study" CASCADE;
  DROP TABLE "_publications_v_version_references" CASCADE;
  DROP TABLE "_publications_v" CASCADE;
  DROP TABLE "_publications_v_texts" CASCADE;
  DROP TABLE "_publications_v_rels" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_publications_fk";
  
  ALTER TABLE "home_sections" ALTER COLUMN "section" SET DATA TYPE text;
  DROP TYPE "public"."enum_home_sections_section";
  CREATE TYPE "public"."enum_home_sections_section" AS ENUM('hero', 'focus', 'flagships', 'feature', 'capabilities', 'record', 'credentials', 'contact', 'desk', 'axiis', 'fxil', 'bench', 'method', 'tours', 'sides');
  ALTER TABLE "home_sections" ALTER COLUMN "section" SET DATA TYPE "public"."enum_home_sections_section" USING "section"::"public"."enum_home_sections_section";
  ALTER TABLE "home_focus_items" ALTER COLUMN "target" SET DATA TYPE text;
  DROP TYPE "public"."enum_home_focus_items_target";
  CREATE TYPE "public"."enum_home_focus_items_target" AS ENUM('work', 'collections', 'laboratory', 'writing', 'record', 'record-experience', 'record-education', 'archive', 'cv', 'about', 'correspondence', 'ask', 'colophon');
  ALTER TABLE "home_focus_items" ALTER COLUMN "target" SET DATA TYPE "public"."enum_home_focus_items_target" USING "target"::"public"."enum_home_focus_items_target";
  ALTER TABLE "home" ALTER COLUMN "primary_action_target" SET DATA TYPE text;
  ALTER TABLE "home" ALTER COLUMN "primary_action_target" SET DEFAULT 'work'::text;
  DROP TYPE "public"."enum_home_primary_action_target";
  CREATE TYPE "public"."enum_home_primary_action_target" AS ENUM('work', 'collections', 'laboratory', 'writing', 'record', 'record-experience', 'record-education', 'archive', 'cv', 'about', 'correspondence', 'ask', 'colophon');
  ALTER TABLE "home" ALTER COLUMN "primary_action_target" SET DEFAULT 'work'::"public"."enum_home_primary_action_target";
  ALTER TABLE "home" ALTER COLUMN "primary_action_target" SET DATA TYPE "public"."enum_home_primary_action_target" USING "primary_action_target"::"public"."enum_home_primary_action_target";
  ALTER TABLE "home" ALTER COLUMN "secondary_action_target" SET DATA TYPE text;
  ALTER TABLE "home" ALTER COLUMN "secondary_action_target" SET DEFAULT 'record'::text;
  DROP TYPE "public"."enum_home_secondary_action_target";
  CREATE TYPE "public"."enum_home_secondary_action_target" AS ENUM('work', 'collections', 'laboratory', 'writing', 'record', 'record-experience', 'record-education', 'archive', 'cv', 'about', 'correspondence', 'ask', 'colophon');
  ALTER TABLE "home" ALTER COLUMN "secondary_action_target" SET DEFAULT 'record'::"public"."enum_home_secondary_action_target";
  ALTER TABLE "home" ALTER COLUMN "secondary_action_target" SET DATA TYPE "public"."enum_home_secondary_action_target" USING "secondary_action_target"::"public"."enum_home_secondary_action_target";
  ALTER TABLE "_home_v_version_sections" ALTER COLUMN "section" SET DATA TYPE text;
  DROP TYPE "public"."enum__home_v_version_sections_section";
  CREATE TYPE "public"."enum__home_v_version_sections_section" AS ENUM('hero', 'focus', 'flagships', 'feature', 'capabilities', 'record', 'credentials', 'contact', 'desk', 'axiis', 'fxil', 'bench', 'method', 'tours', 'sides');
  ALTER TABLE "_home_v_version_sections" ALTER COLUMN "section" SET DATA TYPE "public"."enum__home_v_version_sections_section" USING "section"::"public"."enum__home_v_version_sections_section";
  ALTER TABLE "_home_v_version_focus_items" ALTER COLUMN "target" SET DATA TYPE text;
  DROP TYPE "public"."enum__home_v_version_focus_items_target";
  CREATE TYPE "public"."enum__home_v_version_focus_items_target" AS ENUM('work', 'collections', 'laboratory', 'writing', 'record', 'record-experience', 'record-education', 'archive', 'cv', 'about', 'correspondence', 'ask', 'colophon');
  ALTER TABLE "_home_v_version_focus_items" ALTER COLUMN "target" SET DATA TYPE "public"."enum__home_v_version_focus_items_target" USING "target"::"public"."enum__home_v_version_focus_items_target";
  ALTER TABLE "_home_v" ALTER COLUMN "version_primary_action_target" SET DATA TYPE text;
  ALTER TABLE "_home_v" ALTER COLUMN "version_primary_action_target" SET DEFAULT 'work'::text;
  DROP TYPE "public"."enum__home_v_version_primary_action_target";
  CREATE TYPE "public"."enum__home_v_version_primary_action_target" AS ENUM('work', 'collections', 'laboratory', 'writing', 'record', 'record-experience', 'record-education', 'archive', 'cv', 'about', 'correspondence', 'ask', 'colophon');
  ALTER TABLE "_home_v" ALTER COLUMN "version_primary_action_target" SET DEFAULT 'work'::"public"."enum__home_v_version_primary_action_target";
  ALTER TABLE "_home_v" ALTER COLUMN "version_primary_action_target" SET DATA TYPE "public"."enum__home_v_version_primary_action_target" USING "version_primary_action_target"::"public"."enum__home_v_version_primary_action_target";
  ALTER TABLE "_home_v" ALTER COLUMN "version_secondary_action_target" SET DATA TYPE text;
  ALTER TABLE "_home_v" ALTER COLUMN "version_secondary_action_target" SET DEFAULT 'record'::text;
  DROP TYPE "public"."enum__home_v_version_secondary_action_target";
  CREATE TYPE "public"."enum__home_v_version_secondary_action_target" AS ENUM('work', 'collections', 'laboratory', 'writing', 'record', 'record-experience', 'record-education', 'archive', 'cv', 'about', 'correspondence', 'ask', 'colophon');
  ALTER TABLE "_home_v" ALTER COLUMN "version_secondary_action_target" SET DEFAULT 'record'::"public"."enum__home_v_version_secondary_action_target";
  ALTER TABLE "_home_v" ALTER COLUMN "version_secondary_action_target" SET DATA TYPE "public"."enum__home_v_version_secondary_action_target" USING "version_secondary_action_target"::"public"."enum__home_v_version_secondary_action_target";
  DROP INDEX "payload_locked_documents_rels_publications_id_idx";
  ALTER TABLE "projects" DROP COLUMN "problem";
  ALTER TABLE "projects" DROP COLUMN "stage";
  ALTER TABLE "_projects_v" DROP COLUMN "version_problem";
  ALTER TABLE "_projects_v" DROP COLUMN "version_stage";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "publications_id";
  DROP TYPE "public"."enum_projects_stage";
  DROP TYPE "public"."enum__projects_v_version_stage";
  DROP TYPE "public"."enum_publications_subjects";
  DROP TYPE "public"."enum_publications_blocks_chart_kind";
  DROP TYPE "public"."enum_publications_blocks_chart_scale";
  DROP TYPE "public"."enum_publications_visibility";
  DROP TYPE "public"."enum_publications_kind";
  DROP TYPE "public"."enum_publications_progress";
  DROP TYPE "public"."enum_publications_verification";
  DROP TYPE "public"."enum_publications_status";
  DROP TYPE "public"."enum__publications_v_version_subjects";
  DROP TYPE "public"."enum__publications_v_blocks_chart_kind";
  DROP TYPE "public"."enum__publications_v_blocks_chart_scale";
  DROP TYPE "public"."enum__publications_v_version_visibility";
  DROP TYPE "public"."enum__publications_v_version_kind";
  DROP TYPE "public"."enum__publications_v_version_progress";
  DROP TYPE "public"."enum__publications_v_version_verification";
  DROP TYPE "public"."enum__publications_v_version_status";`)
}
