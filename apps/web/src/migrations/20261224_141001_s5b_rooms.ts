import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_projects_blocks_layers_items_state" AS ENUM('works', 'in-development', 'experimental', 'planned', 'ruled-out');
  CREATE TYPE "public"."enum_projects_blocks_standings_items_state" AS ENUM('works', 'in-development', 'experimental', 'planned', 'ruled-out');
  CREATE TYPE "public"."enum_projects_identity" AS ENUM('axiis', 'fxil');
  CREATE TYPE "public"."enum__projects_v_blocks_layers_items_state" AS ENUM('works', 'in-development', 'experimental', 'planned', 'ruled-out');
  CREATE TYPE "public"."enum__projects_v_blocks_standings_items_state" AS ENUM('works', 'in-development', 'experimental', 'planned', 'ruled-out');
  CREATE TYPE "public"."enum__projects_v_version_identity" AS ENUM('axiis', 'fxil');
  CREATE TYPE "public"."enum_rooms_blocks_diagram_basis" AS ENUM('verified', 'conceptual');
  CREATE TYPE "public"."enum_rooms_blocks_pipeline_stages_status" AS ENUM('done', 'in-progress', 'planned', 'not-authorised');
  CREATE TYPE "public"."enum_rooms_blocks_evidence_items_kind" AS ENUM('repository', 'document', 'verification', 'decision-record');
  CREATE TYPE "public"."enum_rooms_blocks_timeline_entries_precision" AS ENUM('month', 'year');
  CREATE TYPE "public"."enum_rooms_blocks_layers_items_state" AS ENUM('works', 'in-development', 'experimental', 'planned', 'ruled-out');
  CREATE TYPE "public"."enum_rooms_blocks_standings_items_state" AS ENUM('works', 'in-development', 'experimental', 'planned', 'ruled-out');
  CREATE TYPE "public"."enum_rooms_state" AS ENUM('works', 'in-development', 'experimental', 'planned', 'ruled-out');
  CREATE TYPE "public"."enum_rooms_drawing" AS ENUM('project', 'requests', 'quotes', 'chain', 'tries', 'field', 'orders', 'fork', 'memory', 'boundary', 'parts', 'split', 'none');
  CREATE TYPE "public"."enum_rooms_visibility" AS ENUM('private', 'public');
  CREATE TYPE "public"."enum_rooms_verification" AS ENUM('unverified', 'verified');
  CREATE TYPE "public"."enum_rooms_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__rooms_v_blocks_diagram_basis" AS ENUM('verified', 'conceptual');
  CREATE TYPE "public"."enum__rooms_v_blocks_pipeline_stages_status" AS ENUM('done', 'in-progress', 'planned', 'not-authorised');
  CREATE TYPE "public"."enum__rooms_v_blocks_evidence_items_kind" AS ENUM('repository', 'document', 'verification', 'decision-record');
  CREATE TYPE "public"."enum__rooms_v_blocks_timeline_entries_precision" AS ENUM('month', 'year');
  CREATE TYPE "public"."enum__rooms_v_blocks_layers_items_state" AS ENUM('works', 'in-development', 'experimental', 'planned', 'ruled-out');
  CREATE TYPE "public"."enum__rooms_v_blocks_standings_items_state" AS ENUM('works', 'in-development', 'experimental', 'planned', 'ruled-out');
  CREATE TYPE "public"."enum__rooms_v_version_state" AS ENUM('works', 'in-development', 'experimental', 'planned', 'ruled-out');
  CREATE TYPE "public"."enum__rooms_v_version_drawing" AS ENUM('project', 'requests', 'quotes', 'chain', 'tries', 'field', 'orders', 'fork', 'memory', 'boundary', 'parts', 'split', 'none');
  CREATE TYPE "public"."enum__rooms_v_version_visibility" AS ENUM('private', 'public');
  CREATE TYPE "public"."enum__rooms_v_version_verification" AS ENUM('unverified', 'verified');
  CREATE TYPE "public"."enum__rooms_v_version_status" AS ENUM('draft', 'published');
  CREATE TABLE "projects_blocks_layers_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"state" "enum_projects_blocks_layers_items_state",
  	"plain" varchar,
  	"technical" varchar,
  	"refuses" varchar
  );
  
  CREATE TABLE "projects_blocks_layers" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "projects_blocks_decisions_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"question" varchar,
  	"choice" varchar,
  	"others" varchar,
  	"why" varchar,
  	"price" varchar
  );
  
  CREATE TABLE "projects_blocks_decisions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "projects_blocks_table" (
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
  
  CREATE TABLE "projects_blocks_standings_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"part" varchar,
  	"state" "enum_projects_blocks_standings_items_state" DEFAULT 'planned',
  	"note" varchar
  );
  
  CREATE TABLE "projects_blocks_standings" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_projects_v_blocks_layers_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"state" "enum__projects_v_blocks_layers_items_state",
  	"plain" varchar,
  	"technical" varchar,
  	"refuses" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_projects_v_blocks_layers" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_projects_v_blocks_decisions_items" (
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
  
  CREATE TABLE "_projects_v_blocks_decisions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_projects_v_blocks_table" (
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
  
  CREATE TABLE "_projects_v_blocks_standings_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"part" varchar,
  	"state" "enum__projects_v_blocks_standings_items_state" DEFAULT 'planned',
  	"note" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_projects_v_blocks_standings" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "rooms_blocks_narrative" (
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
  
  CREATE TABLE "rooms_blocks_specimen_rows" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"value" varchar
  );
  
  CREATE TABLE "rooms_blocks_specimen" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"specimen_id" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "rooms_blocks_diagram" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"title" varchar,
  	"description" varchar,
  	"basis" "enum_rooms_blocks_diagram_basis",
  	"graph" jsonb,
  	"block_name" varchar
  );
  
  CREATE TABLE "rooms_blocks_pipeline_stages" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"status" "enum_rooms_blocks_pipeline_stages_status" DEFAULT 'planned',
  	"description" varchar
  );
  
  CREATE TABLE "rooms_blocks_pipeline" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "rooms_blocks_principles_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"statement" varchar,
  	"rationale" varchar
  );
  
  CREATE TABLE "rooms_blocks_principles" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "rooms_blocks_figure" (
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
  
  CREATE TABLE "rooms_blocks_interface_study" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"exhibit_key" varchar,
  	"caption" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "rooms_blocks_metrics_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"value" numeric,
  	"unit" varchar,
  	"label" varchar,
  	"source" varchar
  );
  
  CREATE TABLE "rooms_blocks_metrics" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "rooms_blocks_evidence_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"url" varchar,
  	"kind" "enum_rooms_blocks_evidence_items_kind" DEFAULT 'document'
  );
  
  CREATE TABLE "rooms_blocks_evidence" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "rooms_blocks_timeline_entries" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"date" timestamp(3) with time zone,
  	"precision" "enum_rooms_blocks_timeline_entries_precision" DEFAULT 'month',
  	"title" varchar,
  	"description" varchar
  );
  
  CREATE TABLE "rooms_blocks_timeline" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "rooms_blocks_layers_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"state" "enum_rooms_blocks_layers_items_state",
  	"plain" varchar,
  	"technical" varchar,
  	"refuses" varchar
  );
  
  CREATE TABLE "rooms_blocks_layers" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "rooms_blocks_decisions_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"question" varchar,
  	"choice" varchar,
  	"others" varchar,
  	"why" varchar,
  	"price" varchar
  );
  
  CREATE TABLE "rooms_blocks_decisions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "rooms_blocks_table" (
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
  
  CREATE TABLE "rooms_blocks_standings_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"part" varchar,
  	"state" "enum_rooms_blocks_standings_items_state" DEFAULT 'planned',
  	"note" varchar
  );
  
  CREATE TABLE "rooms_blocks_standings" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "rooms" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"project_id" integer,
  	"slug" varchar,
  	"order" numeric,
  	"nav_label" varchar,
  	"lede" varchar,
  	"state" "enum_rooms_state",
  	"drawing" "enum_rooms_drawing" DEFAULT 'project',
  	"visibility" "enum_rooms_visibility" DEFAULT 'private',
  	"verification" "enum_rooms_verification" DEFAULT 'unverified',
  	"search_terms" varchar,
  	"sources" varchar,
  	"internal_notes" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_rooms_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "_rooms_v_blocks_narrative" (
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
  
  CREATE TABLE "_rooms_v_blocks_specimen_rows" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"value" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_rooms_v_blocks_specimen" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"specimen_id" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_rooms_v_blocks_diagram" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"title" varchar,
  	"description" varchar,
  	"basis" "enum__rooms_v_blocks_diagram_basis",
  	"graph" jsonb,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_rooms_v_blocks_pipeline_stages" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"status" "enum__rooms_v_blocks_pipeline_stages_status" DEFAULT 'planned',
  	"description" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_rooms_v_blocks_pipeline" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_rooms_v_blocks_principles_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"statement" varchar,
  	"rationale" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_rooms_v_blocks_principles" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_rooms_v_blocks_figure" (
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
  
  CREATE TABLE "_rooms_v_blocks_interface_study" (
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
  
  CREATE TABLE "_rooms_v_blocks_metrics_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"value" numeric,
  	"unit" varchar,
  	"label" varchar,
  	"source" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_rooms_v_blocks_metrics" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_rooms_v_blocks_evidence_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"url" varchar,
  	"kind" "enum__rooms_v_blocks_evidence_items_kind" DEFAULT 'document',
  	"_uuid" varchar
  );
  
  CREATE TABLE "_rooms_v_blocks_evidence" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_rooms_v_blocks_timeline_entries" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"date" timestamp(3) with time zone,
  	"precision" "enum__rooms_v_blocks_timeline_entries_precision" DEFAULT 'month',
  	"title" varchar,
  	"description" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_rooms_v_blocks_timeline" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_rooms_v_blocks_layers_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"state" "enum__rooms_v_blocks_layers_items_state",
  	"plain" varchar,
  	"technical" varchar,
  	"refuses" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_rooms_v_blocks_layers" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_rooms_v_blocks_decisions_items" (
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
  
  CREATE TABLE "_rooms_v_blocks_decisions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_rooms_v_blocks_table" (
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
  
  CREATE TABLE "_rooms_v_blocks_standings_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"part" varchar,
  	"state" "enum__rooms_v_blocks_standings_items_state" DEFAULT 'planned',
  	"note" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_rooms_v_blocks_standings" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_rooms_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_title" varchar,
  	"version_project_id" integer,
  	"version_slug" varchar,
  	"version_order" numeric,
  	"version_nav_label" varchar,
  	"version_lede" varchar,
  	"version_state" "enum__rooms_v_version_state",
  	"version_drawing" "enum__rooms_v_version_drawing" DEFAULT 'project',
  	"version_visibility" "enum__rooms_v_version_visibility" DEFAULT 'private',
  	"version_verification" "enum__rooms_v_version_verification" DEFAULT 'unverified',
  	"version_search_terms" varchar,
  	"version_sources" varchar,
  	"version_internal_notes" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__rooms_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  ALTER TABLE "projects" ADD COLUMN "identity" "enum_projects_identity";
  ALTER TABLE "_projects_v" ADD COLUMN "version_identity" "enum__projects_v_version_identity";
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "rooms_id" integer;
  ALTER TABLE "projects_blocks_layers_items" ADD CONSTRAINT "projects_blocks_layers_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects_blocks_layers"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_blocks_layers" ADD CONSTRAINT "projects_blocks_layers_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_blocks_decisions_items" ADD CONSTRAINT "projects_blocks_decisions_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects_blocks_decisions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_blocks_decisions" ADD CONSTRAINT "projects_blocks_decisions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_blocks_table" ADD CONSTRAINT "projects_blocks_table_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_blocks_standings_items" ADD CONSTRAINT "projects_blocks_standings_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects_blocks_standings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_blocks_standings" ADD CONSTRAINT "projects_blocks_standings_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_blocks_layers_items" ADD CONSTRAINT "_projects_v_blocks_layers_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_v_blocks_layers"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_blocks_layers" ADD CONSTRAINT "_projects_v_blocks_layers_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_blocks_decisions_items" ADD CONSTRAINT "_projects_v_blocks_decisions_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_v_blocks_decisions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_blocks_decisions" ADD CONSTRAINT "_projects_v_blocks_decisions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_blocks_table" ADD CONSTRAINT "_projects_v_blocks_table_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_blocks_standings_items" ADD CONSTRAINT "_projects_v_blocks_standings_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_v_blocks_standings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_blocks_standings" ADD CONSTRAINT "_projects_v_blocks_standings_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "rooms_blocks_narrative" ADD CONSTRAINT "rooms_blocks_narrative_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."rooms"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "rooms_blocks_specimen_rows" ADD CONSTRAINT "rooms_blocks_specimen_rows_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."rooms_blocks_specimen"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "rooms_blocks_specimen" ADD CONSTRAINT "rooms_blocks_specimen_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."rooms"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "rooms_blocks_diagram" ADD CONSTRAINT "rooms_blocks_diagram_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."rooms"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "rooms_blocks_pipeline_stages" ADD CONSTRAINT "rooms_blocks_pipeline_stages_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."rooms_blocks_pipeline"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "rooms_blocks_pipeline" ADD CONSTRAINT "rooms_blocks_pipeline_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."rooms"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "rooms_blocks_principles_items" ADD CONSTRAINT "rooms_blocks_principles_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."rooms_blocks_principles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "rooms_blocks_principles" ADD CONSTRAINT "rooms_blocks_principles_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."rooms"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "rooms_blocks_figure" ADD CONSTRAINT "rooms_blocks_figure_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "rooms_blocks_figure" ADD CONSTRAINT "rooms_blocks_figure_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."rooms"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "rooms_blocks_interface_study" ADD CONSTRAINT "rooms_blocks_interface_study_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."rooms"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "rooms_blocks_metrics_items" ADD CONSTRAINT "rooms_blocks_metrics_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."rooms_blocks_metrics"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "rooms_blocks_metrics" ADD CONSTRAINT "rooms_blocks_metrics_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."rooms"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "rooms_blocks_evidence_items" ADD CONSTRAINT "rooms_blocks_evidence_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."rooms_blocks_evidence"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "rooms_blocks_evidence" ADD CONSTRAINT "rooms_blocks_evidence_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."rooms"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "rooms_blocks_timeline_entries" ADD CONSTRAINT "rooms_blocks_timeline_entries_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."rooms_blocks_timeline"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "rooms_blocks_timeline" ADD CONSTRAINT "rooms_blocks_timeline_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."rooms"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "rooms_blocks_layers_items" ADD CONSTRAINT "rooms_blocks_layers_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."rooms_blocks_layers"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "rooms_blocks_layers" ADD CONSTRAINT "rooms_blocks_layers_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."rooms"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "rooms_blocks_decisions_items" ADD CONSTRAINT "rooms_blocks_decisions_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."rooms_blocks_decisions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "rooms_blocks_decisions" ADD CONSTRAINT "rooms_blocks_decisions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."rooms"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "rooms_blocks_table" ADD CONSTRAINT "rooms_blocks_table_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."rooms"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "rooms_blocks_standings_items" ADD CONSTRAINT "rooms_blocks_standings_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."rooms_blocks_standings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "rooms_blocks_standings" ADD CONSTRAINT "rooms_blocks_standings_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."rooms"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "rooms" ADD CONSTRAINT "rooms_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_rooms_v_blocks_narrative" ADD CONSTRAINT "_rooms_v_blocks_narrative_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_rooms_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_rooms_v_blocks_specimen_rows" ADD CONSTRAINT "_rooms_v_blocks_specimen_rows_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_rooms_v_blocks_specimen"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_rooms_v_blocks_specimen" ADD CONSTRAINT "_rooms_v_blocks_specimen_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_rooms_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_rooms_v_blocks_diagram" ADD CONSTRAINT "_rooms_v_blocks_diagram_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_rooms_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_rooms_v_blocks_pipeline_stages" ADD CONSTRAINT "_rooms_v_blocks_pipeline_stages_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_rooms_v_blocks_pipeline"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_rooms_v_blocks_pipeline" ADD CONSTRAINT "_rooms_v_blocks_pipeline_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_rooms_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_rooms_v_blocks_principles_items" ADD CONSTRAINT "_rooms_v_blocks_principles_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_rooms_v_blocks_principles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_rooms_v_blocks_principles" ADD CONSTRAINT "_rooms_v_blocks_principles_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_rooms_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_rooms_v_blocks_figure" ADD CONSTRAINT "_rooms_v_blocks_figure_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_rooms_v_blocks_figure" ADD CONSTRAINT "_rooms_v_blocks_figure_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_rooms_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_rooms_v_blocks_interface_study" ADD CONSTRAINT "_rooms_v_blocks_interface_study_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_rooms_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_rooms_v_blocks_metrics_items" ADD CONSTRAINT "_rooms_v_blocks_metrics_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_rooms_v_blocks_metrics"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_rooms_v_blocks_metrics" ADD CONSTRAINT "_rooms_v_blocks_metrics_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_rooms_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_rooms_v_blocks_evidence_items" ADD CONSTRAINT "_rooms_v_blocks_evidence_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_rooms_v_blocks_evidence"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_rooms_v_blocks_evidence" ADD CONSTRAINT "_rooms_v_blocks_evidence_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_rooms_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_rooms_v_blocks_timeline_entries" ADD CONSTRAINT "_rooms_v_blocks_timeline_entries_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_rooms_v_blocks_timeline"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_rooms_v_blocks_timeline" ADD CONSTRAINT "_rooms_v_blocks_timeline_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_rooms_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_rooms_v_blocks_layers_items" ADD CONSTRAINT "_rooms_v_blocks_layers_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_rooms_v_blocks_layers"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_rooms_v_blocks_layers" ADD CONSTRAINT "_rooms_v_blocks_layers_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_rooms_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_rooms_v_blocks_decisions_items" ADD CONSTRAINT "_rooms_v_blocks_decisions_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_rooms_v_blocks_decisions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_rooms_v_blocks_decisions" ADD CONSTRAINT "_rooms_v_blocks_decisions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_rooms_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_rooms_v_blocks_table" ADD CONSTRAINT "_rooms_v_blocks_table_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_rooms_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_rooms_v_blocks_standings_items" ADD CONSTRAINT "_rooms_v_blocks_standings_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_rooms_v_blocks_standings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_rooms_v_blocks_standings" ADD CONSTRAINT "_rooms_v_blocks_standings_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_rooms_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_rooms_v" ADD CONSTRAINT "_rooms_v_parent_id_rooms_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."rooms"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_rooms_v" ADD CONSTRAINT "_rooms_v_version_project_id_projects_id_fk" FOREIGN KEY ("version_project_id") REFERENCES "public"."projects"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "projects_blocks_layers_items_order_idx" ON "projects_blocks_layers_items" USING btree ("_order");
  CREATE INDEX "projects_blocks_layers_items_parent_id_idx" ON "projects_blocks_layers_items" USING btree ("_parent_id");
  CREATE INDEX "projects_blocks_layers_order_idx" ON "projects_blocks_layers" USING btree ("_order");
  CREATE INDEX "projects_blocks_layers_parent_id_idx" ON "projects_blocks_layers" USING btree ("_parent_id");
  CREATE INDEX "projects_blocks_layers_path_idx" ON "projects_blocks_layers" USING btree ("_path");
  CREATE INDEX "projects_blocks_decisions_items_order_idx" ON "projects_blocks_decisions_items" USING btree ("_order");
  CREATE INDEX "projects_blocks_decisions_items_parent_id_idx" ON "projects_blocks_decisions_items" USING btree ("_parent_id");
  CREATE INDEX "projects_blocks_decisions_order_idx" ON "projects_blocks_decisions" USING btree ("_order");
  CREATE INDEX "projects_blocks_decisions_parent_id_idx" ON "projects_blocks_decisions" USING btree ("_parent_id");
  CREATE INDEX "projects_blocks_decisions_path_idx" ON "projects_blocks_decisions" USING btree ("_path");
  CREATE INDEX "projects_blocks_table_order_idx" ON "projects_blocks_table" USING btree ("_order");
  CREATE INDEX "projects_blocks_table_parent_id_idx" ON "projects_blocks_table" USING btree ("_parent_id");
  CREATE INDEX "projects_blocks_table_path_idx" ON "projects_blocks_table" USING btree ("_path");
  CREATE INDEX "projects_blocks_standings_items_order_idx" ON "projects_blocks_standings_items" USING btree ("_order");
  CREATE INDEX "projects_blocks_standings_items_parent_id_idx" ON "projects_blocks_standings_items" USING btree ("_parent_id");
  CREATE INDEX "projects_blocks_standings_order_idx" ON "projects_blocks_standings" USING btree ("_order");
  CREATE INDEX "projects_blocks_standings_parent_id_idx" ON "projects_blocks_standings" USING btree ("_parent_id");
  CREATE INDEX "projects_blocks_standings_path_idx" ON "projects_blocks_standings" USING btree ("_path");
  CREATE INDEX "_projects_v_blocks_layers_items_order_idx" ON "_projects_v_blocks_layers_items" USING btree ("_order");
  CREATE INDEX "_projects_v_blocks_layers_items_parent_id_idx" ON "_projects_v_blocks_layers_items" USING btree ("_parent_id");
  CREATE INDEX "_projects_v_blocks_layers_order_idx" ON "_projects_v_blocks_layers" USING btree ("_order");
  CREATE INDEX "_projects_v_blocks_layers_parent_id_idx" ON "_projects_v_blocks_layers" USING btree ("_parent_id");
  CREATE INDEX "_projects_v_blocks_layers_path_idx" ON "_projects_v_blocks_layers" USING btree ("_path");
  CREATE INDEX "_projects_v_blocks_decisions_items_order_idx" ON "_projects_v_blocks_decisions_items" USING btree ("_order");
  CREATE INDEX "_projects_v_blocks_decisions_items_parent_id_idx" ON "_projects_v_blocks_decisions_items" USING btree ("_parent_id");
  CREATE INDEX "_projects_v_blocks_decisions_order_idx" ON "_projects_v_blocks_decisions" USING btree ("_order");
  CREATE INDEX "_projects_v_blocks_decisions_parent_id_idx" ON "_projects_v_blocks_decisions" USING btree ("_parent_id");
  CREATE INDEX "_projects_v_blocks_decisions_path_idx" ON "_projects_v_blocks_decisions" USING btree ("_path");
  CREATE INDEX "_projects_v_blocks_table_order_idx" ON "_projects_v_blocks_table" USING btree ("_order");
  CREATE INDEX "_projects_v_blocks_table_parent_id_idx" ON "_projects_v_blocks_table" USING btree ("_parent_id");
  CREATE INDEX "_projects_v_blocks_table_path_idx" ON "_projects_v_blocks_table" USING btree ("_path");
  CREATE INDEX "_projects_v_blocks_standings_items_order_idx" ON "_projects_v_blocks_standings_items" USING btree ("_order");
  CREATE INDEX "_projects_v_blocks_standings_items_parent_id_idx" ON "_projects_v_blocks_standings_items" USING btree ("_parent_id");
  CREATE INDEX "_projects_v_blocks_standings_order_idx" ON "_projects_v_blocks_standings" USING btree ("_order");
  CREATE INDEX "_projects_v_blocks_standings_parent_id_idx" ON "_projects_v_blocks_standings" USING btree ("_parent_id");
  CREATE INDEX "_projects_v_blocks_standings_path_idx" ON "_projects_v_blocks_standings" USING btree ("_path");
  CREATE INDEX "rooms_blocks_narrative_order_idx" ON "rooms_blocks_narrative" USING btree ("_order");
  CREATE INDEX "rooms_blocks_narrative_parent_id_idx" ON "rooms_blocks_narrative" USING btree ("_parent_id");
  CREATE INDEX "rooms_blocks_narrative_path_idx" ON "rooms_blocks_narrative" USING btree ("_path");
  CREATE INDEX "rooms_blocks_specimen_rows_order_idx" ON "rooms_blocks_specimen_rows" USING btree ("_order");
  CREATE INDEX "rooms_blocks_specimen_rows_parent_id_idx" ON "rooms_blocks_specimen_rows" USING btree ("_parent_id");
  CREATE INDEX "rooms_blocks_specimen_order_idx" ON "rooms_blocks_specimen" USING btree ("_order");
  CREATE INDEX "rooms_blocks_specimen_parent_id_idx" ON "rooms_blocks_specimen" USING btree ("_parent_id");
  CREATE INDEX "rooms_blocks_specimen_path_idx" ON "rooms_blocks_specimen" USING btree ("_path");
  CREATE INDEX "rooms_blocks_diagram_order_idx" ON "rooms_blocks_diagram" USING btree ("_order");
  CREATE INDEX "rooms_blocks_diagram_parent_id_idx" ON "rooms_blocks_diagram" USING btree ("_parent_id");
  CREATE INDEX "rooms_blocks_diagram_path_idx" ON "rooms_blocks_diagram" USING btree ("_path");
  CREATE INDEX "rooms_blocks_pipeline_stages_order_idx" ON "rooms_blocks_pipeline_stages" USING btree ("_order");
  CREATE INDEX "rooms_blocks_pipeline_stages_parent_id_idx" ON "rooms_blocks_pipeline_stages" USING btree ("_parent_id");
  CREATE INDEX "rooms_blocks_pipeline_order_idx" ON "rooms_blocks_pipeline" USING btree ("_order");
  CREATE INDEX "rooms_blocks_pipeline_parent_id_idx" ON "rooms_blocks_pipeline" USING btree ("_parent_id");
  CREATE INDEX "rooms_blocks_pipeline_path_idx" ON "rooms_blocks_pipeline" USING btree ("_path");
  CREATE INDEX "rooms_blocks_principles_items_order_idx" ON "rooms_blocks_principles_items" USING btree ("_order");
  CREATE INDEX "rooms_blocks_principles_items_parent_id_idx" ON "rooms_blocks_principles_items" USING btree ("_parent_id");
  CREATE INDEX "rooms_blocks_principles_order_idx" ON "rooms_blocks_principles" USING btree ("_order");
  CREATE INDEX "rooms_blocks_principles_parent_id_idx" ON "rooms_blocks_principles" USING btree ("_parent_id");
  CREATE INDEX "rooms_blocks_principles_path_idx" ON "rooms_blocks_principles" USING btree ("_path");
  CREATE INDEX "rooms_blocks_figure_order_idx" ON "rooms_blocks_figure" USING btree ("_order");
  CREATE INDEX "rooms_blocks_figure_parent_id_idx" ON "rooms_blocks_figure" USING btree ("_parent_id");
  CREATE INDEX "rooms_blocks_figure_path_idx" ON "rooms_blocks_figure" USING btree ("_path");
  CREATE INDEX "rooms_blocks_figure_image_idx" ON "rooms_blocks_figure" USING btree ("image_id");
  CREATE INDEX "rooms_blocks_interface_study_order_idx" ON "rooms_blocks_interface_study" USING btree ("_order");
  CREATE INDEX "rooms_blocks_interface_study_parent_id_idx" ON "rooms_blocks_interface_study" USING btree ("_parent_id");
  CREATE INDEX "rooms_blocks_interface_study_path_idx" ON "rooms_blocks_interface_study" USING btree ("_path");
  CREATE INDEX "rooms_blocks_metrics_items_order_idx" ON "rooms_blocks_metrics_items" USING btree ("_order");
  CREATE INDEX "rooms_blocks_metrics_items_parent_id_idx" ON "rooms_blocks_metrics_items" USING btree ("_parent_id");
  CREATE INDEX "rooms_blocks_metrics_order_idx" ON "rooms_blocks_metrics" USING btree ("_order");
  CREATE INDEX "rooms_blocks_metrics_parent_id_idx" ON "rooms_blocks_metrics" USING btree ("_parent_id");
  CREATE INDEX "rooms_blocks_metrics_path_idx" ON "rooms_blocks_metrics" USING btree ("_path");
  CREATE INDEX "rooms_blocks_evidence_items_order_idx" ON "rooms_blocks_evidence_items" USING btree ("_order");
  CREATE INDEX "rooms_blocks_evidence_items_parent_id_idx" ON "rooms_blocks_evidence_items" USING btree ("_parent_id");
  CREATE INDEX "rooms_blocks_evidence_order_idx" ON "rooms_blocks_evidence" USING btree ("_order");
  CREATE INDEX "rooms_blocks_evidence_parent_id_idx" ON "rooms_blocks_evidence" USING btree ("_parent_id");
  CREATE INDEX "rooms_blocks_evidence_path_idx" ON "rooms_blocks_evidence" USING btree ("_path");
  CREATE INDEX "rooms_blocks_timeline_entries_order_idx" ON "rooms_blocks_timeline_entries" USING btree ("_order");
  CREATE INDEX "rooms_blocks_timeline_entries_parent_id_idx" ON "rooms_blocks_timeline_entries" USING btree ("_parent_id");
  CREATE INDEX "rooms_blocks_timeline_order_idx" ON "rooms_blocks_timeline" USING btree ("_order");
  CREATE INDEX "rooms_blocks_timeline_parent_id_idx" ON "rooms_blocks_timeline" USING btree ("_parent_id");
  CREATE INDEX "rooms_blocks_timeline_path_idx" ON "rooms_blocks_timeline" USING btree ("_path");
  CREATE INDEX "rooms_blocks_layers_items_order_idx" ON "rooms_blocks_layers_items" USING btree ("_order");
  CREATE INDEX "rooms_blocks_layers_items_parent_id_idx" ON "rooms_blocks_layers_items" USING btree ("_parent_id");
  CREATE INDEX "rooms_blocks_layers_order_idx" ON "rooms_blocks_layers" USING btree ("_order");
  CREATE INDEX "rooms_blocks_layers_parent_id_idx" ON "rooms_blocks_layers" USING btree ("_parent_id");
  CREATE INDEX "rooms_blocks_layers_path_idx" ON "rooms_blocks_layers" USING btree ("_path");
  CREATE INDEX "rooms_blocks_decisions_items_order_idx" ON "rooms_blocks_decisions_items" USING btree ("_order");
  CREATE INDEX "rooms_blocks_decisions_items_parent_id_idx" ON "rooms_blocks_decisions_items" USING btree ("_parent_id");
  CREATE INDEX "rooms_blocks_decisions_order_idx" ON "rooms_blocks_decisions" USING btree ("_order");
  CREATE INDEX "rooms_blocks_decisions_parent_id_idx" ON "rooms_blocks_decisions" USING btree ("_parent_id");
  CREATE INDEX "rooms_blocks_decisions_path_idx" ON "rooms_blocks_decisions" USING btree ("_path");
  CREATE INDEX "rooms_blocks_table_order_idx" ON "rooms_blocks_table" USING btree ("_order");
  CREATE INDEX "rooms_blocks_table_parent_id_idx" ON "rooms_blocks_table" USING btree ("_parent_id");
  CREATE INDEX "rooms_blocks_table_path_idx" ON "rooms_blocks_table" USING btree ("_path");
  CREATE INDEX "rooms_blocks_standings_items_order_idx" ON "rooms_blocks_standings_items" USING btree ("_order");
  CREATE INDEX "rooms_blocks_standings_items_parent_id_idx" ON "rooms_blocks_standings_items" USING btree ("_parent_id");
  CREATE INDEX "rooms_blocks_standings_order_idx" ON "rooms_blocks_standings" USING btree ("_order");
  CREATE INDEX "rooms_blocks_standings_parent_id_idx" ON "rooms_blocks_standings" USING btree ("_parent_id");
  CREATE INDEX "rooms_blocks_standings_path_idx" ON "rooms_blocks_standings" USING btree ("_path");
  CREATE INDEX "rooms_project_idx" ON "rooms" USING btree ("project_id");
  CREATE INDEX "rooms_slug_idx" ON "rooms" USING btree ("slug");
  CREATE INDEX "rooms_order_idx" ON "rooms" USING btree ("order");
  CREATE INDEX "rooms_visibility_idx" ON "rooms" USING btree ("visibility");
  CREATE INDEX "rooms_updated_at_idx" ON "rooms" USING btree ("updated_at");
  CREATE INDEX "rooms_created_at_idx" ON "rooms" USING btree ("created_at");
  CREATE INDEX "rooms__status_idx" ON "rooms" USING btree ("_status");
  CREATE UNIQUE INDEX "project_slug_idx" ON "rooms" USING btree ("project_id","slug");
  CREATE INDEX "_rooms_v_blocks_narrative_order_idx" ON "_rooms_v_blocks_narrative" USING btree ("_order");
  CREATE INDEX "_rooms_v_blocks_narrative_parent_id_idx" ON "_rooms_v_blocks_narrative" USING btree ("_parent_id");
  CREATE INDEX "_rooms_v_blocks_narrative_path_idx" ON "_rooms_v_blocks_narrative" USING btree ("_path");
  CREATE INDEX "_rooms_v_blocks_specimen_rows_order_idx" ON "_rooms_v_blocks_specimen_rows" USING btree ("_order");
  CREATE INDEX "_rooms_v_blocks_specimen_rows_parent_id_idx" ON "_rooms_v_blocks_specimen_rows" USING btree ("_parent_id");
  CREATE INDEX "_rooms_v_blocks_specimen_order_idx" ON "_rooms_v_blocks_specimen" USING btree ("_order");
  CREATE INDEX "_rooms_v_blocks_specimen_parent_id_idx" ON "_rooms_v_blocks_specimen" USING btree ("_parent_id");
  CREATE INDEX "_rooms_v_blocks_specimen_path_idx" ON "_rooms_v_blocks_specimen" USING btree ("_path");
  CREATE INDEX "_rooms_v_blocks_diagram_order_idx" ON "_rooms_v_blocks_diagram" USING btree ("_order");
  CREATE INDEX "_rooms_v_blocks_diagram_parent_id_idx" ON "_rooms_v_blocks_diagram" USING btree ("_parent_id");
  CREATE INDEX "_rooms_v_blocks_diagram_path_idx" ON "_rooms_v_blocks_diagram" USING btree ("_path");
  CREATE INDEX "_rooms_v_blocks_pipeline_stages_order_idx" ON "_rooms_v_blocks_pipeline_stages" USING btree ("_order");
  CREATE INDEX "_rooms_v_blocks_pipeline_stages_parent_id_idx" ON "_rooms_v_blocks_pipeline_stages" USING btree ("_parent_id");
  CREATE INDEX "_rooms_v_blocks_pipeline_order_idx" ON "_rooms_v_blocks_pipeline" USING btree ("_order");
  CREATE INDEX "_rooms_v_blocks_pipeline_parent_id_idx" ON "_rooms_v_blocks_pipeline" USING btree ("_parent_id");
  CREATE INDEX "_rooms_v_blocks_pipeline_path_idx" ON "_rooms_v_blocks_pipeline" USING btree ("_path");
  CREATE INDEX "_rooms_v_blocks_principles_items_order_idx" ON "_rooms_v_blocks_principles_items" USING btree ("_order");
  CREATE INDEX "_rooms_v_blocks_principles_items_parent_id_idx" ON "_rooms_v_blocks_principles_items" USING btree ("_parent_id");
  CREATE INDEX "_rooms_v_blocks_principles_order_idx" ON "_rooms_v_blocks_principles" USING btree ("_order");
  CREATE INDEX "_rooms_v_blocks_principles_parent_id_idx" ON "_rooms_v_blocks_principles" USING btree ("_parent_id");
  CREATE INDEX "_rooms_v_blocks_principles_path_idx" ON "_rooms_v_blocks_principles" USING btree ("_path");
  CREATE INDEX "_rooms_v_blocks_figure_order_idx" ON "_rooms_v_blocks_figure" USING btree ("_order");
  CREATE INDEX "_rooms_v_blocks_figure_parent_id_idx" ON "_rooms_v_blocks_figure" USING btree ("_parent_id");
  CREATE INDEX "_rooms_v_blocks_figure_path_idx" ON "_rooms_v_blocks_figure" USING btree ("_path");
  CREATE INDEX "_rooms_v_blocks_figure_image_idx" ON "_rooms_v_blocks_figure" USING btree ("image_id");
  CREATE INDEX "_rooms_v_blocks_interface_study_order_idx" ON "_rooms_v_blocks_interface_study" USING btree ("_order");
  CREATE INDEX "_rooms_v_blocks_interface_study_parent_id_idx" ON "_rooms_v_blocks_interface_study" USING btree ("_parent_id");
  CREATE INDEX "_rooms_v_blocks_interface_study_path_idx" ON "_rooms_v_blocks_interface_study" USING btree ("_path");
  CREATE INDEX "_rooms_v_blocks_metrics_items_order_idx" ON "_rooms_v_blocks_metrics_items" USING btree ("_order");
  CREATE INDEX "_rooms_v_blocks_metrics_items_parent_id_idx" ON "_rooms_v_blocks_metrics_items" USING btree ("_parent_id");
  CREATE INDEX "_rooms_v_blocks_metrics_order_idx" ON "_rooms_v_blocks_metrics" USING btree ("_order");
  CREATE INDEX "_rooms_v_blocks_metrics_parent_id_idx" ON "_rooms_v_blocks_metrics" USING btree ("_parent_id");
  CREATE INDEX "_rooms_v_blocks_metrics_path_idx" ON "_rooms_v_blocks_metrics" USING btree ("_path");
  CREATE INDEX "_rooms_v_blocks_evidence_items_order_idx" ON "_rooms_v_blocks_evidence_items" USING btree ("_order");
  CREATE INDEX "_rooms_v_blocks_evidence_items_parent_id_idx" ON "_rooms_v_blocks_evidence_items" USING btree ("_parent_id");
  CREATE INDEX "_rooms_v_blocks_evidence_order_idx" ON "_rooms_v_blocks_evidence" USING btree ("_order");
  CREATE INDEX "_rooms_v_blocks_evidence_parent_id_idx" ON "_rooms_v_blocks_evidence" USING btree ("_parent_id");
  CREATE INDEX "_rooms_v_blocks_evidence_path_idx" ON "_rooms_v_blocks_evidence" USING btree ("_path");
  CREATE INDEX "_rooms_v_blocks_timeline_entries_order_idx" ON "_rooms_v_blocks_timeline_entries" USING btree ("_order");
  CREATE INDEX "_rooms_v_blocks_timeline_entries_parent_id_idx" ON "_rooms_v_blocks_timeline_entries" USING btree ("_parent_id");
  CREATE INDEX "_rooms_v_blocks_timeline_order_idx" ON "_rooms_v_blocks_timeline" USING btree ("_order");
  CREATE INDEX "_rooms_v_blocks_timeline_parent_id_idx" ON "_rooms_v_blocks_timeline" USING btree ("_parent_id");
  CREATE INDEX "_rooms_v_blocks_timeline_path_idx" ON "_rooms_v_blocks_timeline" USING btree ("_path");
  CREATE INDEX "_rooms_v_blocks_layers_items_order_idx" ON "_rooms_v_blocks_layers_items" USING btree ("_order");
  CREATE INDEX "_rooms_v_blocks_layers_items_parent_id_idx" ON "_rooms_v_blocks_layers_items" USING btree ("_parent_id");
  CREATE INDEX "_rooms_v_blocks_layers_order_idx" ON "_rooms_v_blocks_layers" USING btree ("_order");
  CREATE INDEX "_rooms_v_blocks_layers_parent_id_idx" ON "_rooms_v_blocks_layers" USING btree ("_parent_id");
  CREATE INDEX "_rooms_v_blocks_layers_path_idx" ON "_rooms_v_blocks_layers" USING btree ("_path");
  CREATE INDEX "_rooms_v_blocks_decisions_items_order_idx" ON "_rooms_v_blocks_decisions_items" USING btree ("_order");
  CREATE INDEX "_rooms_v_blocks_decisions_items_parent_id_idx" ON "_rooms_v_blocks_decisions_items" USING btree ("_parent_id");
  CREATE INDEX "_rooms_v_blocks_decisions_order_idx" ON "_rooms_v_blocks_decisions" USING btree ("_order");
  CREATE INDEX "_rooms_v_blocks_decisions_parent_id_idx" ON "_rooms_v_blocks_decisions" USING btree ("_parent_id");
  CREATE INDEX "_rooms_v_blocks_decisions_path_idx" ON "_rooms_v_blocks_decisions" USING btree ("_path");
  CREATE INDEX "_rooms_v_blocks_table_order_idx" ON "_rooms_v_blocks_table" USING btree ("_order");
  CREATE INDEX "_rooms_v_blocks_table_parent_id_idx" ON "_rooms_v_blocks_table" USING btree ("_parent_id");
  CREATE INDEX "_rooms_v_blocks_table_path_idx" ON "_rooms_v_blocks_table" USING btree ("_path");
  CREATE INDEX "_rooms_v_blocks_standings_items_order_idx" ON "_rooms_v_blocks_standings_items" USING btree ("_order");
  CREATE INDEX "_rooms_v_blocks_standings_items_parent_id_idx" ON "_rooms_v_blocks_standings_items" USING btree ("_parent_id");
  CREATE INDEX "_rooms_v_blocks_standings_order_idx" ON "_rooms_v_blocks_standings" USING btree ("_order");
  CREATE INDEX "_rooms_v_blocks_standings_parent_id_idx" ON "_rooms_v_blocks_standings" USING btree ("_parent_id");
  CREATE INDEX "_rooms_v_blocks_standings_path_idx" ON "_rooms_v_blocks_standings" USING btree ("_path");
  CREATE INDEX "_rooms_v_parent_idx" ON "_rooms_v" USING btree ("parent_id");
  CREATE INDEX "_rooms_v_version_version_project_idx" ON "_rooms_v" USING btree ("version_project_id");
  CREATE INDEX "_rooms_v_version_version_slug_idx" ON "_rooms_v" USING btree ("version_slug");
  CREATE INDEX "_rooms_v_version_version_order_idx" ON "_rooms_v" USING btree ("version_order");
  CREATE INDEX "_rooms_v_version_version_visibility_idx" ON "_rooms_v" USING btree ("version_visibility");
  CREATE INDEX "_rooms_v_version_version_updated_at_idx" ON "_rooms_v" USING btree ("version_updated_at");
  CREATE INDEX "_rooms_v_version_version_created_at_idx" ON "_rooms_v" USING btree ("version_created_at");
  CREATE INDEX "_rooms_v_version_version__status_idx" ON "_rooms_v" USING btree ("version__status");
  CREATE INDEX "_rooms_v_created_at_idx" ON "_rooms_v" USING btree ("created_at");
  CREATE INDEX "_rooms_v_updated_at_idx" ON "_rooms_v" USING btree ("updated_at");
  CREATE INDEX "_rooms_v_latest_idx" ON "_rooms_v" USING btree ("latest");
  CREATE INDEX "version_project_version_slug_idx" ON "_rooms_v" USING btree ("version_project_id","version_slug");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_rooms_fk" FOREIGN KEY ("rooms_id") REFERENCES "public"."rooms"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_rooms_id_idx" ON "payload_locked_documents_rels" USING btree ("rooms_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "projects_blocks_layers_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "projects_blocks_layers" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "projects_blocks_decisions_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "projects_blocks_decisions" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "projects_blocks_table" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "projects_blocks_standings_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "projects_blocks_standings" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_projects_v_blocks_layers_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_projects_v_blocks_layers" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_projects_v_blocks_decisions_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_projects_v_blocks_decisions" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_projects_v_blocks_table" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_projects_v_blocks_standings_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_projects_v_blocks_standings" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "rooms_blocks_narrative" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "rooms_blocks_specimen_rows" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "rooms_blocks_specimen" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "rooms_blocks_diagram" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "rooms_blocks_pipeline_stages" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "rooms_blocks_pipeline" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "rooms_blocks_principles_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "rooms_blocks_principles" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "rooms_blocks_figure" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "rooms_blocks_interface_study" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "rooms_blocks_metrics_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "rooms_blocks_metrics" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "rooms_blocks_evidence_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "rooms_blocks_evidence" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "rooms_blocks_timeline_entries" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "rooms_blocks_timeline" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "rooms_blocks_layers_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "rooms_blocks_layers" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "rooms_blocks_decisions_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "rooms_blocks_decisions" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "rooms_blocks_table" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "rooms_blocks_standings_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "rooms_blocks_standings" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "rooms" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_rooms_v_blocks_narrative" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_rooms_v_blocks_specimen_rows" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_rooms_v_blocks_specimen" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_rooms_v_blocks_diagram" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_rooms_v_blocks_pipeline_stages" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_rooms_v_blocks_pipeline" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_rooms_v_blocks_principles_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_rooms_v_blocks_principles" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_rooms_v_blocks_figure" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_rooms_v_blocks_interface_study" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_rooms_v_blocks_metrics_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_rooms_v_blocks_metrics" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_rooms_v_blocks_evidence_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_rooms_v_blocks_evidence" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_rooms_v_blocks_timeline_entries" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_rooms_v_blocks_timeline" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_rooms_v_blocks_layers_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_rooms_v_blocks_layers" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_rooms_v_blocks_decisions_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_rooms_v_blocks_decisions" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_rooms_v_blocks_table" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_rooms_v_blocks_standings_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_rooms_v_blocks_standings" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_rooms_v" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "projects_blocks_layers_items" CASCADE;
  DROP TABLE "projects_blocks_layers" CASCADE;
  DROP TABLE "projects_blocks_decisions_items" CASCADE;
  DROP TABLE "projects_blocks_decisions" CASCADE;
  DROP TABLE "projects_blocks_table" CASCADE;
  DROP TABLE "projects_blocks_standings_items" CASCADE;
  DROP TABLE "projects_blocks_standings" CASCADE;
  DROP TABLE "_projects_v_blocks_layers_items" CASCADE;
  DROP TABLE "_projects_v_blocks_layers" CASCADE;
  DROP TABLE "_projects_v_blocks_decisions_items" CASCADE;
  DROP TABLE "_projects_v_blocks_decisions" CASCADE;
  DROP TABLE "_projects_v_blocks_table" CASCADE;
  DROP TABLE "_projects_v_blocks_standings_items" CASCADE;
  DROP TABLE "_projects_v_blocks_standings" CASCADE;
  DROP TABLE "rooms_blocks_narrative" CASCADE;
  DROP TABLE "rooms_blocks_specimen_rows" CASCADE;
  DROP TABLE "rooms_blocks_specimen" CASCADE;
  DROP TABLE "rooms_blocks_diagram" CASCADE;
  DROP TABLE "rooms_blocks_pipeline_stages" CASCADE;
  DROP TABLE "rooms_blocks_pipeline" CASCADE;
  DROP TABLE "rooms_blocks_principles_items" CASCADE;
  DROP TABLE "rooms_blocks_principles" CASCADE;
  DROP TABLE "rooms_blocks_figure" CASCADE;
  DROP TABLE "rooms_blocks_interface_study" CASCADE;
  DROP TABLE "rooms_blocks_metrics_items" CASCADE;
  DROP TABLE "rooms_blocks_metrics" CASCADE;
  DROP TABLE "rooms_blocks_evidence_items" CASCADE;
  DROP TABLE "rooms_blocks_evidence" CASCADE;
  DROP TABLE "rooms_blocks_timeline_entries" CASCADE;
  DROP TABLE "rooms_blocks_timeline" CASCADE;
  DROP TABLE "rooms_blocks_layers_items" CASCADE;
  DROP TABLE "rooms_blocks_layers" CASCADE;
  DROP TABLE "rooms_blocks_decisions_items" CASCADE;
  DROP TABLE "rooms_blocks_decisions" CASCADE;
  DROP TABLE "rooms_blocks_table" CASCADE;
  DROP TABLE "rooms_blocks_standings_items" CASCADE;
  DROP TABLE "rooms_blocks_standings" CASCADE;
  DROP TABLE "rooms" CASCADE;
  DROP TABLE "_rooms_v_blocks_narrative" CASCADE;
  DROP TABLE "_rooms_v_blocks_specimen_rows" CASCADE;
  DROP TABLE "_rooms_v_blocks_specimen" CASCADE;
  DROP TABLE "_rooms_v_blocks_diagram" CASCADE;
  DROP TABLE "_rooms_v_blocks_pipeline_stages" CASCADE;
  DROP TABLE "_rooms_v_blocks_pipeline" CASCADE;
  DROP TABLE "_rooms_v_blocks_principles_items" CASCADE;
  DROP TABLE "_rooms_v_blocks_principles" CASCADE;
  DROP TABLE "_rooms_v_blocks_figure" CASCADE;
  DROP TABLE "_rooms_v_blocks_interface_study" CASCADE;
  DROP TABLE "_rooms_v_blocks_metrics_items" CASCADE;
  DROP TABLE "_rooms_v_blocks_metrics" CASCADE;
  DROP TABLE "_rooms_v_blocks_evidence_items" CASCADE;
  DROP TABLE "_rooms_v_blocks_evidence" CASCADE;
  DROP TABLE "_rooms_v_blocks_timeline_entries" CASCADE;
  DROP TABLE "_rooms_v_blocks_timeline" CASCADE;
  DROP TABLE "_rooms_v_blocks_layers_items" CASCADE;
  DROP TABLE "_rooms_v_blocks_layers" CASCADE;
  DROP TABLE "_rooms_v_blocks_decisions_items" CASCADE;
  DROP TABLE "_rooms_v_blocks_decisions" CASCADE;
  DROP TABLE "_rooms_v_blocks_table" CASCADE;
  DROP TABLE "_rooms_v_blocks_standings_items" CASCADE;
  DROP TABLE "_rooms_v_blocks_standings" CASCADE;
  DROP TABLE "_rooms_v" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_rooms_fk";
  
  DROP INDEX "payload_locked_documents_rels_rooms_id_idx";
  ALTER TABLE "projects" DROP COLUMN "identity";
  ALTER TABLE "_projects_v" DROP COLUMN "version_identity";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "rooms_id";
  DROP TYPE "public"."enum_projects_blocks_layers_items_state";
  DROP TYPE "public"."enum_projects_blocks_standings_items_state";
  DROP TYPE "public"."enum_projects_identity";
  DROP TYPE "public"."enum__projects_v_blocks_layers_items_state";
  DROP TYPE "public"."enum__projects_v_blocks_standings_items_state";
  DROP TYPE "public"."enum__projects_v_version_identity";
  DROP TYPE "public"."enum_rooms_blocks_diagram_basis";
  DROP TYPE "public"."enum_rooms_blocks_pipeline_stages_status";
  DROP TYPE "public"."enum_rooms_blocks_evidence_items_kind";
  DROP TYPE "public"."enum_rooms_blocks_timeline_entries_precision";
  DROP TYPE "public"."enum_rooms_blocks_layers_items_state";
  DROP TYPE "public"."enum_rooms_blocks_standings_items_state";
  DROP TYPE "public"."enum_rooms_state";
  DROP TYPE "public"."enum_rooms_drawing";
  DROP TYPE "public"."enum_rooms_visibility";
  DROP TYPE "public"."enum_rooms_verification";
  DROP TYPE "public"."enum_rooms_status";
  DROP TYPE "public"."enum__rooms_v_blocks_diagram_basis";
  DROP TYPE "public"."enum__rooms_v_blocks_pipeline_stages_status";
  DROP TYPE "public"."enum__rooms_v_blocks_evidence_items_kind";
  DROP TYPE "public"."enum__rooms_v_blocks_timeline_entries_precision";
  DROP TYPE "public"."enum__rooms_v_blocks_layers_items_state";
  DROP TYPE "public"."enum__rooms_v_blocks_standings_items_state";
  DROP TYPE "public"."enum__rooms_v_version_state";
  DROP TYPE "public"."enum__rooms_v_version_drawing";
  DROP TYPE "public"."enum__rooms_v_version_visibility";
  DROP TYPE "public"."enum__rooms_v_version_verification";
  DROP TYPE "public"."enum__rooms_v_version_status";`)
}
