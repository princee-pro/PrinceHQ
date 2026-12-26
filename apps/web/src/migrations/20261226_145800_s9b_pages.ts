import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_pages_blocks_diagram_basis" AS ENUM('verified', 'conceptual');
  CREATE TYPE "public"."enum_pages_blocks_pipeline_stages_status" AS ENUM('done', 'in-progress', 'planned', 'not-authorised');
  CREATE TYPE "public"."enum_pages_blocks_evidence_items_kind" AS ENUM('repository', 'document', 'verification', 'decision-record');
  CREATE TYPE "public"."enum_pages_blocks_timeline_entries_precision" AS ENUM('month', 'year');
  CREATE TYPE "public"."enum_pages_blocks_layers_items_state" AS ENUM('works', 'in-development', 'experimental', 'planned', 'ruled-out');
  CREATE TYPE "public"."enum_pages_blocks_standings_items_state" AS ENUM('works', 'in-development', 'experimental', 'planned', 'ruled-out');
  CREATE TYPE "public"."enum_pages_drawing" AS ENUM('requests', 'quotes', 'chain', 'tries', 'field', 'orders', 'fork', 'memory', 'boundary', 'parts', 'split', 'none', 'shelf', 'pages', 'weight', 'turns');
  CREATE TYPE "public"."enum_pages_visibility" AS ENUM('private', 'public');
  CREATE TYPE "public"."enum_pages_place" AS ENUM('projects', 'experience', 'education', 'about', 'header', 'footer', 'nowhere');
  CREATE TYPE "public"."enum_pages_verification" AS ENUM('unverified', 'verified');
  CREATE TYPE "public"."enum_pages_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__pages_v_blocks_diagram_basis" AS ENUM('verified', 'conceptual');
  CREATE TYPE "public"."enum__pages_v_blocks_pipeline_stages_status" AS ENUM('done', 'in-progress', 'planned', 'not-authorised');
  CREATE TYPE "public"."enum__pages_v_blocks_evidence_items_kind" AS ENUM('repository', 'document', 'verification', 'decision-record');
  CREATE TYPE "public"."enum__pages_v_blocks_timeline_entries_precision" AS ENUM('month', 'year');
  CREATE TYPE "public"."enum__pages_v_blocks_layers_items_state" AS ENUM('works', 'in-development', 'experimental', 'planned', 'ruled-out');
  CREATE TYPE "public"."enum__pages_v_blocks_standings_items_state" AS ENUM('works', 'in-development', 'experimental', 'planned', 'ruled-out');
  CREATE TYPE "public"."enum__pages_v_version_drawing" AS ENUM('requests', 'quotes', 'chain', 'tries', 'field', 'orders', 'fork', 'memory', 'boundary', 'parts', 'split', 'none', 'shelf', 'pages', 'weight', 'turns');
  CREATE TYPE "public"."enum__pages_v_version_visibility" AS ENUM('private', 'public');
  CREATE TYPE "public"."enum__pages_v_version_place" AS ENUM('projects', 'experience', 'education', 'about', 'header', 'footer', 'nowhere');
  CREATE TYPE "public"."enum__pages_v_version_verification" AS ENUM('unverified', 'verified');
  CREATE TYPE "public"."enum__pages_v_version_status" AS ENUM('draft', 'published');
  CREATE TABLE "pages_blocks_narrative" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"body" jsonb,
  	"drop_cap" boolean DEFAULT false,
  	"pull_quote" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_specimen_rows" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"value" varchar
  );
  
  CREATE TABLE "pages_blocks_specimen" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"specimen_id" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_diagram" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"title" varchar,
  	"description" varchar,
  	"basis" "enum_pages_blocks_diagram_basis",
  	"graph" jsonb,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_pipeline_stages" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"status" "enum_pages_blocks_pipeline_stages_status" DEFAULT 'planned',
  	"description" varchar
  );
  
  CREATE TABLE "pages_blocks_pipeline" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_principles_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"statement" varchar,
  	"rationale" varchar
  );
  
  CREATE TABLE "pages_blocks_principles" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_figure" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"image_id" integer,
  	"caption" varchar,
  	"credit" varchar,
  	"reconstruction" boolean DEFAULT false,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_interface_study" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"exhibit_key" varchar,
  	"caption" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_metrics_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"value" numeric,
  	"unit" varchar,
  	"label" varchar,
  	"source" varchar
  );
  
  CREATE TABLE "pages_blocks_metrics" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_evidence_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"url" varchar,
  	"kind" "enum_pages_blocks_evidence_items_kind" DEFAULT 'document'
  );
  
  CREATE TABLE "pages_blocks_evidence" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_timeline_entries" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"date" timestamp(3) with time zone,
  	"precision" "enum_pages_blocks_timeline_entries_precision" DEFAULT 'month',
  	"title" varchar,
  	"description" varchar
  );
  
  CREATE TABLE "pages_blocks_timeline" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_layers_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"state" "enum_pages_blocks_layers_items_state",
  	"plain" varchar,
  	"technical" varchar,
  	"refuses" varchar
  );
  
  CREATE TABLE "pages_blocks_layers" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_decisions_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"question" varchar,
  	"choice" varchar,
  	"others" varchar,
  	"why" varchar,
  	"price" varchar
  );
  
  CREATE TABLE "pages_blocks_decisions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_table" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"caption" varchar,
  	"rows" varchar,
  	"note" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_standings_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"part" varchar,
  	"state" "enum_pages_blocks_standings_items_state" DEFAULT 'planned',
  	"note" varchar
  );
  
  CREATE TABLE "pages_blocks_standings" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_material" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"material_id" integer,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_turns_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"before" varchar,
  	"happened" varchar,
  	"after" varchar
  );
  
  CREATE TABLE "pages_blocks_turns" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_questions_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"question" varchar,
  	"answer" varchar
  );
  
  CREATE TABLE "pages_blocks_questions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"lede" varchar,
  	"nav_label" varchar,
  	"drawing" "enum_pages_drawing",
  	"show_updated" boolean DEFAULT false,
  	"sources" varchar,
  	"internal_notes" varchar,
  	"visibility" "enum_pages_visibility" DEFAULT 'private',
  	"place" "enum_pages_place" DEFAULT 'about',
  	"parent_id" integer,
  	"slug" varchar,
  	"order" numeric,
  	"search_terms" varchar,
  	"verification" "enum_pages_verification" DEFAULT 'unverified',
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_pages_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "_pages_v_blocks_narrative" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"body" jsonb,
  	"drop_cap" boolean DEFAULT false,
  	"pull_quote" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_specimen_rows" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"value" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_specimen" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"specimen_id" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_diagram" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"title" varchar,
  	"description" varchar,
  	"basis" "enum__pages_v_blocks_diagram_basis",
  	"graph" jsonb,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_pipeline_stages" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"status" "enum__pages_v_blocks_pipeline_stages_status" DEFAULT 'planned',
  	"description" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_pipeline" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_principles_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"statement" varchar,
  	"rationale" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_principles" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_figure" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"image_id" integer,
  	"caption" varchar,
  	"credit" varchar,
  	"reconstruction" boolean DEFAULT false,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_interface_study" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"exhibit_key" varchar,
  	"caption" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_metrics_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"value" numeric,
  	"unit" varchar,
  	"label" varchar,
  	"source" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_metrics" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_evidence_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"url" varchar,
  	"kind" "enum__pages_v_blocks_evidence_items_kind" DEFAULT 'document',
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_evidence" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_timeline_entries" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"date" timestamp(3) with time zone,
  	"precision" "enum__pages_v_blocks_timeline_entries_precision" DEFAULT 'month',
  	"title" varchar,
  	"description" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_timeline" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_layers_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"state" "enum__pages_v_blocks_layers_items_state",
  	"plain" varchar,
  	"technical" varchar,
  	"refuses" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_layers" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_decisions_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"question" varchar,
  	"choice" varchar,
  	"others" varchar,
  	"why" varchar,
  	"price" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_decisions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_table" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"caption" varchar,
  	"rows" varchar,
  	"note" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_standings_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"part" varchar,
  	"state" "enum__pages_v_blocks_standings_items_state" DEFAULT 'planned',
  	"note" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_standings" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_material" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"material_id" integer,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_turns_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"before" varchar,
  	"happened" varchar,
  	"after" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_turns" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_questions_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"question" varchar,
  	"answer" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_questions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_title" varchar,
  	"version_lede" varchar,
  	"version_nav_label" varchar,
  	"version_drawing" "enum__pages_v_version_drawing",
  	"version_show_updated" boolean DEFAULT false,
  	"version_sources" varchar,
  	"version_internal_notes" varchar,
  	"version_visibility" "enum__pages_v_version_visibility" DEFAULT 'private',
  	"version_place" "enum__pages_v_version_place" DEFAULT 'about',
  	"version_parent_id" integer,
  	"version_slug" varchar,
  	"version_order" numeric,
  	"version_search_terms" varchar,
  	"version_verification" "enum__pages_v_version_verification" DEFAULT 'unverified',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__pages_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "pages_id" integer;
  ALTER TABLE "pages_blocks_narrative" ADD CONSTRAINT "pages_blocks_narrative_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_specimen_rows" ADD CONSTRAINT "pages_blocks_specimen_rows_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_specimen"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_specimen" ADD CONSTRAINT "pages_blocks_specimen_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_diagram" ADD CONSTRAINT "pages_blocks_diagram_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_pipeline_stages" ADD CONSTRAINT "pages_blocks_pipeline_stages_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_pipeline"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_pipeline" ADD CONSTRAINT "pages_blocks_pipeline_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_principles_items" ADD CONSTRAINT "pages_blocks_principles_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_principles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_principles" ADD CONSTRAINT "pages_blocks_principles_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_figure" ADD CONSTRAINT "pages_blocks_figure_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_figure" ADD CONSTRAINT "pages_blocks_figure_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_interface_study" ADD CONSTRAINT "pages_blocks_interface_study_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_metrics_items" ADD CONSTRAINT "pages_blocks_metrics_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_metrics"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_metrics" ADD CONSTRAINT "pages_blocks_metrics_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_evidence_items" ADD CONSTRAINT "pages_blocks_evidence_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_evidence"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_evidence" ADD CONSTRAINT "pages_blocks_evidence_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_timeline_entries" ADD CONSTRAINT "pages_blocks_timeline_entries_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_timeline"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_timeline" ADD CONSTRAINT "pages_blocks_timeline_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_layers_items" ADD CONSTRAINT "pages_blocks_layers_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_layers"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_layers" ADD CONSTRAINT "pages_blocks_layers_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_decisions_items" ADD CONSTRAINT "pages_blocks_decisions_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_decisions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_decisions" ADD CONSTRAINT "pages_blocks_decisions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_table" ADD CONSTRAINT "pages_blocks_table_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_standings_items" ADD CONSTRAINT "pages_blocks_standings_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_standings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_standings" ADD CONSTRAINT "pages_blocks_standings_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_material" ADD CONSTRAINT "pages_blocks_material_material_id_materials_id_fk" FOREIGN KEY ("material_id") REFERENCES "public"."materials"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_material" ADD CONSTRAINT "pages_blocks_material_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_turns_items" ADD CONSTRAINT "pages_blocks_turns_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_turns"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_turns" ADD CONSTRAINT "pages_blocks_turns_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_questions_items" ADD CONSTRAINT "pages_blocks_questions_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_questions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_questions" ADD CONSTRAINT "pages_blocks_questions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages" ADD CONSTRAINT "pages_parent_id_pages_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_narrative" ADD CONSTRAINT "_pages_v_blocks_narrative_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_specimen_rows" ADD CONSTRAINT "_pages_v_blocks_specimen_rows_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_specimen"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_specimen" ADD CONSTRAINT "_pages_v_blocks_specimen_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_diagram" ADD CONSTRAINT "_pages_v_blocks_diagram_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_pipeline_stages" ADD CONSTRAINT "_pages_v_blocks_pipeline_stages_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_pipeline"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_pipeline" ADD CONSTRAINT "_pages_v_blocks_pipeline_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_principles_items" ADD CONSTRAINT "_pages_v_blocks_principles_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_principles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_principles" ADD CONSTRAINT "_pages_v_blocks_principles_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_figure" ADD CONSTRAINT "_pages_v_blocks_figure_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_figure" ADD CONSTRAINT "_pages_v_blocks_figure_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_interface_study" ADD CONSTRAINT "_pages_v_blocks_interface_study_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_metrics_items" ADD CONSTRAINT "_pages_v_blocks_metrics_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_metrics"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_metrics" ADD CONSTRAINT "_pages_v_blocks_metrics_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_evidence_items" ADD CONSTRAINT "_pages_v_blocks_evidence_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_evidence"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_evidence" ADD CONSTRAINT "_pages_v_blocks_evidence_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_timeline_entries" ADD CONSTRAINT "_pages_v_blocks_timeline_entries_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_timeline"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_timeline" ADD CONSTRAINT "_pages_v_blocks_timeline_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_layers_items" ADD CONSTRAINT "_pages_v_blocks_layers_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_layers"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_layers" ADD CONSTRAINT "_pages_v_blocks_layers_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_decisions_items" ADD CONSTRAINT "_pages_v_blocks_decisions_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_decisions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_decisions" ADD CONSTRAINT "_pages_v_blocks_decisions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_table" ADD CONSTRAINT "_pages_v_blocks_table_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_standings_items" ADD CONSTRAINT "_pages_v_blocks_standings_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_standings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_standings" ADD CONSTRAINT "_pages_v_blocks_standings_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_material" ADD CONSTRAINT "_pages_v_blocks_material_material_id_materials_id_fk" FOREIGN KEY ("material_id") REFERENCES "public"."materials"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_material" ADD CONSTRAINT "_pages_v_blocks_material_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_turns_items" ADD CONSTRAINT "_pages_v_blocks_turns_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_turns"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_turns" ADD CONSTRAINT "_pages_v_blocks_turns_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_questions_items" ADD CONSTRAINT "_pages_v_blocks_questions_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_questions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_questions" ADD CONSTRAINT "_pages_v_blocks_questions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v" ADD CONSTRAINT "_pages_v_parent_id_pages_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v" ADD CONSTRAINT "_pages_v_version_parent_id_pages_id_fk" FOREIGN KEY ("version_parent_id") REFERENCES "public"."pages"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "pages_blocks_narrative_order_idx" ON "pages_blocks_narrative" USING btree ("_order");
  CREATE INDEX "pages_blocks_narrative_parent_id_idx" ON "pages_blocks_narrative" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_narrative_path_idx" ON "pages_blocks_narrative" USING btree ("_path");
  CREATE INDEX "pages_blocks_specimen_rows_order_idx" ON "pages_blocks_specimen_rows" USING btree ("_order");
  CREATE INDEX "pages_blocks_specimen_rows_parent_id_idx" ON "pages_blocks_specimen_rows" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_specimen_order_idx" ON "pages_blocks_specimen" USING btree ("_order");
  CREATE INDEX "pages_blocks_specimen_parent_id_idx" ON "pages_blocks_specimen" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_specimen_path_idx" ON "pages_blocks_specimen" USING btree ("_path");
  CREATE INDEX "pages_blocks_diagram_order_idx" ON "pages_blocks_diagram" USING btree ("_order");
  CREATE INDEX "pages_blocks_diagram_parent_id_idx" ON "pages_blocks_diagram" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_diagram_path_idx" ON "pages_blocks_diagram" USING btree ("_path");
  CREATE INDEX "pages_blocks_pipeline_stages_order_idx" ON "pages_blocks_pipeline_stages" USING btree ("_order");
  CREATE INDEX "pages_blocks_pipeline_stages_parent_id_idx" ON "pages_blocks_pipeline_stages" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_pipeline_order_idx" ON "pages_blocks_pipeline" USING btree ("_order");
  CREATE INDEX "pages_blocks_pipeline_parent_id_idx" ON "pages_blocks_pipeline" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_pipeline_path_idx" ON "pages_blocks_pipeline" USING btree ("_path");
  CREATE INDEX "pages_blocks_principles_items_order_idx" ON "pages_blocks_principles_items" USING btree ("_order");
  CREATE INDEX "pages_blocks_principles_items_parent_id_idx" ON "pages_blocks_principles_items" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_principles_order_idx" ON "pages_blocks_principles" USING btree ("_order");
  CREATE INDEX "pages_blocks_principles_parent_id_idx" ON "pages_blocks_principles" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_principles_path_idx" ON "pages_blocks_principles" USING btree ("_path");
  CREATE INDEX "pages_blocks_figure_order_idx" ON "pages_blocks_figure" USING btree ("_order");
  CREATE INDEX "pages_blocks_figure_parent_id_idx" ON "pages_blocks_figure" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_figure_path_idx" ON "pages_blocks_figure" USING btree ("_path");
  CREATE INDEX "pages_blocks_figure_image_idx" ON "pages_blocks_figure" USING btree ("image_id");
  CREATE INDEX "pages_blocks_interface_study_order_idx" ON "pages_blocks_interface_study" USING btree ("_order");
  CREATE INDEX "pages_blocks_interface_study_parent_id_idx" ON "pages_blocks_interface_study" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_interface_study_path_idx" ON "pages_blocks_interface_study" USING btree ("_path");
  CREATE INDEX "pages_blocks_metrics_items_order_idx" ON "pages_blocks_metrics_items" USING btree ("_order");
  CREATE INDEX "pages_blocks_metrics_items_parent_id_idx" ON "pages_blocks_metrics_items" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_metrics_order_idx" ON "pages_blocks_metrics" USING btree ("_order");
  CREATE INDEX "pages_blocks_metrics_parent_id_idx" ON "pages_blocks_metrics" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_metrics_path_idx" ON "pages_blocks_metrics" USING btree ("_path");
  CREATE INDEX "pages_blocks_evidence_items_order_idx" ON "pages_blocks_evidence_items" USING btree ("_order");
  CREATE INDEX "pages_blocks_evidence_items_parent_id_idx" ON "pages_blocks_evidence_items" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_evidence_order_idx" ON "pages_blocks_evidence" USING btree ("_order");
  CREATE INDEX "pages_blocks_evidence_parent_id_idx" ON "pages_blocks_evidence" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_evidence_path_idx" ON "pages_blocks_evidence" USING btree ("_path");
  CREATE INDEX "pages_blocks_timeline_entries_order_idx" ON "pages_blocks_timeline_entries" USING btree ("_order");
  CREATE INDEX "pages_blocks_timeline_entries_parent_id_idx" ON "pages_blocks_timeline_entries" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_timeline_order_idx" ON "pages_blocks_timeline" USING btree ("_order");
  CREATE INDEX "pages_blocks_timeline_parent_id_idx" ON "pages_blocks_timeline" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_timeline_path_idx" ON "pages_blocks_timeline" USING btree ("_path");
  CREATE INDEX "pages_blocks_layers_items_order_idx" ON "pages_blocks_layers_items" USING btree ("_order");
  CREATE INDEX "pages_blocks_layers_items_parent_id_idx" ON "pages_blocks_layers_items" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_layers_order_idx" ON "pages_blocks_layers" USING btree ("_order");
  CREATE INDEX "pages_blocks_layers_parent_id_idx" ON "pages_blocks_layers" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_layers_path_idx" ON "pages_blocks_layers" USING btree ("_path");
  CREATE INDEX "pages_blocks_decisions_items_order_idx" ON "pages_blocks_decisions_items" USING btree ("_order");
  CREATE INDEX "pages_blocks_decisions_items_parent_id_idx" ON "pages_blocks_decisions_items" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_decisions_order_idx" ON "pages_blocks_decisions" USING btree ("_order");
  CREATE INDEX "pages_blocks_decisions_parent_id_idx" ON "pages_blocks_decisions" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_decisions_path_idx" ON "pages_blocks_decisions" USING btree ("_path");
  CREATE INDEX "pages_blocks_table_order_idx" ON "pages_blocks_table" USING btree ("_order");
  CREATE INDEX "pages_blocks_table_parent_id_idx" ON "pages_blocks_table" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_table_path_idx" ON "pages_blocks_table" USING btree ("_path");
  CREATE INDEX "pages_blocks_standings_items_order_idx" ON "pages_blocks_standings_items" USING btree ("_order");
  CREATE INDEX "pages_blocks_standings_items_parent_id_idx" ON "pages_blocks_standings_items" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_standings_order_idx" ON "pages_blocks_standings" USING btree ("_order");
  CREATE INDEX "pages_blocks_standings_parent_id_idx" ON "pages_blocks_standings" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_standings_path_idx" ON "pages_blocks_standings" USING btree ("_path");
  CREATE INDEX "pages_blocks_material_order_idx" ON "pages_blocks_material" USING btree ("_order");
  CREATE INDEX "pages_blocks_material_parent_id_idx" ON "pages_blocks_material" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_material_path_idx" ON "pages_blocks_material" USING btree ("_path");
  CREATE INDEX "pages_blocks_material_material_idx" ON "pages_blocks_material" USING btree ("material_id");
  CREATE INDEX "pages_blocks_turns_items_order_idx" ON "pages_blocks_turns_items" USING btree ("_order");
  CREATE INDEX "pages_blocks_turns_items_parent_id_idx" ON "pages_blocks_turns_items" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_turns_order_idx" ON "pages_blocks_turns" USING btree ("_order");
  CREATE INDEX "pages_blocks_turns_parent_id_idx" ON "pages_blocks_turns" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_turns_path_idx" ON "pages_blocks_turns" USING btree ("_path");
  CREATE INDEX "pages_blocks_questions_items_order_idx" ON "pages_blocks_questions_items" USING btree ("_order");
  CREATE INDEX "pages_blocks_questions_items_parent_id_idx" ON "pages_blocks_questions_items" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_questions_order_idx" ON "pages_blocks_questions" USING btree ("_order");
  CREATE INDEX "pages_blocks_questions_parent_id_idx" ON "pages_blocks_questions" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_questions_path_idx" ON "pages_blocks_questions" USING btree ("_path");
  CREATE INDEX "pages_visibility_idx" ON "pages" USING btree ("visibility");
  CREATE INDEX "pages_parent_idx" ON "pages" USING btree ("parent_id");
  CREATE UNIQUE INDEX "pages_slug_idx" ON "pages" USING btree ("slug");
  CREATE INDEX "pages_order_idx" ON "pages" USING btree ("order");
  CREATE INDEX "pages_updated_at_idx" ON "pages" USING btree ("updated_at");
  CREATE INDEX "pages_created_at_idx" ON "pages" USING btree ("created_at");
  CREATE INDEX "pages__status_idx" ON "pages" USING btree ("_status");
  CREATE INDEX "_pages_v_blocks_narrative_order_idx" ON "_pages_v_blocks_narrative" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_narrative_parent_id_idx" ON "_pages_v_blocks_narrative" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_narrative_path_idx" ON "_pages_v_blocks_narrative" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_specimen_rows_order_idx" ON "_pages_v_blocks_specimen_rows" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_specimen_rows_parent_id_idx" ON "_pages_v_blocks_specimen_rows" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_specimen_order_idx" ON "_pages_v_blocks_specimen" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_specimen_parent_id_idx" ON "_pages_v_blocks_specimen" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_specimen_path_idx" ON "_pages_v_blocks_specimen" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_diagram_order_idx" ON "_pages_v_blocks_diagram" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_diagram_parent_id_idx" ON "_pages_v_blocks_diagram" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_diagram_path_idx" ON "_pages_v_blocks_diagram" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_pipeline_stages_order_idx" ON "_pages_v_blocks_pipeline_stages" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_pipeline_stages_parent_id_idx" ON "_pages_v_blocks_pipeline_stages" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_pipeline_order_idx" ON "_pages_v_blocks_pipeline" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_pipeline_parent_id_idx" ON "_pages_v_blocks_pipeline" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_pipeline_path_idx" ON "_pages_v_blocks_pipeline" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_principles_items_order_idx" ON "_pages_v_blocks_principles_items" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_principles_items_parent_id_idx" ON "_pages_v_blocks_principles_items" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_principles_order_idx" ON "_pages_v_blocks_principles" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_principles_parent_id_idx" ON "_pages_v_blocks_principles" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_principles_path_idx" ON "_pages_v_blocks_principles" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_figure_order_idx" ON "_pages_v_blocks_figure" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_figure_parent_id_idx" ON "_pages_v_blocks_figure" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_figure_path_idx" ON "_pages_v_blocks_figure" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_figure_image_idx" ON "_pages_v_blocks_figure" USING btree ("image_id");
  CREATE INDEX "_pages_v_blocks_interface_study_order_idx" ON "_pages_v_blocks_interface_study" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_interface_study_parent_id_idx" ON "_pages_v_blocks_interface_study" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_interface_study_path_idx" ON "_pages_v_blocks_interface_study" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_metrics_items_order_idx" ON "_pages_v_blocks_metrics_items" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_metrics_items_parent_id_idx" ON "_pages_v_blocks_metrics_items" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_metrics_order_idx" ON "_pages_v_blocks_metrics" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_metrics_parent_id_idx" ON "_pages_v_blocks_metrics" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_metrics_path_idx" ON "_pages_v_blocks_metrics" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_evidence_items_order_idx" ON "_pages_v_blocks_evidence_items" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_evidence_items_parent_id_idx" ON "_pages_v_blocks_evidence_items" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_evidence_order_idx" ON "_pages_v_blocks_evidence" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_evidence_parent_id_idx" ON "_pages_v_blocks_evidence" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_evidence_path_idx" ON "_pages_v_blocks_evidence" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_timeline_entries_order_idx" ON "_pages_v_blocks_timeline_entries" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_timeline_entries_parent_id_idx" ON "_pages_v_blocks_timeline_entries" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_timeline_order_idx" ON "_pages_v_blocks_timeline" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_timeline_parent_id_idx" ON "_pages_v_blocks_timeline" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_timeline_path_idx" ON "_pages_v_blocks_timeline" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_layers_items_order_idx" ON "_pages_v_blocks_layers_items" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_layers_items_parent_id_idx" ON "_pages_v_blocks_layers_items" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_layers_order_idx" ON "_pages_v_blocks_layers" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_layers_parent_id_idx" ON "_pages_v_blocks_layers" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_layers_path_idx" ON "_pages_v_blocks_layers" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_decisions_items_order_idx" ON "_pages_v_blocks_decisions_items" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_decisions_items_parent_id_idx" ON "_pages_v_blocks_decisions_items" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_decisions_order_idx" ON "_pages_v_blocks_decisions" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_decisions_parent_id_idx" ON "_pages_v_blocks_decisions" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_decisions_path_idx" ON "_pages_v_blocks_decisions" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_table_order_idx" ON "_pages_v_blocks_table" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_table_parent_id_idx" ON "_pages_v_blocks_table" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_table_path_idx" ON "_pages_v_blocks_table" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_standings_items_order_idx" ON "_pages_v_blocks_standings_items" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_standings_items_parent_id_idx" ON "_pages_v_blocks_standings_items" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_standings_order_idx" ON "_pages_v_blocks_standings" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_standings_parent_id_idx" ON "_pages_v_blocks_standings" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_standings_path_idx" ON "_pages_v_blocks_standings" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_material_order_idx" ON "_pages_v_blocks_material" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_material_parent_id_idx" ON "_pages_v_blocks_material" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_material_path_idx" ON "_pages_v_blocks_material" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_material_material_idx" ON "_pages_v_blocks_material" USING btree ("material_id");
  CREATE INDEX "_pages_v_blocks_turns_items_order_idx" ON "_pages_v_blocks_turns_items" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_turns_items_parent_id_idx" ON "_pages_v_blocks_turns_items" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_turns_order_idx" ON "_pages_v_blocks_turns" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_turns_parent_id_idx" ON "_pages_v_blocks_turns" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_turns_path_idx" ON "_pages_v_blocks_turns" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_questions_items_order_idx" ON "_pages_v_blocks_questions_items" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_questions_items_parent_id_idx" ON "_pages_v_blocks_questions_items" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_questions_order_idx" ON "_pages_v_blocks_questions" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_questions_parent_id_idx" ON "_pages_v_blocks_questions" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_questions_path_idx" ON "_pages_v_blocks_questions" USING btree ("_path");
  CREATE INDEX "_pages_v_parent_idx" ON "_pages_v" USING btree ("parent_id");
  CREATE INDEX "_pages_v_version_version_visibility_idx" ON "_pages_v" USING btree ("version_visibility");
  CREATE INDEX "_pages_v_version_version_parent_idx" ON "_pages_v" USING btree ("version_parent_id");
  CREATE INDEX "_pages_v_version_version_slug_idx" ON "_pages_v" USING btree ("version_slug");
  CREATE INDEX "_pages_v_version_version_order_idx" ON "_pages_v" USING btree ("version_order");
  CREATE INDEX "_pages_v_version_version_updated_at_idx" ON "_pages_v" USING btree ("version_updated_at");
  CREATE INDEX "_pages_v_version_version_created_at_idx" ON "_pages_v" USING btree ("version_created_at");
  CREATE INDEX "_pages_v_version_version__status_idx" ON "_pages_v" USING btree ("version__status");
  CREATE INDEX "_pages_v_created_at_idx" ON "_pages_v" USING btree ("created_at");
  CREATE INDEX "_pages_v_updated_at_idx" ON "_pages_v" USING btree ("updated_at");
  CREATE INDEX "_pages_v_latest_idx" ON "_pages_v" USING btree ("latest");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_pages_id_idx" ON "payload_locked_documents_rels" USING btree ("pages_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages_blocks_narrative" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_specimen_rows" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_specimen" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_diagram" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_pipeline_stages" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_pipeline" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_principles_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_principles" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_figure" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_interface_study" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_metrics_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_metrics" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_evidence_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_evidence" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_timeline_entries" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_timeline" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_layers_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_layers" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_decisions_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_decisions" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_table" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_standings_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_standings" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_material" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_turns_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_turns" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_questions_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_questions" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_narrative" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_specimen_rows" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_specimen" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_diagram" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_pipeline_stages" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_pipeline" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_principles_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_principles" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_figure" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_interface_study" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_metrics_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_metrics" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_evidence_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_evidence" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_timeline_entries" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_timeline" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_layers_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_layers" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_decisions_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_decisions" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_table" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_standings_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_standings" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_material" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_turns_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_turns" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_questions_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_questions" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "pages_blocks_narrative" CASCADE;
  DROP TABLE "pages_blocks_specimen_rows" CASCADE;
  DROP TABLE "pages_blocks_specimen" CASCADE;
  DROP TABLE "pages_blocks_diagram" CASCADE;
  DROP TABLE "pages_blocks_pipeline_stages" CASCADE;
  DROP TABLE "pages_blocks_pipeline" CASCADE;
  DROP TABLE "pages_blocks_principles_items" CASCADE;
  DROP TABLE "pages_blocks_principles" CASCADE;
  DROP TABLE "pages_blocks_figure" CASCADE;
  DROP TABLE "pages_blocks_interface_study" CASCADE;
  DROP TABLE "pages_blocks_metrics_items" CASCADE;
  DROP TABLE "pages_blocks_metrics" CASCADE;
  DROP TABLE "pages_blocks_evidence_items" CASCADE;
  DROP TABLE "pages_blocks_evidence" CASCADE;
  DROP TABLE "pages_blocks_timeline_entries" CASCADE;
  DROP TABLE "pages_blocks_timeline" CASCADE;
  DROP TABLE "pages_blocks_layers_items" CASCADE;
  DROP TABLE "pages_blocks_layers" CASCADE;
  DROP TABLE "pages_blocks_decisions_items" CASCADE;
  DROP TABLE "pages_blocks_decisions" CASCADE;
  DROP TABLE "pages_blocks_table" CASCADE;
  DROP TABLE "pages_blocks_standings_items" CASCADE;
  DROP TABLE "pages_blocks_standings" CASCADE;
  DROP TABLE "pages_blocks_material" CASCADE;
  DROP TABLE "pages_blocks_turns_items" CASCADE;
  DROP TABLE "pages_blocks_turns" CASCADE;
  DROP TABLE "pages_blocks_questions_items" CASCADE;
  DROP TABLE "pages_blocks_questions" CASCADE;
  DROP TABLE "pages" CASCADE;
  DROP TABLE "_pages_v_blocks_narrative" CASCADE;
  DROP TABLE "_pages_v_blocks_specimen_rows" CASCADE;
  DROP TABLE "_pages_v_blocks_specimen" CASCADE;
  DROP TABLE "_pages_v_blocks_diagram" CASCADE;
  DROP TABLE "_pages_v_blocks_pipeline_stages" CASCADE;
  DROP TABLE "_pages_v_blocks_pipeline" CASCADE;
  DROP TABLE "_pages_v_blocks_principles_items" CASCADE;
  DROP TABLE "_pages_v_blocks_principles" CASCADE;
  DROP TABLE "_pages_v_blocks_figure" CASCADE;
  DROP TABLE "_pages_v_blocks_interface_study" CASCADE;
  DROP TABLE "_pages_v_blocks_metrics_items" CASCADE;
  DROP TABLE "_pages_v_blocks_metrics" CASCADE;
  DROP TABLE "_pages_v_blocks_evidence_items" CASCADE;
  DROP TABLE "_pages_v_blocks_evidence" CASCADE;
  DROP TABLE "_pages_v_blocks_timeline_entries" CASCADE;
  DROP TABLE "_pages_v_blocks_timeline" CASCADE;
  DROP TABLE "_pages_v_blocks_layers_items" CASCADE;
  DROP TABLE "_pages_v_blocks_layers" CASCADE;
  DROP TABLE "_pages_v_blocks_decisions_items" CASCADE;
  DROP TABLE "_pages_v_blocks_decisions" CASCADE;
  DROP TABLE "_pages_v_blocks_table" CASCADE;
  DROP TABLE "_pages_v_blocks_standings_items" CASCADE;
  DROP TABLE "_pages_v_blocks_standings" CASCADE;
  DROP TABLE "_pages_v_blocks_material" CASCADE;
  DROP TABLE "_pages_v_blocks_turns_items" CASCADE;
  DROP TABLE "_pages_v_blocks_turns" CASCADE;
  DROP TABLE "_pages_v_blocks_questions_items" CASCADE;
  DROP TABLE "_pages_v_blocks_questions" CASCADE;
  DROP TABLE "_pages_v" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_pages_fk";
  
  DROP INDEX "payload_locked_documents_rels_pages_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "pages_id";
  DROP TYPE "public"."enum_pages_blocks_diagram_basis";
  DROP TYPE "public"."enum_pages_blocks_pipeline_stages_status";
  DROP TYPE "public"."enum_pages_blocks_evidence_items_kind";
  DROP TYPE "public"."enum_pages_blocks_timeline_entries_precision";
  DROP TYPE "public"."enum_pages_blocks_layers_items_state";
  DROP TYPE "public"."enum_pages_blocks_standings_items_state";
  DROP TYPE "public"."enum_pages_drawing";
  DROP TYPE "public"."enum_pages_visibility";
  DROP TYPE "public"."enum_pages_place";
  DROP TYPE "public"."enum_pages_verification";
  DROP TYPE "public"."enum_pages_status";
  DROP TYPE "public"."enum__pages_v_blocks_diagram_basis";
  DROP TYPE "public"."enum__pages_v_blocks_pipeline_stages_status";
  DROP TYPE "public"."enum__pages_v_blocks_evidence_items_kind";
  DROP TYPE "public"."enum__pages_v_blocks_timeline_entries_precision";
  DROP TYPE "public"."enum__pages_v_blocks_layers_items_state";
  DROP TYPE "public"."enum__pages_v_blocks_standings_items_state";
  DROP TYPE "public"."enum__pages_v_version_drawing";
  DROP TYPE "public"."enum__pages_v_version_visibility";
  DROP TYPE "public"."enum__pages_v_version_place";
  DROP TYPE "public"."enum__pages_v_version_verification";
  DROP TYPE "public"."enum__pages_v_version_status";`)
}
