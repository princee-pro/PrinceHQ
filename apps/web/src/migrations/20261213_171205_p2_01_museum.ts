import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_projects_discipline" AS ENUM('ai-systems', 'ml-data-science', 'data-engineering', 'software-engineering', 'systems-architecture', 'research');
  CREATE TYPE "public"."enum_projects_links_kind" AS ENUM('repository', 'live', 'documentation');
  CREATE TYPE "public"."enum_projects_blocks_pipeline_stages_status" AS ENUM('done', 'in-progress', 'planned', 'not-authorised');
  CREATE TYPE "public"."enum_projects_blocks_evidence_items_kind" AS ENUM('repository', 'document', 'verification', 'decision-record');
  CREATE TYPE "public"."enum_projects_blocks_timeline_entries_precision" AS ENUM('month', 'year');
  CREATE TYPE "public"."enum_projects_gallery" AS ENUM('flagship', 'collection', 'laboratory');
  CREATE TYPE "public"."enum_projects_lab_status" AS ENUM('idea', 'experiment', 'paused');
  CREATE TYPE "public"."enum_projects_period_precision" AS ENUM('month', 'year');
  CREATE TYPE "public"."enum__projects_v_version_discipline" AS ENUM('ai-systems', 'ml-data-science', 'data-engineering', 'software-engineering', 'systems-architecture', 'research');
  CREATE TYPE "public"."enum__projects_v_version_links_kind" AS ENUM('repository', 'live', 'documentation');
  CREATE TYPE "public"."enum__projects_v_blocks_pipeline_stages_status" AS ENUM('done', 'in-progress', 'planned', 'not-authorised');
  CREATE TYPE "public"."enum__projects_v_blocks_evidence_items_kind" AS ENUM('repository', 'document', 'verification', 'decision-record');
  CREATE TYPE "public"."enum__projects_v_blocks_timeline_entries_precision" AS ENUM('month', 'year');
  CREATE TYPE "public"."enum__projects_v_version_gallery" AS ENUM('flagship', 'collection', 'laboratory');
  CREATE TYPE "public"."enum__projects_v_version_lab_status" AS ENUM('idea', 'experiment', 'paused');
  CREATE TYPE "public"."enum__projects_v_version_period_precision" AS ENUM('month', 'year');
  CREATE TYPE "public"."enum_education_level" AS ENUM('secondary', 'bachelor', 'other');
  CREATE TYPE "public"."enum_education_period_precision" AS ENUM('month', 'year');
  CREATE TYPE "public"."enum__education_v_version_level" AS ENUM('secondary', 'bachelor', 'other');
  CREATE TYPE "public"."enum__education_v_version_period_precision" AS ENUM('month', 'year');
  CREATE TYPE "public"."enum_experience_blocks_pipeline_stages_status" AS ENUM('done', 'in-progress', 'planned', 'not-authorised');
  CREATE TYPE "public"."enum_experience_blocks_evidence_items_kind" AS ENUM('repository', 'document', 'verification', 'decision-record');
  CREATE TYPE "public"."enum_experience_blocks_timeline_entries_precision" AS ENUM('month', 'year');
  CREATE TYPE "public"."enum_experience_engagement_type" AS ENUM('employment-full-time', 'employment-part-time', 'contract-freelance', 'internship', 'programme-simulation', 'self-directed');
  CREATE TYPE "public"."enum_experience_period_precision" AS ENUM('month', 'year');
  CREATE TYPE "public"."enum_experience_mode" AS ENUM('remote', 'on-site', 'hybrid');
  CREATE TYPE "public"."enum__experience_v_blocks_pipeline_stages_status" AS ENUM('done', 'in-progress', 'planned', 'not-authorised');
  CREATE TYPE "public"."enum__experience_v_blocks_evidence_items_kind" AS ENUM('repository', 'document', 'verification', 'decision-record');
  CREATE TYPE "public"."enum__experience_v_blocks_timeline_entries_precision" AS ENUM('month', 'year');
  CREATE TYPE "public"."enum__experience_v_version_engagement_type" AS ENUM('employment-full-time', 'employment-part-time', 'contract-freelance', 'internship', 'programme-simulation', 'self-directed');
  CREATE TYPE "public"."enum__experience_v_version_period_precision" AS ENUM('month', 'year');
  CREATE TYPE "public"."enum__experience_v_version_mode" AS ENUM('remote', 'on-site', 'hybrid');
  CREATE TYPE "public"."enum_notes_blocks_pipeline_stages_status" AS ENUM('done', 'in-progress', 'planned', 'not-authorised');
  CREATE TYPE "public"."enum_notes_blocks_evidence_items_kind" AS ENUM('repository', 'document', 'verification', 'decision-record');
  CREATE TYPE "public"."enum_notes_blocks_timeline_entries_precision" AS ENUM('month', 'year');
  CREATE TYPE "public"."enum_notes_kind" AS ENUM('essay', 'note');
  CREATE TYPE "public"."enum_notes_visibility" AS ENUM('private', 'public');
  CREATE TYPE "public"."enum_notes_verification" AS ENUM('unverified', 'verified');
  CREATE TYPE "public"."enum_notes_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__notes_v_blocks_pipeline_stages_status" AS ENUM('done', 'in-progress', 'planned', 'not-authorised');
  CREATE TYPE "public"."enum__notes_v_blocks_evidence_items_kind" AS ENUM('repository', 'document', 'verification', 'decision-record');
  CREATE TYPE "public"."enum__notes_v_blocks_timeline_entries_precision" AS ENUM('month', 'year');
  CREATE TYPE "public"."enum__notes_v_version_kind" AS ENUM('essay', 'note');
  CREATE TYPE "public"."enum__notes_v_version_visibility" AS ENUM('private', 'public');
  CREATE TYPE "public"."enum__notes_v_version_verification" AS ENUM('unverified', 'verified');
  CREATE TYPE "public"."enum__notes_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_decision_records_decision_status" AS ENUM('proposed', 'accepted', 'superseded');
  CREATE TYPE "public"."enum_decision_records_visibility" AS ENUM('private', 'public');
  CREATE TYPE "public"."enum_decision_records_verification" AS ENUM('unverified', 'verified');
  CREATE TYPE "public"."enum_decision_records_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__decision_records_v_version_decision_status" AS ENUM('proposed', 'accepted', 'superseded');
  CREATE TYPE "public"."enum__decision_records_v_version_visibility" AS ENUM('private', 'public');
  CREATE TYPE "public"."enum__decision_records_v_version_verification" AS ENUM('unverified', 'verified');
  CREATE TYPE "public"."enum__decision_records_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_inquiries_inquiry_type" AS ENUM('collaboration', 'role', 'question', 'other');
  CREATE TYPE "public"."enum_wings_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__wings_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_contact_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__contact_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_profiles_entries_placements" AS ENUM('header', 'footer', 'contact');
  CREATE TYPE "public"."enum_profiles_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__profiles_v_version_entries_placements" AS ENUM('header', 'footer', 'contact');
  CREATE TYPE "public"."enum__profiles_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_about_blocks_pipeline_stages_status" AS ENUM('done', 'in-progress', 'planned', 'not-authorised');
  CREATE TYPE "public"."enum_about_blocks_evidence_items_kind" AS ENUM('repository', 'document', 'verification', 'decision-record');
  CREATE TYPE "public"."enum_about_blocks_timeline_entries_precision" AS ENUM('month', 'year');
  CREATE TYPE "public"."enum_about_languages_level" AS ENUM('native', 'fluent', 'professional', 'conversational', 'elementary');
  CREATE TYPE "public"."enum_about_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__about_v_blocks_pipeline_stages_status" AS ENUM('done', 'in-progress', 'planned', 'not-authorised');
  CREATE TYPE "public"."enum__about_v_blocks_evidence_items_kind" AS ENUM('repository', 'document', 'verification', 'decision-record');
  CREATE TYPE "public"."enum__about_v_blocks_timeline_entries_precision" AS ENUM('month', 'year');
  CREATE TYPE "public"."enum__about_v_version_languages_level" AS ENUM('native', 'fluent', 'professional', 'conversational', 'elementary');
  CREATE TYPE "public"."enum__about_v_version_status" AS ENUM('draft', 'published');
  CREATE TABLE "projects_discipline" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_projects_discipline",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "projects_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"url" varchar,
  	"kind" "enum_projects_links_kind" DEFAULT 'documentation'
  );
  
  CREATE TABLE "projects_blocks_narrative" (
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
  
  CREATE TABLE "projects_blocks_specimen_rows" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"value" varchar
  );
  
  CREATE TABLE "projects_blocks_specimen" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"specimen_id" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "projects_blocks_diagram" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"title" varchar,
  	"description" varchar,
  	"graph" jsonb,
  	"block_name" varchar
  );
  
  CREATE TABLE "projects_blocks_pipeline_stages" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"status" "enum_projects_blocks_pipeline_stages_status" DEFAULT 'planned',
  	"description" varchar
  );
  
  CREATE TABLE "projects_blocks_pipeline" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "projects_blocks_principles_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"statement" varchar,
  	"rationale" varchar
  );
  
  CREATE TABLE "projects_blocks_principles" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "projects_blocks_figure" (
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
  
  CREATE TABLE "projects_blocks_interface_study" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"exhibit_key" varchar,
  	"caption" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "projects_blocks_metrics_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"value" numeric,
  	"unit" varchar,
  	"label" varchar,
  	"source" varchar
  );
  
  CREATE TABLE "projects_blocks_metrics" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "projects_blocks_evidence_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"url" varchar,
  	"kind" "enum_projects_blocks_evidence_items_kind" DEFAULT 'document'
  );
  
  CREATE TABLE "projects_blocks_evidence" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "projects_blocks_timeline_entries" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"date" timestamp(3) with time zone,
  	"precision" "enum_projects_blocks_timeline_entries_precision" DEFAULT 'month',
  	"title" varchar,
  	"description" varchar
  );
  
  CREATE TABLE "projects_blocks_timeline" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_projects_v_version_discipline" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum__projects_v_version_discipline",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "_projects_v_version_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"url" varchar,
  	"kind" "enum__projects_v_version_links_kind" DEFAULT 'documentation',
  	"_uuid" varchar
  );
  
  CREATE TABLE "_projects_v_blocks_narrative" (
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
  
  CREATE TABLE "_projects_v_blocks_specimen_rows" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"value" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_projects_v_blocks_specimen" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"specimen_id" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_projects_v_blocks_diagram" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"title" varchar,
  	"description" varchar,
  	"graph" jsonb,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_projects_v_blocks_pipeline_stages" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"status" "enum__projects_v_blocks_pipeline_stages_status" DEFAULT 'planned',
  	"description" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_projects_v_blocks_pipeline" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_projects_v_blocks_principles_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"statement" varchar,
  	"rationale" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_projects_v_blocks_principles" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_projects_v_blocks_figure" (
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
  
  CREATE TABLE "_projects_v_blocks_interface_study" (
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
  
  CREATE TABLE "_projects_v_blocks_metrics_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"value" numeric,
  	"unit" varchar,
  	"label" varchar,
  	"source" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_projects_v_blocks_metrics" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_projects_v_blocks_evidence_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"url" varchar,
  	"kind" "enum__projects_v_blocks_evidence_items_kind" DEFAULT 'document',
  	"_uuid" varchar
  );
  
  CREATE TABLE "_projects_v_blocks_evidence" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_projects_v_blocks_timeline_entries" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"date" timestamp(3) with time zone,
  	"precision" "enum__projects_v_blocks_timeline_entries_precision" DEFAULT 'month',
  	"title" varchar,
  	"description" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_projects_v_blocks_timeline" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "credentials_syllabus" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"topic" varchar
  );
  
  CREATE TABLE "credentials_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"skills_id" integer,
  	"projects_id" integer
  );
  
  CREATE TABLE "_credentials_v_version_syllabus" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"topic" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_credentials_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"skills_id" integer,
  	"projects_id" integer
  );
  
  CREATE TABLE "education_modules" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar
  );
  
  CREATE TABLE "education_roles" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"role" varchar
  );
  
  CREATE TABLE "_education_v_version_modules" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_education_v_version_roles" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"role" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "experience_titles" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar
  );
  
  CREATE TABLE "experience_methods" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"method" varchar
  );
  
  CREATE TABLE "experience_blocks_narrative" (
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
  
  CREATE TABLE "experience_blocks_specimen_rows" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"value" varchar
  );
  
  CREATE TABLE "experience_blocks_specimen" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"specimen_id" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "experience_blocks_diagram" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"title" varchar,
  	"description" varchar,
  	"graph" jsonb,
  	"block_name" varchar
  );
  
  CREATE TABLE "experience_blocks_pipeline_stages" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"status" "enum_experience_blocks_pipeline_stages_status" DEFAULT 'planned',
  	"description" varchar
  );
  
  CREATE TABLE "experience_blocks_pipeline" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "experience_blocks_principles_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"statement" varchar,
  	"rationale" varchar
  );
  
  CREATE TABLE "experience_blocks_principles" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "experience_blocks_figure" (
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
  
  CREATE TABLE "experience_blocks_interface_study" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"exhibit_key" varchar,
  	"caption" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "experience_blocks_metrics_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"value" numeric,
  	"unit" varchar,
  	"label" varchar,
  	"source" varchar
  );
  
  CREATE TABLE "experience_blocks_metrics" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "experience_blocks_evidence_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"url" varchar,
  	"kind" "enum_experience_blocks_evidence_items_kind" DEFAULT 'document'
  );
  
  CREATE TABLE "experience_blocks_evidence" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "experience_blocks_timeline_entries" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"date" timestamp(3) with time zone,
  	"precision" "enum_experience_blocks_timeline_entries_precision" DEFAULT 'month',
  	"title" varchar,
  	"description" varchar
  );
  
  CREATE TABLE "experience_blocks_timeline" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "experience_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"skills_id" integer
  );
  
  CREATE TABLE "_experience_v_version_titles" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_experience_v_version_methods" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"method" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_experience_v_blocks_narrative" (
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
  
  CREATE TABLE "_experience_v_blocks_specimen_rows" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"value" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_experience_v_blocks_specimen" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"specimen_id" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_experience_v_blocks_diagram" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"title" varchar,
  	"description" varchar,
  	"graph" jsonb,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_experience_v_blocks_pipeline_stages" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"status" "enum__experience_v_blocks_pipeline_stages_status" DEFAULT 'planned',
  	"description" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_experience_v_blocks_pipeline" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_experience_v_blocks_principles_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"statement" varchar,
  	"rationale" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_experience_v_blocks_principles" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_experience_v_blocks_figure" (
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
  
  CREATE TABLE "_experience_v_blocks_interface_study" (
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
  
  CREATE TABLE "_experience_v_blocks_metrics_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"value" numeric,
  	"unit" varchar,
  	"label" varchar,
  	"source" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_experience_v_blocks_metrics" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_experience_v_blocks_evidence_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"url" varchar,
  	"kind" "enum__experience_v_blocks_evidence_items_kind" DEFAULT 'document',
  	"_uuid" varchar
  );
  
  CREATE TABLE "_experience_v_blocks_evidence" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_experience_v_blocks_timeline_entries" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"date" timestamp(3) with time zone,
  	"precision" "enum__experience_v_blocks_timeline_entries_precision" DEFAULT 'month',
  	"title" varchar,
  	"description" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_experience_v_blocks_timeline" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_experience_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"skills_id" integer
  );
  
  CREATE TABLE "notes_blocks_narrative" (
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
  
  CREATE TABLE "notes_blocks_specimen_rows" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"value" varchar
  );
  
  CREATE TABLE "notes_blocks_specimen" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"specimen_id" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "notes_blocks_diagram" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"title" varchar,
  	"description" varchar,
  	"graph" jsonb,
  	"block_name" varchar
  );
  
  CREATE TABLE "notes_blocks_pipeline_stages" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"status" "enum_notes_blocks_pipeline_stages_status" DEFAULT 'planned',
  	"description" varchar
  );
  
  CREATE TABLE "notes_blocks_pipeline" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "notes_blocks_principles_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"statement" varchar,
  	"rationale" varchar
  );
  
  CREATE TABLE "notes_blocks_principles" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "notes_blocks_figure" (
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
  
  CREATE TABLE "notes_blocks_interface_study" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"exhibit_key" varchar,
  	"caption" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "notes_blocks_metrics_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"value" numeric,
  	"unit" varchar,
  	"label" varchar,
  	"source" varchar
  );
  
  CREATE TABLE "notes_blocks_metrics" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "notes_blocks_evidence_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"url" varchar,
  	"kind" "enum_notes_blocks_evidence_items_kind" DEFAULT 'document'
  );
  
  CREATE TABLE "notes_blocks_evidence" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "notes_blocks_timeline_entries" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"date" timestamp(3) with time zone,
  	"precision" "enum_notes_blocks_timeline_entries_precision" DEFAULT 'month',
  	"title" varchar,
  	"description" varchar
  );
  
  CREATE TABLE "notes_blocks_timeline" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "notes" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"slug" varchar,
  	"kind" "enum_notes_kind" DEFAULT 'note',
  	"published_on" timestamp(3) with time zone,
  	"summary" varchar,
  	"body" jsonb,
  	"visibility" "enum_notes_visibility" DEFAULT 'private',
  	"verification" "enum_notes_verification" DEFAULT 'unverified',
  	"sources" varchar,
  	"internal_notes" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_notes_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "notes_texts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "_notes_v_blocks_narrative" (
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
  
  CREATE TABLE "_notes_v_blocks_specimen_rows" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"value" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_notes_v_blocks_specimen" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"specimen_id" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_notes_v_blocks_diagram" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"title" varchar,
  	"description" varchar,
  	"graph" jsonb,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_notes_v_blocks_pipeline_stages" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"status" "enum__notes_v_blocks_pipeline_stages_status" DEFAULT 'planned',
  	"description" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_notes_v_blocks_pipeline" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_notes_v_blocks_principles_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"statement" varchar,
  	"rationale" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_notes_v_blocks_principles" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_notes_v_blocks_figure" (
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
  
  CREATE TABLE "_notes_v_blocks_interface_study" (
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
  
  CREATE TABLE "_notes_v_blocks_metrics_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"value" numeric,
  	"unit" varchar,
  	"label" varchar,
  	"source" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_notes_v_blocks_metrics" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_notes_v_blocks_evidence_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"url" varchar,
  	"kind" "enum__notes_v_blocks_evidence_items_kind" DEFAULT 'document',
  	"_uuid" varchar
  );
  
  CREATE TABLE "_notes_v_blocks_evidence" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_notes_v_blocks_timeline_entries" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"date" timestamp(3) with time zone,
  	"precision" "enum__notes_v_blocks_timeline_entries_precision" DEFAULT 'month',
  	"title" varchar,
  	"description" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_notes_v_blocks_timeline" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_notes_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_title" varchar,
  	"version_slug" varchar,
  	"version_kind" "enum__notes_v_version_kind" DEFAULT 'note',
  	"version_published_on" timestamp(3) with time zone,
  	"version_summary" varchar,
  	"version_body" jsonb,
  	"version_visibility" "enum__notes_v_version_visibility" DEFAULT 'private',
  	"version_verification" "enum__notes_v_version_verification" DEFAULT 'unverified',
  	"version_sources" varchar,
  	"version_internal_notes" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__notes_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "_notes_v_texts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "decision_records" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"number" numeric,
  	"title" varchar,
  	"slug" varchar,
  	"decision_status" "enum_decision_records_decision_status" DEFAULT 'accepted',
  	"summary" varchar,
  	"body" jsonb,
  	"visibility" "enum_decision_records_visibility" DEFAULT 'private',
  	"verification" "enum_decision_records_verification" DEFAULT 'unverified',
  	"sources" varchar,
  	"internal_notes" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_decision_records_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "_decision_records_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_number" numeric,
  	"version_title" varchar,
  	"version_slug" varchar,
  	"version_decision_status" "enum__decision_records_v_version_decision_status" DEFAULT 'accepted',
  	"version_summary" varchar,
  	"version_body" jsonb,
  	"version_visibility" "enum__decision_records_v_version_visibility" DEFAULT 'private',
  	"version_verification" "enum__decision_records_v_version_verification" DEFAULT 'unverified',
  	"version_sources" varchar,
  	"version_internal_notes" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__decision_records_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "inquiries" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"email" varchar NOT NULL,
  	"organisation" varchar,
  	"inquiry_type" "enum_inquiries_inquiry_type" DEFAULT 'other' NOT NULL,
  	"message" varchar NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "wings_colophon_team" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"member" varchar,
  	"responsibility" varchar
  );
  
  CREATE TABLE "wings_colophon_governance" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"rule" varchar
  );
  
  CREATE TABLE "wings" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"atrium_label" varchar,
  	"atrium_intro" varchar,
  	"work_label" varchar,
  	"work_intro" varchar,
  	"collections_label" varchar,
  	"collections_intro" varchar,
  	"laboratory_label" varchar,
  	"laboratory_intro" varchar,
  	"archive_label" varchar,
  	"archive_intro" varchar,
  	"record_label" varchar,
  	"record_intro" varchar,
  	"writing_label" varchar,
  	"writing_intro" varchar,
  	"about_label" varchar,
  	"about_intro" varchar,
  	"colophon_label" varchar,
  	"colophon_intro" varchar,
  	"correspondence_label" varchar,
  	"correspondence_intro" varchar,
  	"ask_label" varchar,
  	"ask_intro" varchar,
  	"_status" "enum_wings_status" DEFAULT 'draft',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "_wings_v_version_colophon_team" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"member" varchar,
  	"responsibility" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_wings_v_version_colophon_governance" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"rule" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_wings_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_atrium_label" varchar,
  	"version_atrium_intro" varchar,
  	"version_work_label" varchar,
  	"version_work_intro" varchar,
  	"version_collections_label" varchar,
  	"version_collections_intro" varchar,
  	"version_laboratory_label" varchar,
  	"version_laboratory_intro" varchar,
  	"version_archive_label" varchar,
  	"version_archive_intro" varchar,
  	"version_record_label" varchar,
  	"version_record_intro" varchar,
  	"version_writing_label" varchar,
  	"version_writing_intro" varchar,
  	"version_about_label" varchar,
  	"version_about_intro" varchar,
  	"version_colophon_label" varchar,
  	"version_colophon_intro" varchar,
  	"version_correspondence_label" varchar,
  	"version_correspondence_intro" varchar,
  	"version_ask_label" varchar,
  	"version_ask_intro" varchar,
  	"version__status" "enum__wings_v_version_status" DEFAULT 'draft',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "contact_open_to" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"line" varchar
  );
  
  CREATE TABLE "contact" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"public_email" varchar,
  	"whatsapp_number" varchar,
  	"booking_url" varchar,
  	"booking_label" varchar,
  	"timezone_label" varchar,
  	"show_open_to" boolean DEFAULT false,
  	"_status" "enum_contact_status" DEFAULT 'draft',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "_contact_v_version_open_to" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"line" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_contact_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_public_email" varchar,
  	"version_whatsapp_number" varchar,
  	"version_booking_url" varchar,
  	"version_booking_label" varchar,
  	"version_timezone_label" varchar,
  	"version_show_open_to" boolean DEFAULT false,
  	"version__status" "enum__contact_v_version_status" DEFAULT 'draft',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "profiles_entries_placements" (
  	"order" integer NOT NULL,
  	"parent_id" varchar NOT NULL,
  	"value" "enum_profiles_entries_placements",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "profiles_entries" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"network" varchar,
  	"url" varchar,
  	"order" numeric DEFAULT 0
  );
  
  CREATE TABLE "profiles" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"_status" "enum_profiles_status" DEFAULT 'draft',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "_profiles_v_version_entries_placements" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum__profiles_v_version_entries_placements",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "_profiles_v_version_entries" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"network" varchar,
  	"url" varchar,
  	"order" numeric DEFAULT 0,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_profiles_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version__status" "enum__profiles_v_version_status" DEFAULT 'draft',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "about_blocks_narrative" (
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
  
  CREATE TABLE "about_blocks_specimen_rows" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"value" varchar
  );
  
  CREATE TABLE "about_blocks_specimen" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"specimen_id" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "about_blocks_diagram" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"title" varchar,
  	"description" varchar,
  	"graph" jsonb,
  	"block_name" varchar
  );
  
  CREATE TABLE "about_blocks_pipeline_stages" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"status" "enum_about_blocks_pipeline_stages_status" DEFAULT 'planned',
  	"description" varchar
  );
  
  CREATE TABLE "about_blocks_pipeline" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "about_blocks_principles_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"statement" varchar,
  	"rationale" varchar
  );
  
  CREATE TABLE "about_blocks_principles" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "about_blocks_figure" (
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
  
  CREATE TABLE "about_blocks_interface_study" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"exhibit_key" varchar,
  	"caption" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "about_blocks_metrics_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"value" numeric,
  	"unit" varchar,
  	"label" varchar,
  	"source" varchar
  );
  
  CREATE TABLE "about_blocks_metrics" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "about_blocks_evidence_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"url" varchar,
  	"kind" "enum_about_blocks_evidence_items_kind" DEFAULT 'document'
  );
  
  CREATE TABLE "about_blocks_evidence" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "about_blocks_timeline_entries" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"date" timestamp(3) with time zone,
  	"precision" "enum_about_blocks_timeline_entries_precision" DEFAULT 'month',
  	"title" varchar,
  	"description" varchar
  );
  
  CREATE TABLE "about_blocks_timeline" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "about_languages" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"language" varchar,
  	"level" "enum_about_languages_level"
  );
  
  CREATE TABLE "about_interests" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"interest" varchar
  );
  
  CREATE TABLE "about" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"portrait_id" integer,
  	"location" varchar,
  	"_status" "enum_about_status" DEFAULT 'draft',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "_about_v_blocks_narrative" (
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
  
  CREATE TABLE "_about_v_blocks_specimen_rows" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"value" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_about_v_blocks_specimen" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"specimen_id" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_about_v_blocks_diagram" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"title" varchar,
  	"description" varchar,
  	"graph" jsonb,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_about_v_blocks_pipeline_stages" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"status" "enum__about_v_blocks_pipeline_stages_status" DEFAULT 'planned',
  	"description" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_about_v_blocks_pipeline" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_about_v_blocks_principles_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"statement" varchar,
  	"rationale" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_about_v_blocks_principles" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_about_v_blocks_figure" (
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
  
  CREATE TABLE "_about_v_blocks_interface_study" (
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
  
  CREATE TABLE "_about_v_blocks_metrics_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"value" numeric,
  	"unit" varchar,
  	"label" varchar,
  	"source" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_about_v_blocks_metrics" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_about_v_blocks_evidence_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"url" varchar,
  	"kind" "enum__about_v_blocks_evidence_items_kind" DEFAULT 'document',
  	"_uuid" varchar
  );
  
  CREATE TABLE "_about_v_blocks_evidence" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_about_v_blocks_timeline_entries" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"date" timestamp(3) with time zone,
  	"precision" "enum__about_v_blocks_timeline_entries_precision" DEFAULT 'month',
  	"title" varchar,
  	"description" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_about_v_blocks_timeline" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_about_v_version_languages" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"language" varchar,
  	"level" "enum__about_v_version_languages_level",
  	"_uuid" varchar
  );
  
  CREATE TABLE "_about_v_version_interests" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"interest" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_about_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_portrait_id" integer,
  	"version_location" varchar,
  	"version__status" "enum__about_v_version_status" DEFAULT 'draft',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  ALTER TABLE "organizations" ADD COLUMN "slug" varchar;
  ALTER TABLE "_organizations_v" ADD COLUMN "version_slug" varchar;
  ALTER TABLE "projects" ADD COLUMN "gallery" "enum_projects_gallery" DEFAULT 'collection';
  ALTER TABLE "projects" ADD COLUMN "lab_status" "enum_projects_lab_status";
  ALTER TABLE "projects" ADD COLUMN "role" varchar;
  ALTER TABLE "projects" ADD COLUMN "start_date" timestamp(3) with time zone;
  ALTER TABLE "projects" ADD COLUMN "end_date" timestamp(3) with time zone;
  ALTER TABLE "projects" ADD COLUMN "period_precision" "enum_projects_period_precision" DEFAULT 'month';
  ALTER TABLE "_projects_v" ADD COLUMN "version_gallery" "enum__projects_v_version_gallery" DEFAULT 'collection';
  ALTER TABLE "_projects_v" ADD COLUMN "version_lab_status" "enum__projects_v_version_lab_status";
  ALTER TABLE "_projects_v" ADD COLUMN "version_role" varchar;
  ALTER TABLE "_projects_v" ADD COLUMN "version_start_date" timestamp(3) with time zone;
  ALTER TABLE "_projects_v" ADD COLUMN "version_end_date" timestamp(3) with time zone;
  ALTER TABLE "_projects_v" ADD COLUMN "version_period_precision" "enum__projects_v_version_period_precision" DEFAULT 'month';
  ALTER TABLE "credentials" ADD COLUMN "slug" varchar;
  ALTER TABLE "credentials" ADD COLUMN "completed_on" timestamp(3) with time zone;
  ALTER TABLE "credentials" ADD COLUMN "exhibit" boolean DEFAULT false;
  ALTER TABLE "_credentials_v" ADD COLUMN "version_slug" varchar;
  ALTER TABLE "_credentials_v" ADD COLUMN "version_completed_on" timestamp(3) with time zone;
  ALTER TABLE "_credentials_v" ADD COLUMN "version_exhibit" boolean DEFAULT false;
  ALTER TABLE "education" ADD COLUMN "slug" varchar;
  ALTER TABLE "education" ADD COLUMN "level" "enum_education_level";
  ALTER TABLE "education" ADD COLUMN "programme" varchar;
  ALTER TABLE "education" ADD COLUMN "faculty" varchar;
  ALTER TABLE "education" ADD COLUMN "period_precision" "enum_education_period_precision" DEFAULT 'month';
  ALTER TABLE "_education_v" ADD COLUMN "version_slug" varchar;
  ALTER TABLE "_education_v" ADD COLUMN "version_level" "enum__education_v_version_level";
  ALTER TABLE "_education_v" ADD COLUMN "version_programme" varchar;
  ALTER TABLE "_education_v" ADD COLUMN "version_faculty" varchar;
  ALTER TABLE "_education_v" ADD COLUMN "version_period_precision" "enum__education_v_version_period_precision" DEFAULT 'month';
  ALTER TABLE "experience" ADD COLUMN "slug" varchar;
  ALTER TABLE "experience" ADD COLUMN "engagement_type" "enum_experience_engagement_type";
  ALTER TABLE "experience" ADD COLUMN "org_url" varchar;
  ALTER TABLE "experience" ADD COLUMN "org_logo_id" integer;
  ALTER TABLE "experience" ADD COLUMN "period_precision" "enum_experience_period_precision" DEFAULT 'month';
  ALTER TABLE "experience" ADD COLUMN "location" varchar;
  ALTER TABLE "experience" ADD COLUMN "mode" "enum_experience_mode";
  ALTER TABLE "experience" ADD COLUMN "confidentiality" varchar;
  ALTER TABLE "experience" ADD COLUMN "references_on_request" boolean DEFAULT false;
  ALTER TABLE "_experience_v" ADD COLUMN "version_slug" varchar;
  ALTER TABLE "_experience_v" ADD COLUMN "version_engagement_type" "enum__experience_v_version_engagement_type";
  ALTER TABLE "_experience_v" ADD COLUMN "version_org_url" varchar;
  ALTER TABLE "_experience_v" ADD COLUMN "version_org_logo_id" integer;
  ALTER TABLE "_experience_v" ADD COLUMN "version_period_precision" "enum__experience_v_version_period_precision" DEFAULT 'month';
  ALTER TABLE "_experience_v" ADD COLUMN "version_location" varchar;
  ALTER TABLE "_experience_v" ADD COLUMN "version_mode" "enum__experience_v_version_mode";
  ALTER TABLE "_experience_v" ADD COLUMN "version_confidentiality" varchar;
  ALTER TABLE "_experience_v" ADD COLUMN "version_references_on_request" boolean DEFAULT false;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "notes_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "decision_records_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "inquiries_id" integer;
  ALTER TABLE "site_settings" ADD COLUMN "owner_name" varchar;
  ALTER TABLE "_site_settings_v" ADD COLUMN "version_owner_name" varchar;
  ALTER TABLE "projects_discipline" ADD CONSTRAINT "projects_discipline_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_links" ADD CONSTRAINT "projects_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_blocks_narrative" ADD CONSTRAINT "projects_blocks_narrative_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_blocks_specimen_rows" ADD CONSTRAINT "projects_blocks_specimen_rows_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects_blocks_specimen"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_blocks_specimen" ADD CONSTRAINT "projects_blocks_specimen_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_blocks_diagram" ADD CONSTRAINT "projects_blocks_diagram_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_blocks_pipeline_stages" ADD CONSTRAINT "projects_blocks_pipeline_stages_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects_blocks_pipeline"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_blocks_pipeline" ADD CONSTRAINT "projects_blocks_pipeline_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_blocks_principles_items" ADD CONSTRAINT "projects_blocks_principles_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects_blocks_principles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_blocks_principles" ADD CONSTRAINT "projects_blocks_principles_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_blocks_figure" ADD CONSTRAINT "projects_blocks_figure_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "projects_blocks_figure" ADD CONSTRAINT "projects_blocks_figure_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_blocks_interface_study" ADD CONSTRAINT "projects_blocks_interface_study_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_blocks_metrics_items" ADD CONSTRAINT "projects_blocks_metrics_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects_blocks_metrics"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_blocks_metrics" ADD CONSTRAINT "projects_blocks_metrics_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_blocks_evidence_items" ADD CONSTRAINT "projects_blocks_evidence_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects_blocks_evidence"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_blocks_evidence" ADD CONSTRAINT "projects_blocks_evidence_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_blocks_timeline_entries" ADD CONSTRAINT "projects_blocks_timeline_entries_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects_blocks_timeline"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_blocks_timeline" ADD CONSTRAINT "projects_blocks_timeline_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_version_discipline" ADD CONSTRAINT "_projects_v_version_discipline_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_projects_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_version_links" ADD CONSTRAINT "_projects_v_version_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_blocks_narrative" ADD CONSTRAINT "_projects_v_blocks_narrative_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_blocks_specimen_rows" ADD CONSTRAINT "_projects_v_blocks_specimen_rows_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_v_blocks_specimen"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_blocks_specimen" ADD CONSTRAINT "_projects_v_blocks_specimen_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_blocks_diagram" ADD CONSTRAINT "_projects_v_blocks_diagram_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_blocks_pipeline_stages" ADD CONSTRAINT "_projects_v_blocks_pipeline_stages_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_v_blocks_pipeline"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_blocks_pipeline" ADD CONSTRAINT "_projects_v_blocks_pipeline_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_blocks_principles_items" ADD CONSTRAINT "_projects_v_blocks_principles_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_v_blocks_principles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_blocks_principles" ADD CONSTRAINT "_projects_v_blocks_principles_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_blocks_figure" ADD CONSTRAINT "_projects_v_blocks_figure_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_projects_v_blocks_figure" ADD CONSTRAINT "_projects_v_blocks_figure_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_blocks_interface_study" ADD CONSTRAINT "_projects_v_blocks_interface_study_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_blocks_metrics_items" ADD CONSTRAINT "_projects_v_blocks_metrics_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_v_blocks_metrics"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_blocks_metrics" ADD CONSTRAINT "_projects_v_blocks_metrics_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_blocks_evidence_items" ADD CONSTRAINT "_projects_v_blocks_evidence_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_v_blocks_evidence"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_blocks_evidence" ADD CONSTRAINT "_projects_v_blocks_evidence_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_blocks_timeline_entries" ADD CONSTRAINT "_projects_v_blocks_timeline_entries_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_v_blocks_timeline"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_blocks_timeline" ADD CONSTRAINT "_projects_v_blocks_timeline_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "credentials_syllabus" ADD CONSTRAINT "credentials_syllabus_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."credentials"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "credentials_rels" ADD CONSTRAINT "credentials_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."credentials"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "credentials_rels" ADD CONSTRAINT "credentials_rels_skills_fk" FOREIGN KEY ("skills_id") REFERENCES "public"."skills"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "credentials_rels" ADD CONSTRAINT "credentials_rels_projects_fk" FOREIGN KEY ("projects_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_credentials_v_version_syllabus" ADD CONSTRAINT "_credentials_v_version_syllabus_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_credentials_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_credentials_v_rels" ADD CONSTRAINT "_credentials_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_credentials_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_credentials_v_rels" ADD CONSTRAINT "_credentials_v_rels_skills_fk" FOREIGN KEY ("skills_id") REFERENCES "public"."skills"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_credentials_v_rels" ADD CONSTRAINT "_credentials_v_rels_projects_fk" FOREIGN KEY ("projects_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "education_modules" ADD CONSTRAINT "education_modules_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."education"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "education_roles" ADD CONSTRAINT "education_roles_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."education"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_education_v_version_modules" ADD CONSTRAINT "_education_v_version_modules_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_education_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_education_v_version_roles" ADD CONSTRAINT "_education_v_version_roles_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_education_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "experience_titles" ADD CONSTRAINT "experience_titles_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."experience"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "experience_methods" ADD CONSTRAINT "experience_methods_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."experience"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "experience_blocks_narrative" ADD CONSTRAINT "experience_blocks_narrative_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."experience"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "experience_blocks_specimen_rows" ADD CONSTRAINT "experience_blocks_specimen_rows_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."experience_blocks_specimen"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "experience_blocks_specimen" ADD CONSTRAINT "experience_blocks_specimen_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."experience"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "experience_blocks_diagram" ADD CONSTRAINT "experience_blocks_diagram_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."experience"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "experience_blocks_pipeline_stages" ADD CONSTRAINT "experience_blocks_pipeline_stages_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."experience_blocks_pipeline"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "experience_blocks_pipeline" ADD CONSTRAINT "experience_blocks_pipeline_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."experience"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "experience_blocks_principles_items" ADD CONSTRAINT "experience_blocks_principles_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."experience_blocks_principles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "experience_blocks_principles" ADD CONSTRAINT "experience_blocks_principles_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."experience"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "experience_blocks_figure" ADD CONSTRAINT "experience_blocks_figure_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "experience_blocks_figure" ADD CONSTRAINT "experience_blocks_figure_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."experience"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "experience_blocks_interface_study" ADD CONSTRAINT "experience_blocks_interface_study_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."experience"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "experience_blocks_metrics_items" ADD CONSTRAINT "experience_blocks_metrics_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."experience_blocks_metrics"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "experience_blocks_metrics" ADD CONSTRAINT "experience_blocks_metrics_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."experience"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "experience_blocks_evidence_items" ADD CONSTRAINT "experience_blocks_evidence_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."experience_blocks_evidence"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "experience_blocks_evidence" ADD CONSTRAINT "experience_blocks_evidence_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."experience"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "experience_blocks_timeline_entries" ADD CONSTRAINT "experience_blocks_timeline_entries_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."experience_blocks_timeline"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "experience_blocks_timeline" ADD CONSTRAINT "experience_blocks_timeline_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."experience"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "experience_rels" ADD CONSTRAINT "experience_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."experience"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "experience_rels" ADD CONSTRAINT "experience_rels_skills_fk" FOREIGN KEY ("skills_id") REFERENCES "public"."skills"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_experience_v_version_titles" ADD CONSTRAINT "_experience_v_version_titles_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_experience_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_experience_v_version_methods" ADD CONSTRAINT "_experience_v_version_methods_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_experience_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_experience_v_blocks_narrative" ADD CONSTRAINT "_experience_v_blocks_narrative_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_experience_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_experience_v_blocks_specimen_rows" ADD CONSTRAINT "_experience_v_blocks_specimen_rows_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_experience_v_blocks_specimen"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_experience_v_blocks_specimen" ADD CONSTRAINT "_experience_v_blocks_specimen_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_experience_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_experience_v_blocks_diagram" ADD CONSTRAINT "_experience_v_blocks_diagram_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_experience_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_experience_v_blocks_pipeline_stages" ADD CONSTRAINT "_experience_v_blocks_pipeline_stages_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_experience_v_blocks_pipeline"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_experience_v_blocks_pipeline" ADD CONSTRAINT "_experience_v_blocks_pipeline_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_experience_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_experience_v_blocks_principles_items" ADD CONSTRAINT "_experience_v_blocks_principles_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_experience_v_blocks_principles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_experience_v_blocks_principles" ADD CONSTRAINT "_experience_v_blocks_principles_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_experience_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_experience_v_blocks_figure" ADD CONSTRAINT "_experience_v_blocks_figure_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_experience_v_blocks_figure" ADD CONSTRAINT "_experience_v_blocks_figure_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_experience_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_experience_v_blocks_interface_study" ADD CONSTRAINT "_experience_v_blocks_interface_study_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_experience_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_experience_v_blocks_metrics_items" ADD CONSTRAINT "_experience_v_blocks_metrics_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_experience_v_blocks_metrics"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_experience_v_blocks_metrics" ADD CONSTRAINT "_experience_v_blocks_metrics_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_experience_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_experience_v_blocks_evidence_items" ADD CONSTRAINT "_experience_v_blocks_evidence_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_experience_v_blocks_evidence"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_experience_v_blocks_evidence" ADD CONSTRAINT "_experience_v_blocks_evidence_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_experience_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_experience_v_blocks_timeline_entries" ADD CONSTRAINT "_experience_v_blocks_timeline_entries_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_experience_v_blocks_timeline"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_experience_v_blocks_timeline" ADD CONSTRAINT "_experience_v_blocks_timeline_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_experience_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_experience_v_rels" ADD CONSTRAINT "_experience_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_experience_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_experience_v_rels" ADD CONSTRAINT "_experience_v_rels_skills_fk" FOREIGN KEY ("skills_id") REFERENCES "public"."skills"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "notes_blocks_narrative" ADD CONSTRAINT "notes_blocks_narrative_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."notes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "notes_blocks_specimen_rows" ADD CONSTRAINT "notes_blocks_specimen_rows_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."notes_blocks_specimen"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "notes_blocks_specimen" ADD CONSTRAINT "notes_blocks_specimen_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."notes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "notes_blocks_diagram" ADD CONSTRAINT "notes_blocks_diagram_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."notes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "notes_blocks_pipeline_stages" ADD CONSTRAINT "notes_blocks_pipeline_stages_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."notes_blocks_pipeline"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "notes_blocks_pipeline" ADD CONSTRAINT "notes_blocks_pipeline_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."notes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "notes_blocks_principles_items" ADD CONSTRAINT "notes_blocks_principles_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."notes_blocks_principles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "notes_blocks_principles" ADD CONSTRAINT "notes_blocks_principles_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."notes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "notes_blocks_figure" ADD CONSTRAINT "notes_blocks_figure_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "notes_blocks_figure" ADD CONSTRAINT "notes_blocks_figure_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."notes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "notes_blocks_interface_study" ADD CONSTRAINT "notes_blocks_interface_study_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."notes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "notes_blocks_metrics_items" ADD CONSTRAINT "notes_blocks_metrics_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."notes_blocks_metrics"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "notes_blocks_metrics" ADD CONSTRAINT "notes_blocks_metrics_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."notes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "notes_blocks_evidence_items" ADD CONSTRAINT "notes_blocks_evidence_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."notes_blocks_evidence"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "notes_blocks_evidence" ADD CONSTRAINT "notes_blocks_evidence_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."notes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "notes_blocks_timeline_entries" ADD CONSTRAINT "notes_blocks_timeline_entries_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."notes_blocks_timeline"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "notes_blocks_timeline" ADD CONSTRAINT "notes_blocks_timeline_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."notes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "notes_texts" ADD CONSTRAINT "notes_texts_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."notes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_notes_v_blocks_narrative" ADD CONSTRAINT "_notes_v_blocks_narrative_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_notes_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_notes_v_blocks_specimen_rows" ADD CONSTRAINT "_notes_v_blocks_specimen_rows_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_notes_v_blocks_specimen"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_notes_v_blocks_specimen" ADD CONSTRAINT "_notes_v_blocks_specimen_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_notes_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_notes_v_blocks_diagram" ADD CONSTRAINT "_notes_v_blocks_diagram_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_notes_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_notes_v_blocks_pipeline_stages" ADD CONSTRAINT "_notes_v_blocks_pipeline_stages_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_notes_v_blocks_pipeline"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_notes_v_blocks_pipeline" ADD CONSTRAINT "_notes_v_blocks_pipeline_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_notes_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_notes_v_blocks_principles_items" ADD CONSTRAINT "_notes_v_blocks_principles_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_notes_v_blocks_principles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_notes_v_blocks_principles" ADD CONSTRAINT "_notes_v_blocks_principles_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_notes_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_notes_v_blocks_figure" ADD CONSTRAINT "_notes_v_blocks_figure_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_notes_v_blocks_figure" ADD CONSTRAINT "_notes_v_blocks_figure_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_notes_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_notes_v_blocks_interface_study" ADD CONSTRAINT "_notes_v_blocks_interface_study_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_notes_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_notes_v_blocks_metrics_items" ADD CONSTRAINT "_notes_v_blocks_metrics_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_notes_v_blocks_metrics"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_notes_v_blocks_metrics" ADD CONSTRAINT "_notes_v_blocks_metrics_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_notes_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_notes_v_blocks_evidence_items" ADD CONSTRAINT "_notes_v_blocks_evidence_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_notes_v_blocks_evidence"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_notes_v_blocks_evidence" ADD CONSTRAINT "_notes_v_blocks_evidence_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_notes_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_notes_v_blocks_timeline_entries" ADD CONSTRAINT "_notes_v_blocks_timeline_entries_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_notes_v_blocks_timeline"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_notes_v_blocks_timeline" ADD CONSTRAINT "_notes_v_blocks_timeline_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_notes_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_notes_v" ADD CONSTRAINT "_notes_v_parent_id_notes_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."notes"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_notes_v_texts" ADD CONSTRAINT "_notes_v_texts_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_notes_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_decision_records_v" ADD CONSTRAINT "_decision_records_v_parent_id_decision_records_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."decision_records"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "wings_colophon_team" ADD CONSTRAINT "wings_colophon_team_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."wings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "wings_colophon_governance" ADD CONSTRAINT "wings_colophon_governance_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."wings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_wings_v_version_colophon_team" ADD CONSTRAINT "_wings_v_version_colophon_team_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_wings_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_wings_v_version_colophon_governance" ADD CONSTRAINT "_wings_v_version_colophon_governance_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_wings_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "contact_open_to" ADD CONSTRAINT "contact_open_to_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."contact"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_contact_v_version_open_to" ADD CONSTRAINT "_contact_v_version_open_to_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_contact_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "profiles_entries_placements" ADD CONSTRAINT "profiles_entries_placements_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."profiles_entries"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "profiles_entries" ADD CONSTRAINT "profiles_entries_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."profiles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_profiles_v_version_entries_placements" ADD CONSTRAINT "_profiles_v_version_entries_placements_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_profiles_v_version_entries"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_profiles_v_version_entries" ADD CONSTRAINT "_profiles_v_version_entries_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_profiles_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "about_blocks_narrative" ADD CONSTRAINT "about_blocks_narrative_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."about"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "about_blocks_specimen_rows" ADD CONSTRAINT "about_blocks_specimen_rows_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."about_blocks_specimen"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "about_blocks_specimen" ADD CONSTRAINT "about_blocks_specimen_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."about"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "about_blocks_diagram" ADD CONSTRAINT "about_blocks_diagram_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."about"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "about_blocks_pipeline_stages" ADD CONSTRAINT "about_blocks_pipeline_stages_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."about_blocks_pipeline"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "about_blocks_pipeline" ADD CONSTRAINT "about_blocks_pipeline_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."about"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "about_blocks_principles_items" ADD CONSTRAINT "about_blocks_principles_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."about_blocks_principles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "about_blocks_principles" ADD CONSTRAINT "about_blocks_principles_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."about"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "about_blocks_figure" ADD CONSTRAINT "about_blocks_figure_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "about_blocks_figure" ADD CONSTRAINT "about_blocks_figure_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."about"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "about_blocks_interface_study" ADD CONSTRAINT "about_blocks_interface_study_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."about"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "about_blocks_metrics_items" ADD CONSTRAINT "about_blocks_metrics_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."about_blocks_metrics"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "about_blocks_metrics" ADD CONSTRAINT "about_blocks_metrics_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."about"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "about_blocks_evidence_items" ADD CONSTRAINT "about_blocks_evidence_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."about_blocks_evidence"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "about_blocks_evidence" ADD CONSTRAINT "about_blocks_evidence_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."about"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "about_blocks_timeline_entries" ADD CONSTRAINT "about_blocks_timeline_entries_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."about_blocks_timeline"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "about_blocks_timeline" ADD CONSTRAINT "about_blocks_timeline_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."about"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "about_languages" ADD CONSTRAINT "about_languages_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."about"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "about_interests" ADD CONSTRAINT "about_interests_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."about"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "about" ADD CONSTRAINT "about_portrait_id_media_id_fk" FOREIGN KEY ("portrait_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_about_v_blocks_narrative" ADD CONSTRAINT "_about_v_blocks_narrative_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_about_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_about_v_blocks_specimen_rows" ADD CONSTRAINT "_about_v_blocks_specimen_rows_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_about_v_blocks_specimen"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_about_v_blocks_specimen" ADD CONSTRAINT "_about_v_blocks_specimen_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_about_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_about_v_blocks_diagram" ADD CONSTRAINT "_about_v_blocks_diagram_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_about_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_about_v_blocks_pipeline_stages" ADD CONSTRAINT "_about_v_blocks_pipeline_stages_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_about_v_blocks_pipeline"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_about_v_blocks_pipeline" ADD CONSTRAINT "_about_v_blocks_pipeline_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_about_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_about_v_blocks_principles_items" ADD CONSTRAINT "_about_v_blocks_principles_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_about_v_blocks_principles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_about_v_blocks_principles" ADD CONSTRAINT "_about_v_blocks_principles_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_about_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_about_v_blocks_figure" ADD CONSTRAINT "_about_v_blocks_figure_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_about_v_blocks_figure" ADD CONSTRAINT "_about_v_blocks_figure_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_about_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_about_v_blocks_interface_study" ADD CONSTRAINT "_about_v_blocks_interface_study_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_about_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_about_v_blocks_metrics_items" ADD CONSTRAINT "_about_v_blocks_metrics_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_about_v_blocks_metrics"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_about_v_blocks_metrics" ADD CONSTRAINT "_about_v_blocks_metrics_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_about_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_about_v_blocks_evidence_items" ADD CONSTRAINT "_about_v_blocks_evidence_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_about_v_blocks_evidence"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_about_v_blocks_evidence" ADD CONSTRAINT "_about_v_blocks_evidence_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_about_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_about_v_blocks_timeline_entries" ADD CONSTRAINT "_about_v_blocks_timeline_entries_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_about_v_blocks_timeline"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_about_v_blocks_timeline" ADD CONSTRAINT "_about_v_blocks_timeline_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_about_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_about_v_version_languages" ADD CONSTRAINT "_about_v_version_languages_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_about_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_about_v_version_interests" ADD CONSTRAINT "_about_v_version_interests_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_about_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_about_v" ADD CONSTRAINT "_about_v_version_portrait_id_media_id_fk" FOREIGN KEY ("version_portrait_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "projects_discipline_order_idx" ON "projects_discipline" USING btree ("order");
  CREATE INDEX "projects_discipline_parent_idx" ON "projects_discipline" USING btree ("parent_id");
  CREATE INDEX "projects_links_order_idx" ON "projects_links" USING btree ("_order");
  CREATE INDEX "projects_links_parent_id_idx" ON "projects_links" USING btree ("_parent_id");
  CREATE INDEX "projects_blocks_narrative_order_idx" ON "projects_blocks_narrative" USING btree ("_order");
  CREATE INDEX "projects_blocks_narrative_parent_id_idx" ON "projects_blocks_narrative" USING btree ("_parent_id");
  CREATE INDEX "projects_blocks_narrative_path_idx" ON "projects_blocks_narrative" USING btree ("_path");
  CREATE INDEX "projects_blocks_specimen_rows_order_idx" ON "projects_blocks_specimen_rows" USING btree ("_order");
  CREATE INDEX "projects_blocks_specimen_rows_parent_id_idx" ON "projects_blocks_specimen_rows" USING btree ("_parent_id");
  CREATE INDEX "projects_blocks_specimen_order_idx" ON "projects_blocks_specimen" USING btree ("_order");
  CREATE INDEX "projects_blocks_specimen_parent_id_idx" ON "projects_blocks_specimen" USING btree ("_parent_id");
  CREATE INDEX "projects_blocks_specimen_path_idx" ON "projects_blocks_specimen" USING btree ("_path");
  CREATE INDEX "projects_blocks_diagram_order_idx" ON "projects_blocks_diagram" USING btree ("_order");
  CREATE INDEX "projects_blocks_diagram_parent_id_idx" ON "projects_blocks_diagram" USING btree ("_parent_id");
  CREATE INDEX "projects_blocks_diagram_path_idx" ON "projects_blocks_diagram" USING btree ("_path");
  CREATE INDEX "projects_blocks_pipeline_stages_order_idx" ON "projects_blocks_pipeline_stages" USING btree ("_order");
  CREATE INDEX "projects_blocks_pipeline_stages_parent_id_idx" ON "projects_blocks_pipeline_stages" USING btree ("_parent_id");
  CREATE INDEX "projects_blocks_pipeline_order_idx" ON "projects_blocks_pipeline" USING btree ("_order");
  CREATE INDEX "projects_blocks_pipeline_parent_id_idx" ON "projects_blocks_pipeline" USING btree ("_parent_id");
  CREATE INDEX "projects_blocks_pipeline_path_idx" ON "projects_blocks_pipeline" USING btree ("_path");
  CREATE INDEX "projects_blocks_principles_items_order_idx" ON "projects_blocks_principles_items" USING btree ("_order");
  CREATE INDEX "projects_blocks_principles_items_parent_id_idx" ON "projects_blocks_principles_items" USING btree ("_parent_id");
  CREATE INDEX "projects_blocks_principles_order_idx" ON "projects_blocks_principles" USING btree ("_order");
  CREATE INDEX "projects_blocks_principles_parent_id_idx" ON "projects_blocks_principles" USING btree ("_parent_id");
  CREATE INDEX "projects_blocks_principles_path_idx" ON "projects_blocks_principles" USING btree ("_path");
  CREATE INDEX "projects_blocks_figure_order_idx" ON "projects_blocks_figure" USING btree ("_order");
  CREATE INDEX "projects_blocks_figure_parent_id_idx" ON "projects_blocks_figure" USING btree ("_parent_id");
  CREATE INDEX "projects_blocks_figure_path_idx" ON "projects_blocks_figure" USING btree ("_path");
  CREATE INDEX "projects_blocks_figure_image_idx" ON "projects_blocks_figure" USING btree ("image_id");
  CREATE INDEX "projects_blocks_interface_study_order_idx" ON "projects_blocks_interface_study" USING btree ("_order");
  CREATE INDEX "projects_blocks_interface_study_parent_id_idx" ON "projects_blocks_interface_study" USING btree ("_parent_id");
  CREATE INDEX "projects_blocks_interface_study_path_idx" ON "projects_blocks_interface_study" USING btree ("_path");
  CREATE INDEX "projects_blocks_metrics_items_order_idx" ON "projects_blocks_metrics_items" USING btree ("_order");
  CREATE INDEX "projects_blocks_metrics_items_parent_id_idx" ON "projects_blocks_metrics_items" USING btree ("_parent_id");
  CREATE INDEX "projects_blocks_metrics_order_idx" ON "projects_blocks_metrics" USING btree ("_order");
  CREATE INDEX "projects_blocks_metrics_parent_id_idx" ON "projects_blocks_metrics" USING btree ("_parent_id");
  CREATE INDEX "projects_blocks_metrics_path_idx" ON "projects_blocks_metrics" USING btree ("_path");
  CREATE INDEX "projects_blocks_evidence_items_order_idx" ON "projects_blocks_evidence_items" USING btree ("_order");
  CREATE INDEX "projects_blocks_evidence_items_parent_id_idx" ON "projects_blocks_evidence_items" USING btree ("_parent_id");
  CREATE INDEX "projects_blocks_evidence_order_idx" ON "projects_blocks_evidence" USING btree ("_order");
  CREATE INDEX "projects_blocks_evidence_parent_id_idx" ON "projects_blocks_evidence" USING btree ("_parent_id");
  CREATE INDEX "projects_blocks_evidence_path_idx" ON "projects_blocks_evidence" USING btree ("_path");
  CREATE INDEX "projects_blocks_timeline_entries_order_idx" ON "projects_blocks_timeline_entries" USING btree ("_order");
  CREATE INDEX "projects_blocks_timeline_entries_parent_id_idx" ON "projects_blocks_timeline_entries" USING btree ("_parent_id");
  CREATE INDEX "projects_blocks_timeline_order_idx" ON "projects_blocks_timeline" USING btree ("_order");
  CREATE INDEX "projects_blocks_timeline_parent_id_idx" ON "projects_blocks_timeline" USING btree ("_parent_id");
  CREATE INDEX "projects_blocks_timeline_path_idx" ON "projects_blocks_timeline" USING btree ("_path");
  CREATE INDEX "_projects_v_version_discipline_order_idx" ON "_projects_v_version_discipline" USING btree ("order");
  CREATE INDEX "_projects_v_version_discipline_parent_idx" ON "_projects_v_version_discipline" USING btree ("parent_id");
  CREATE INDEX "_projects_v_version_links_order_idx" ON "_projects_v_version_links" USING btree ("_order");
  CREATE INDEX "_projects_v_version_links_parent_id_idx" ON "_projects_v_version_links" USING btree ("_parent_id");
  CREATE INDEX "_projects_v_blocks_narrative_order_idx" ON "_projects_v_blocks_narrative" USING btree ("_order");
  CREATE INDEX "_projects_v_blocks_narrative_parent_id_idx" ON "_projects_v_blocks_narrative" USING btree ("_parent_id");
  CREATE INDEX "_projects_v_blocks_narrative_path_idx" ON "_projects_v_blocks_narrative" USING btree ("_path");
  CREATE INDEX "_projects_v_blocks_specimen_rows_order_idx" ON "_projects_v_blocks_specimen_rows" USING btree ("_order");
  CREATE INDEX "_projects_v_blocks_specimen_rows_parent_id_idx" ON "_projects_v_blocks_specimen_rows" USING btree ("_parent_id");
  CREATE INDEX "_projects_v_blocks_specimen_order_idx" ON "_projects_v_blocks_specimen" USING btree ("_order");
  CREATE INDEX "_projects_v_blocks_specimen_parent_id_idx" ON "_projects_v_blocks_specimen" USING btree ("_parent_id");
  CREATE INDEX "_projects_v_blocks_specimen_path_idx" ON "_projects_v_blocks_specimen" USING btree ("_path");
  CREATE INDEX "_projects_v_blocks_diagram_order_idx" ON "_projects_v_blocks_diagram" USING btree ("_order");
  CREATE INDEX "_projects_v_blocks_diagram_parent_id_idx" ON "_projects_v_blocks_diagram" USING btree ("_parent_id");
  CREATE INDEX "_projects_v_blocks_diagram_path_idx" ON "_projects_v_blocks_diagram" USING btree ("_path");
  CREATE INDEX "_projects_v_blocks_pipeline_stages_order_idx" ON "_projects_v_blocks_pipeline_stages" USING btree ("_order");
  CREATE INDEX "_projects_v_blocks_pipeline_stages_parent_id_idx" ON "_projects_v_blocks_pipeline_stages" USING btree ("_parent_id");
  CREATE INDEX "_projects_v_blocks_pipeline_order_idx" ON "_projects_v_blocks_pipeline" USING btree ("_order");
  CREATE INDEX "_projects_v_blocks_pipeline_parent_id_idx" ON "_projects_v_blocks_pipeline" USING btree ("_parent_id");
  CREATE INDEX "_projects_v_blocks_pipeline_path_idx" ON "_projects_v_blocks_pipeline" USING btree ("_path");
  CREATE INDEX "_projects_v_blocks_principles_items_order_idx" ON "_projects_v_blocks_principles_items" USING btree ("_order");
  CREATE INDEX "_projects_v_blocks_principles_items_parent_id_idx" ON "_projects_v_blocks_principles_items" USING btree ("_parent_id");
  CREATE INDEX "_projects_v_blocks_principles_order_idx" ON "_projects_v_blocks_principles" USING btree ("_order");
  CREATE INDEX "_projects_v_blocks_principles_parent_id_idx" ON "_projects_v_blocks_principles" USING btree ("_parent_id");
  CREATE INDEX "_projects_v_blocks_principles_path_idx" ON "_projects_v_blocks_principles" USING btree ("_path");
  CREATE INDEX "_projects_v_blocks_figure_order_idx" ON "_projects_v_blocks_figure" USING btree ("_order");
  CREATE INDEX "_projects_v_blocks_figure_parent_id_idx" ON "_projects_v_blocks_figure" USING btree ("_parent_id");
  CREATE INDEX "_projects_v_blocks_figure_path_idx" ON "_projects_v_blocks_figure" USING btree ("_path");
  CREATE INDEX "_projects_v_blocks_figure_image_idx" ON "_projects_v_blocks_figure" USING btree ("image_id");
  CREATE INDEX "_projects_v_blocks_interface_study_order_idx" ON "_projects_v_blocks_interface_study" USING btree ("_order");
  CREATE INDEX "_projects_v_blocks_interface_study_parent_id_idx" ON "_projects_v_blocks_interface_study" USING btree ("_parent_id");
  CREATE INDEX "_projects_v_blocks_interface_study_path_idx" ON "_projects_v_blocks_interface_study" USING btree ("_path");
  CREATE INDEX "_projects_v_blocks_metrics_items_order_idx" ON "_projects_v_blocks_metrics_items" USING btree ("_order");
  CREATE INDEX "_projects_v_blocks_metrics_items_parent_id_idx" ON "_projects_v_blocks_metrics_items" USING btree ("_parent_id");
  CREATE INDEX "_projects_v_blocks_metrics_order_idx" ON "_projects_v_blocks_metrics" USING btree ("_order");
  CREATE INDEX "_projects_v_blocks_metrics_parent_id_idx" ON "_projects_v_blocks_metrics" USING btree ("_parent_id");
  CREATE INDEX "_projects_v_blocks_metrics_path_idx" ON "_projects_v_blocks_metrics" USING btree ("_path");
  CREATE INDEX "_projects_v_blocks_evidence_items_order_idx" ON "_projects_v_blocks_evidence_items" USING btree ("_order");
  CREATE INDEX "_projects_v_blocks_evidence_items_parent_id_idx" ON "_projects_v_blocks_evidence_items" USING btree ("_parent_id");
  CREATE INDEX "_projects_v_blocks_evidence_order_idx" ON "_projects_v_blocks_evidence" USING btree ("_order");
  CREATE INDEX "_projects_v_blocks_evidence_parent_id_idx" ON "_projects_v_blocks_evidence" USING btree ("_parent_id");
  CREATE INDEX "_projects_v_blocks_evidence_path_idx" ON "_projects_v_blocks_evidence" USING btree ("_path");
  CREATE INDEX "_projects_v_blocks_timeline_entries_order_idx" ON "_projects_v_blocks_timeline_entries" USING btree ("_order");
  CREATE INDEX "_projects_v_blocks_timeline_entries_parent_id_idx" ON "_projects_v_blocks_timeline_entries" USING btree ("_parent_id");
  CREATE INDEX "_projects_v_blocks_timeline_order_idx" ON "_projects_v_blocks_timeline" USING btree ("_order");
  CREATE INDEX "_projects_v_blocks_timeline_parent_id_idx" ON "_projects_v_blocks_timeline" USING btree ("_parent_id");
  CREATE INDEX "_projects_v_blocks_timeline_path_idx" ON "_projects_v_blocks_timeline" USING btree ("_path");
  CREATE INDEX "credentials_syllabus_order_idx" ON "credentials_syllabus" USING btree ("_order");
  CREATE INDEX "credentials_syllabus_parent_id_idx" ON "credentials_syllabus" USING btree ("_parent_id");
  CREATE INDEX "credentials_rels_order_idx" ON "credentials_rels" USING btree ("order");
  CREATE INDEX "credentials_rels_parent_idx" ON "credentials_rels" USING btree ("parent_id");
  CREATE INDEX "credentials_rels_path_idx" ON "credentials_rels" USING btree ("path");
  CREATE INDEX "credentials_rels_skills_id_idx" ON "credentials_rels" USING btree ("skills_id");
  CREATE INDEX "credentials_rels_projects_id_idx" ON "credentials_rels" USING btree ("projects_id");
  CREATE INDEX "_credentials_v_version_syllabus_order_idx" ON "_credentials_v_version_syllabus" USING btree ("_order");
  CREATE INDEX "_credentials_v_version_syllabus_parent_id_idx" ON "_credentials_v_version_syllabus" USING btree ("_parent_id");
  CREATE INDEX "_credentials_v_rels_order_idx" ON "_credentials_v_rels" USING btree ("order");
  CREATE INDEX "_credentials_v_rels_parent_idx" ON "_credentials_v_rels" USING btree ("parent_id");
  CREATE INDEX "_credentials_v_rels_path_idx" ON "_credentials_v_rels" USING btree ("path");
  CREATE INDEX "_credentials_v_rels_skills_id_idx" ON "_credentials_v_rels" USING btree ("skills_id");
  CREATE INDEX "_credentials_v_rels_projects_id_idx" ON "_credentials_v_rels" USING btree ("projects_id");
  CREATE INDEX "education_modules_order_idx" ON "education_modules" USING btree ("_order");
  CREATE INDEX "education_modules_parent_id_idx" ON "education_modules" USING btree ("_parent_id");
  CREATE INDEX "education_roles_order_idx" ON "education_roles" USING btree ("_order");
  CREATE INDEX "education_roles_parent_id_idx" ON "education_roles" USING btree ("_parent_id");
  CREATE INDEX "_education_v_version_modules_order_idx" ON "_education_v_version_modules" USING btree ("_order");
  CREATE INDEX "_education_v_version_modules_parent_id_idx" ON "_education_v_version_modules" USING btree ("_parent_id");
  CREATE INDEX "_education_v_version_roles_order_idx" ON "_education_v_version_roles" USING btree ("_order");
  CREATE INDEX "_education_v_version_roles_parent_id_idx" ON "_education_v_version_roles" USING btree ("_parent_id");
  CREATE INDEX "experience_titles_order_idx" ON "experience_titles" USING btree ("_order");
  CREATE INDEX "experience_titles_parent_id_idx" ON "experience_titles" USING btree ("_parent_id");
  CREATE INDEX "experience_methods_order_idx" ON "experience_methods" USING btree ("_order");
  CREATE INDEX "experience_methods_parent_id_idx" ON "experience_methods" USING btree ("_parent_id");
  CREATE INDEX "experience_blocks_narrative_order_idx" ON "experience_blocks_narrative" USING btree ("_order");
  CREATE INDEX "experience_blocks_narrative_parent_id_idx" ON "experience_blocks_narrative" USING btree ("_parent_id");
  CREATE INDEX "experience_blocks_narrative_path_idx" ON "experience_blocks_narrative" USING btree ("_path");
  CREATE INDEX "experience_blocks_specimen_rows_order_idx" ON "experience_blocks_specimen_rows" USING btree ("_order");
  CREATE INDEX "experience_blocks_specimen_rows_parent_id_idx" ON "experience_blocks_specimen_rows" USING btree ("_parent_id");
  CREATE INDEX "experience_blocks_specimen_order_idx" ON "experience_blocks_specimen" USING btree ("_order");
  CREATE INDEX "experience_blocks_specimen_parent_id_idx" ON "experience_blocks_specimen" USING btree ("_parent_id");
  CREATE INDEX "experience_blocks_specimen_path_idx" ON "experience_blocks_specimen" USING btree ("_path");
  CREATE INDEX "experience_blocks_diagram_order_idx" ON "experience_blocks_diagram" USING btree ("_order");
  CREATE INDEX "experience_blocks_diagram_parent_id_idx" ON "experience_blocks_diagram" USING btree ("_parent_id");
  CREATE INDEX "experience_blocks_diagram_path_idx" ON "experience_blocks_diagram" USING btree ("_path");
  CREATE INDEX "experience_blocks_pipeline_stages_order_idx" ON "experience_blocks_pipeline_stages" USING btree ("_order");
  CREATE INDEX "experience_blocks_pipeline_stages_parent_id_idx" ON "experience_blocks_pipeline_stages" USING btree ("_parent_id");
  CREATE INDEX "experience_blocks_pipeline_order_idx" ON "experience_blocks_pipeline" USING btree ("_order");
  CREATE INDEX "experience_blocks_pipeline_parent_id_idx" ON "experience_blocks_pipeline" USING btree ("_parent_id");
  CREATE INDEX "experience_blocks_pipeline_path_idx" ON "experience_blocks_pipeline" USING btree ("_path");
  CREATE INDEX "experience_blocks_principles_items_order_idx" ON "experience_blocks_principles_items" USING btree ("_order");
  CREATE INDEX "experience_blocks_principles_items_parent_id_idx" ON "experience_blocks_principles_items" USING btree ("_parent_id");
  CREATE INDEX "experience_blocks_principles_order_idx" ON "experience_blocks_principles" USING btree ("_order");
  CREATE INDEX "experience_blocks_principles_parent_id_idx" ON "experience_blocks_principles" USING btree ("_parent_id");
  CREATE INDEX "experience_blocks_principles_path_idx" ON "experience_blocks_principles" USING btree ("_path");
  CREATE INDEX "experience_blocks_figure_order_idx" ON "experience_blocks_figure" USING btree ("_order");
  CREATE INDEX "experience_blocks_figure_parent_id_idx" ON "experience_blocks_figure" USING btree ("_parent_id");
  CREATE INDEX "experience_blocks_figure_path_idx" ON "experience_blocks_figure" USING btree ("_path");
  CREATE INDEX "experience_blocks_figure_image_idx" ON "experience_blocks_figure" USING btree ("image_id");
  CREATE INDEX "experience_blocks_interface_study_order_idx" ON "experience_blocks_interface_study" USING btree ("_order");
  CREATE INDEX "experience_blocks_interface_study_parent_id_idx" ON "experience_blocks_interface_study" USING btree ("_parent_id");
  CREATE INDEX "experience_blocks_interface_study_path_idx" ON "experience_blocks_interface_study" USING btree ("_path");
  CREATE INDEX "experience_blocks_metrics_items_order_idx" ON "experience_blocks_metrics_items" USING btree ("_order");
  CREATE INDEX "experience_blocks_metrics_items_parent_id_idx" ON "experience_blocks_metrics_items" USING btree ("_parent_id");
  CREATE INDEX "experience_blocks_metrics_order_idx" ON "experience_blocks_metrics" USING btree ("_order");
  CREATE INDEX "experience_blocks_metrics_parent_id_idx" ON "experience_blocks_metrics" USING btree ("_parent_id");
  CREATE INDEX "experience_blocks_metrics_path_idx" ON "experience_blocks_metrics" USING btree ("_path");
  CREATE INDEX "experience_blocks_evidence_items_order_idx" ON "experience_blocks_evidence_items" USING btree ("_order");
  CREATE INDEX "experience_blocks_evidence_items_parent_id_idx" ON "experience_blocks_evidence_items" USING btree ("_parent_id");
  CREATE INDEX "experience_blocks_evidence_order_idx" ON "experience_blocks_evidence" USING btree ("_order");
  CREATE INDEX "experience_blocks_evidence_parent_id_idx" ON "experience_blocks_evidence" USING btree ("_parent_id");
  CREATE INDEX "experience_blocks_evidence_path_idx" ON "experience_blocks_evidence" USING btree ("_path");
  CREATE INDEX "experience_blocks_timeline_entries_order_idx" ON "experience_blocks_timeline_entries" USING btree ("_order");
  CREATE INDEX "experience_blocks_timeline_entries_parent_id_idx" ON "experience_blocks_timeline_entries" USING btree ("_parent_id");
  CREATE INDEX "experience_blocks_timeline_order_idx" ON "experience_blocks_timeline" USING btree ("_order");
  CREATE INDEX "experience_blocks_timeline_parent_id_idx" ON "experience_blocks_timeline" USING btree ("_parent_id");
  CREATE INDEX "experience_blocks_timeline_path_idx" ON "experience_blocks_timeline" USING btree ("_path");
  CREATE INDEX "experience_rels_order_idx" ON "experience_rels" USING btree ("order");
  CREATE INDEX "experience_rels_parent_idx" ON "experience_rels" USING btree ("parent_id");
  CREATE INDEX "experience_rels_path_idx" ON "experience_rels" USING btree ("path");
  CREATE INDEX "experience_rels_skills_id_idx" ON "experience_rels" USING btree ("skills_id");
  CREATE INDEX "_experience_v_version_titles_order_idx" ON "_experience_v_version_titles" USING btree ("_order");
  CREATE INDEX "_experience_v_version_titles_parent_id_idx" ON "_experience_v_version_titles" USING btree ("_parent_id");
  CREATE INDEX "_experience_v_version_methods_order_idx" ON "_experience_v_version_methods" USING btree ("_order");
  CREATE INDEX "_experience_v_version_methods_parent_id_idx" ON "_experience_v_version_methods" USING btree ("_parent_id");
  CREATE INDEX "_experience_v_blocks_narrative_order_idx" ON "_experience_v_blocks_narrative" USING btree ("_order");
  CREATE INDEX "_experience_v_blocks_narrative_parent_id_idx" ON "_experience_v_blocks_narrative" USING btree ("_parent_id");
  CREATE INDEX "_experience_v_blocks_narrative_path_idx" ON "_experience_v_blocks_narrative" USING btree ("_path");
  CREATE INDEX "_experience_v_blocks_specimen_rows_order_idx" ON "_experience_v_blocks_specimen_rows" USING btree ("_order");
  CREATE INDEX "_experience_v_blocks_specimen_rows_parent_id_idx" ON "_experience_v_blocks_specimen_rows" USING btree ("_parent_id");
  CREATE INDEX "_experience_v_blocks_specimen_order_idx" ON "_experience_v_blocks_specimen" USING btree ("_order");
  CREATE INDEX "_experience_v_blocks_specimen_parent_id_idx" ON "_experience_v_blocks_specimen" USING btree ("_parent_id");
  CREATE INDEX "_experience_v_blocks_specimen_path_idx" ON "_experience_v_blocks_specimen" USING btree ("_path");
  CREATE INDEX "_experience_v_blocks_diagram_order_idx" ON "_experience_v_blocks_diagram" USING btree ("_order");
  CREATE INDEX "_experience_v_blocks_diagram_parent_id_idx" ON "_experience_v_blocks_diagram" USING btree ("_parent_id");
  CREATE INDEX "_experience_v_blocks_diagram_path_idx" ON "_experience_v_blocks_diagram" USING btree ("_path");
  CREATE INDEX "_experience_v_blocks_pipeline_stages_order_idx" ON "_experience_v_blocks_pipeline_stages" USING btree ("_order");
  CREATE INDEX "_experience_v_blocks_pipeline_stages_parent_id_idx" ON "_experience_v_blocks_pipeline_stages" USING btree ("_parent_id");
  CREATE INDEX "_experience_v_blocks_pipeline_order_idx" ON "_experience_v_blocks_pipeline" USING btree ("_order");
  CREATE INDEX "_experience_v_blocks_pipeline_parent_id_idx" ON "_experience_v_blocks_pipeline" USING btree ("_parent_id");
  CREATE INDEX "_experience_v_blocks_pipeline_path_idx" ON "_experience_v_blocks_pipeline" USING btree ("_path");
  CREATE INDEX "_experience_v_blocks_principles_items_order_idx" ON "_experience_v_blocks_principles_items" USING btree ("_order");
  CREATE INDEX "_experience_v_blocks_principles_items_parent_id_idx" ON "_experience_v_blocks_principles_items" USING btree ("_parent_id");
  CREATE INDEX "_experience_v_blocks_principles_order_idx" ON "_experience_v_blocks_principles" USING btree ("_order");
  CREATE INDEX "_experience_v_blocks_principles_parent_id_idx" ON "_experience_v_blocks_principles" USING btree ("_parent_id");
  CREATE INDEX "_experience_v_blocks_principles_path_idx" ON "_experience_v_blocks_principles" USING btree ("_path");
  CREATE INDEX "_experience_v_blocks_figure_order_idx" ON "_experience_v_blocks_figure" USING btree ("_order");
  CREATE INDEX "_experience_v_blocks_figure_parent_id_idx" ON "_experience_v_blocks_figure" USING btree ("_parent_id");
  CREATE INDEX "_experience_v_blocks_figure_path_idx" ON "_experience_v_blocks_figure" USING btree ("_path");
  CREATE INDEX "_experience_v_blocks_figure_image_idx" ON "_experience_v_blocks_figure" USING btree ("image_id");
  CREATE INDEX "_experience_v_blocks_interface_study_order_idx" ON "_experience_v_blocks_interface_study" USING btree ("_order");
  CREATE INDEX "_experience_v_blocks_interface_study_parent_id_idx" ON "_experience_v_blocks_interface_study" USING btree ("_parent_id");
  CREATE INDEX "_experience_v_blocks_interface_study_path_idx" ON "_experience_v_blocks_interface_study" USING btree ("_path");
  CREATE INDEX "_experience_v_blocks_metrics_items_order_idx" ON "_experience_v_blocks_metrics_items" USING btree ("_order");
  CREATE INDEX "_experience_v_blocks_metrics_items_parent_id_idx" ON "_experience_v_blocks_metrics_items" USING btree ("_parent_id");
  CREATE INDEX "_experience_v_blocks_metrics_order_idx" ON "_experience_v_blocks_metrics" USING btree ("_order");
  CREATE INDEX "_experience_v_blocks_metrics_parent_id_idx" ON "_experience_v_blocks_metrics" USING btree ("_parent_id");
  CREATE INDEX "_experience_v_blocks_metrics_path_idx" ON "_experience_v_blocks_metrics" USING btree ("_path");
  CREATE INDEX "_experience_v_blocks_evidence_items_order_idx" ON "_experience_v_blocks_evidence_items" USING btree ("_order");
  CREATE INDEX "_experience_v_blocks_evidence_items_parent_id_idx" ON "_experience_v_blocks_evidence_items" USING btree ("_parent_id");
  CREATE INDEX "_experience_v_blocks_evidence_order_idx" ON "_experience_v_blocks_evidence" USING btree ("_order");
  CREATE INDEX "_experience_v_blocks_evidence_parent_id_idx" ON "_experience_v_blocks_evidence" USING btree ("_parent_id");
  CREATE INDEX "_experience_v_blocks_evidence_path_idx" ON "_experience_v_blocks_evidence" USING btree ("_path");
  CREATE INDEX "_experience_v_blocks_timeline_entries_order_idx" ON "_experience_v_blocks_timeline_entries" USING btree ("_order");
  CREATE INDEX "_experience_v_blocks_timeline_entries_parent_id_idx" ON "_experience_v_blocks_timeline_entries" USING btree ("_parent_id");
  CREATE INDEX "_experience_v_blocks_timeline_order_idx" ON "_experience_v_blocks_timeline" USING btree ("_order");
  CREATE INDEX "_experience_v_blocks_timeline_parent_id_idx" ON "_experience_v_blocks_timeline" USING btree ("_parent_id");
  CREATE INDEX "_experience_v_blocks_timeline_path_idx" ON "_experience_v_blocks_timeline" USING btree ("_path");
  CREATE INDEX "_experience_v_rels_order_idx" ON "_experience_v_rels" USING btree ("order");
  CREATE INDEX "_experience_v_rels_parent_idx" ON "_experience_v_rels" USING btree ("parent_id");
  CREATE INDEX "_experience_v_rels_path_idx" ON "_experience_v_rels" USING btree ("path");
  CREATE INDEX "_experience_v_rels_skills_id_idx" ON "_experience_v_rels" USING btree ("skills_id");
  CREATE INDEX "notes_blocks_narrative_order_idx" ON "notes_blocks_narrative" USING btree ("_order");
  CREATE INDEX "notes_blocks_narrative_parent_id_idx" ON "notes_blocks_narrative" USING btree ("_parent_id");
  CREATE INDEX "notes_blocks_narrative_path_idx" ON "notes_blocks_narrative" USING btree ("_path");
  CREATE INDEX "notes_blocks_specimen_rows_order_idx" ON "notes_blocks_specimen_rows" USING btree ("_order");
  CREATE INDEX "notes_blocks_specimen_rows_parent_id_idx" ON "notes_blocks_specimen_rows" USING btree ("_parent_id");
  CREATE INDEX "notes_blocks_specimen_order_idx" ON "notes_blocks_specimen" USING btree ("_order");
  CREATE INDEX "notes_blocks_specimen_parent_id_idx" ON "notes_blocks_specimen" USING btree ("_parent_id");
  CREATE INDEX "notes_blocks_specimen_path_idx" ON "notes_blocks_specimen" USING btree ("_path");
  CREATE INDEX "notes_blocks_diagram_order_idx" ON "notes_blocks_diagram" USING btree ("_order");
  CREATE INDEX "notes_blocks_diagram_parent_id_idx" ON "notes_blocks_diagram" USING btree ("_parent_id");
  CREATE INDEX "notes_blocks_diagram_path_idx" ON "notes_blocks_diagram" USING btree ("_path");
  CREATE INDEX "notes_blocks_pipeline_stages_order_idx" ON "notes_blocks_pipeline_stages" USING btree ("_order");
  CREATE INDEX "notes_blocks_pipeline_stages_parent_id_idx" ON "notes_blocks_pipeline_stages" USING btree ("_parent_id");
  CREATE INDEX "notes_blocks_pipeline_order_idx" ON "notes_blocks_pipeline" USING btree ("_order");
  CREATE INDEX "notes_blocks_pipeline_parent_id_idx" ON "notes_blocks_pipeline" USING btree ("_parent_id");
  CREATE INDEX "notes_blocks_pipeline_path_idx" ON "notes_blocks_pipeline" USING btree ("_path");
  CREATE INDEX "notes_blocks_principles_items_order_idx" ON "notes_blocks_principles_items" USING btree ("_order");
  CREATE INDEX "notes_blocks_principles_items_parent_id_idx" ON "notes_blocks_principles_items" USING btree ("_parent_id");
  CREATE INDEX "notes_blocks_principles_order_idx" ON "notes_blocks_principles" USING btree ("_order");
  CREATE INDEX "notes_blocks_principles_parent_id_idx" ON "notes_blocks_principles" USING btree ("_parent_id");
  CREATE INDEX "notes_blocks_principles_path_idx" ON "notes_blocks_principles" USING btree ("_path");
  CREATE INDEX "notes_blocks_figure_order_idx" ON "notes_blocks_figure" USING btree ("_order");
  CREATE INDEX "notes_blocks_figure_parent_id_idx" ON "notes_blocks_figure" USING btree ("_parent_id");
  CREATE INDEX "notes_blocks_figure_path_idx" ON "notes_blocks_figure" USING btree ("_path");
  CREATE INDEX "notes_blocks_figure_image_idx" ON "notes_blocks_figure" USING btree ("image_id");
  CREATE INDEX "notes_blocks_interface_study_order_idx" ON "notes_blocks_interface_study" USING btree ("_order");
  CREATE INDEX "notes_blocks_interface_study_parent_id_idx" ON "notes_blocks_interface_study" USING btree ("_parent_id");
  CREATE INDEX "notes_blocks_interface_study_path_idx" ON "notes_blocks_interface_study" USING btree ("_path");
  CREATE INDEX "notes_blocks_metrics_items_order_idx" ON "notes_blocks_metrics_items" USING btree ("_order");
  CREATE INDEX "notes_blocks_metrics_items_parent_id_idx" ON "notes_blocks_metrics_items" USING btree ("_parent_id");
  CREATE INDEX "notes_blocks_metrics_order_idx" ON "notes_blocks_metrics" USING btree ("_order");
  CREATE INDEX "notes_blocks_metrics_parent_id_idx" ON "notes_blocks_metrics" USING btree ("_parent_id");
  CREATE INDEX "notes_blocks_metrics_path_idx" ON "notes_blocks_metrics" USING btree ("_path");
  CREATE INDEX "notes_blocks_evidence_items_order_idx" ON "notes_blocks_evidence_items" USING btree ("_order");
  CREATE INDEX "notes_blocks_evidence_items_parent_id_idx" ON "notes_blocks_evidence_items" USING btree ("_parent_id");
  CREATE INDEX "notes_blocks_evidence_order_idx" ON "notes_blocks_evidence" USING btree ("_order");
  CREATE INDEX "notes_blocks_evidence_parent_id_idx" ON "notes_blocks_evidence" USING btree ("_parent_id");
  CREATE INDEX "notes_blocks_evidence_path_idx" ON "notes_blocks_evidence" USING btree ("_path");
  CREATE INDEX "notes_blocks_timeline_entries_order_idx" ON "notes_blocks_timeline_entries" USING btree ("_order");
  CREATE INDEX "notes_blocks_timeline_entries_parent_id_idx" ON "notes_blocks_timeline_entries" USING btree ("_parent_id");
  CREATE INDEX "notes_blocks_timeline_order_idx" ON "notes_blocks_timeline" USING btree ("_order");
  CREATE INDEX "notes_blocks_timeline_parent_id_idx" ON "notes_blocks_timeline" USING btree ("_parent_id");
  CREATE INDEX "notes_blocks_timeline_path_idx" ON "notes_blocks_timeline" USING btree ("_path");
  CREATE UNIQUE INDEX "notes_slug_idx" ON "notes" USING btree ("slug");
  CREATE INDEX "notes_visibility_idx" ON "notes" USING btree ("visibility");
  CREATE INDEX "notes_updated_at_idx" ON "notes" USING btree ("updated_at");
  CREATE INDEX "notes_created_at_idx" ON "notes" USING btree ("created_at");
  CREATE INDEX "notes__status_idx" ON "notes" USING btree ("_status");
  CREATE INDEX "notes_texts_order_parent" ON "notes_texts" USING btree ("order","parent_id");
  CREATE INDEX "_notes_v_blocks_narrative_order_idx" ON "_notes_v_blocks_narrative" USING btree ("_order");
  CREATE INDEX "_notes_v_blocks_narrative_parent_id_idx" ON "_notes_v_blocks_narrative" USING btree ("_parent_id");
  CREATE INDEX "_notes_v_blocks_narrative_path_idx" ON "_notes_v_blocks_narrative" USING btree ("_path");
  CREATE INDEX "_notes_v_blocks_specimen_rows_order_idx" ON "_notes_v_blocks_specimen_rows" USING btree ("_order");
  CREATE INDEX "_notes_v_blocks_specimen_rows_parent_id_idx" ON "_notes_v_blocks_specimen_rows" USING btree ("_parent_id");
  CREATE INDEX "_notes_v_blocks_specimen_order_idx" ON "_notes_v_blocks_specimen" USING btree ("_order");
  CREATE INDEX "_notes_v_blocks_specimen_parent_id_idx" ON "_notes_v_blocks_specimen" USING btree ("_parent_id");
  CREATE INDEX "_notes_v_blocks_specimen_path_idx" ON "_notes_v_blocks_specimen" USING btree ("_path");
  CREATE INDEX "_notes_v_blocks_diagram_order_idx" ON "_notes_v_blocks_diagram" USING btree ("_order");
  CREATE INDEX "_notes_v_blocks_diagram_parent_id_idx" ON "_notes_v_blocks_diagram" USING btree ("_parent_id");
  CREATE INDEX "_notes_v_blocks_diagram_path_idx" ON "_notes_v_blocks_diagram" USING btree ("_path");
  CREATE INDEX "_notes_v_blocks_pipeline_stages_order_idx" ON "_notes_v_blocks_pipeline_stages" USING btree ("_order");
  CREATE INDEX "_notes_v_blocks_pipeline_stages_parent_id_idx" ON "_notes_v_blocks_pipeline_stages" USING btree ("_parent_id");
  CREATE INDEX "_notes_v_blocks_pipeline_order_idx" ON "_notes_v_blocks_pipeline" USING btree ("_order");
  CREATE INDEX "_notes_v_blocks_pipeline_parent_id_idx" ON "_notes_v_blocks_pipeline" USING btree ("_parent_id");
  CREATE INDEX "_notes_v_blocks_pipeline_path_idx" ON "_notes_v_blocks_pipeline" USING btree ("_path");
  CREATE INDEX "_notes_v_blocks_principles_items_order_idx" ON "_notes_v_blocks_principles_items" USING btree ("_order");
  CREATE INDEX "_notes_v_blocks_principles_items_parent_id_idx" ON "_notes_v_blocks_principles_items" USING btree ("_parent_id");
  CREATE INDEX "_notes_v_blocks_principles_order_idx" ON "_notes_v_blocks_principles" USING btree ("_order");
  CREATE INDEX "_notes_v_blocks_principles_parent_id_idx" ON "_notes_v_blocks_principles" USING btree ("_parent_id");
  CREATE INDEX "_notes_v_blocks_principles_path_idx" ON "_notes_v_blocks_principles" USING btree ("_path");
  CREATE INDEX "_notes_v_blocks_figure_order_idx" ON "_notes_v_blocks_figure" USING btree ("_order");
  CREATE INDEX "_notes_v_blocks_figure_parent_id_idx" ON "_notes_v_blocks_figure" USING btree ("_parent_id");
  CREATE INDEX "_notes_v_blocks_figure_path_idx" ON "_notes_v_blocks_figure" USING btree ("_path");
  CREATE INDEX "_notes_v_blocks_figure_image_idx" ON "_notes_v_blocks_figure" USING btree ("image_id");
  CREATE INDEX "_notes_v_blocks_interface_study_order_idx" ON "_notes_v_blocks_interface_study" USING btree ("_order");
  CREATE INDEX "_notes_v_blocks_interface_study_parent_id_idx" ON "_notes_v_blocks_interface_study" USING btree ("_parent_id");
  CREATE INDEX "_notes_v_blocks_interface_study_path_idx" ON "_notes_v_blocks_interface_study" USING btree ("_path");
  CREATE INDEX "_notes_v_blocks_metrics_items_order_idx" ON "_notes_v_blocks_metrics_items" USING btree ("_order");
  CREATE INDEX "_notes_v_blocks_metrics_items_parent_id_idx" ON "_notes_v_blocks_metrics_items" USING btree ("_parent_id");
  CREATE INDEX "_notes_v_blocks_metrics_order_idx" ON "_notes_v_blocks_metrics" USING btree ("_order");
  CREATE INDEX "_notes_v_blocks_metrics_parent_id_idx" ON "_notes_v_blocks_metrics" USING btree ("_parent_id");
  CREATE INDEX "_notes_v_blocks_metrics_path_idx" ON "_notes_v_blocks_metrics" USING btree ("_path");
  CREATE INDEX "_notes_v_blocks_evidence_items_order_idx" ON "_notes_v_blocks_evidence_items" USING btree ("_order");
  CREATE INDEX "_notes_v_blocks_evidence_items_parent_id_idx" ON "_notes_v_blocks_evidence_items" USING btree ("_parent_id");
  CREATE INDEX "_notes_v_blocks_evidence_order_idx" ON "_notes_v_blocks_evidence" USING btree ("_order");
  CREATE INDEX "_notes_v_blocks_evidence_parent_id_idx" ON "_notes_v_blocks_evidence" USING btree ("_parent_id");
  CREATE INDEX "_notes_v_blocks_evidence_path_idx" ON "_notes_v_blocks_evidence" USING btree ("_path");
  CREATE INDEX "_notes_v_blocks_timeline_entries_order_idx" ON "_notes_v_blocks_timeline_entries" USING btree ("_order");
  CREATE INDEX "_notes_v_blocks_timeline_entries_parent_id_idx" ON "_notes_v_blocks_timeline_entries" USING btree ("_parent_id");
  CREATE INDEX "_notes_v_blocks_timeline_order_idx" ON "_notes_v_blocks_timeline" USING btree ("_order");
  CREATE INDEX "_notes_v_blocks_timeline_parent_id_idx" ON "_notes_v_blocks_timeline" USING btree ("_parent_id");
  CREATE INDEX "_notes_v_blocks_timeline_path_idx" ON "_notes_v_blocks_timeline" USING btree ("_path");
  CREATE INDEX "_notes_v_parent_idx" ON "_notes_v" USING btree ("parent_id");
  CREATE INDEX "_notes_v_version_version_slug_idx" ON "_notes_v" USING btree ("version_slug");
  CREATE INDEX "_notes_v_version_version_visibility_idx" ON "_notes_v" USING btree ("version_visibility");
  CREATE INDEX "_notes_v_version_version_updated_at_idx" ON "_notes_v" USING btree ("version_updated_at");
  CREATE INDEX "_notes_v_version_version_created_at_idx" ON "_notes_v" USING btree ("version_created_at");
  CREATE INDEX "_notes_v_version_version__status_idx" ON "_notes_v" USING btree ("version__status");
  CREATE INDEX "_notes_v_created_at_idx" ON "_notes_v" USING btree ("created_at");
  CREATE INDEX "_notes_v_updated_at_idx" ON "_notes_v" USING btree ("updated_at");
  CREATE INDEX "_notes_v_latest_idx" ON "_notes_v" USING btree ("latest");
  CREATE INDEX "_notes_v_texts_order_parent" ON "_notes_v_texts" USING btree ("order","parent_id");
  CREATE INDEX "decision_records_number_idx" ON "decision_records" USING btree ("number");
  CREATE UNIQUE INDEX "decision_records_slug_idx" ON "decision_records" USING btree ("slug");
  CREATE INDEX "decision_records_visibility_idx" ON "decision_records" USING btree ("visibility");
  CREATE INDEX "decision_records_updated_at_idx" ON "decision_records" USING btree ("updated_at");
  CREATE INDEX "decision_records_created_at_idx" ON "decision_records" USING btree ("created_at");
  CREATE INDEX "decision_records__status_idx" ON "decision_records" USING btree ("_status");
  CREATE INDEX "_decision_records_v_parent_idx" ON "_decision_records_v" USING btree ("parent_id");
  CREATE INDEX "_decision_records_v_version_version_number_idx" ON "_decision_records_v" USING btree ("version_number");
  CREATE INDEX "_decision_records_v_version_version_slug_idx" ON "_decision_records_v" USING btree ("version_slug");
  CREATE INDEX "_decision_records_v_version_version_visibility_idx" ON "_decision_records_v" USING btree ("version_visibility");
  CREATE INDEX "_decision_records_v_version_version_updated_at_idx" ON "_decision_records_v" USING btree ("version_updated_at");
  CREATE INDEX "_decision_records_v_version_version_created_at_idx" ON "_decision_records_v" USING btree ("version_created_at");
  CREATE INDEX "_decision_records_v_version_version__status_idx" ON "_decision_records_v" USING btree ("version__status");
  CREATE INDEX "_decision_records_v_created_at_idx" ON "_decision_records_v" USING btree ("created_at");
  CREATE INDEX "_decision_records_v_updated_at_idx" ON "_decision_records_v" USING btree ("updated_at");
  CREATE INDEX "_decision_records_v_latest_idx" ON "_decision_records_v" USING btree ("latest");
  CREATE INDEX "inquiries_updated_at_idx" ON "inquiries" USING btree ("updated_at");
  CREATE INDEX "inquiries_created_at_idx" ON "inquiries" USING btree ("created_at");
  CREATE INDEX "wings_colophon_team_order_idx" ON "wings_colophon_team" USING btree ("_order");
  CREATE INDEX "wings_colophon_team_parent_id_idx" ON "wings_colophon_team" USING btree ("_parent_id");
  CREATE INDEX "wings_colophon_governance_order_idx" ON "wings_colophon_governance" USING btree ("_order");
  CREATE INDEX "wings_colophon_governance_parent_id_idx" ON "wings_colophon_governance" USING btree ("_parent_id");
  CREATE INDEX "wings__status_idx" ON "wings" USING btree ("_status");
  CREATE INDEX "_wings_v_version_colophon_team_order_idx" ON "_wings_v_version_colophon_team" USING btree ("_order");
  CREATE INDEX "_wings_v_version_colophon_team_parent_id_idx" ON "_wings_v_version_colophon_team" USING btree ("_parent_id");
  CREATE INDEX "_wings_v_version_colophon_governance_order_idx" ON "_wings_v_version_colophon_governance" USING btree ("_order");
  CREATE INDEX "_wings_v_version_colophon_governance_parent_id_idx" ON "_wings_v_version_colophon_governance" USING btree ("_parent_id");
  CREATE INDEX "_wings_v_version_version__status_idx" ON "_wings_v" USING btree ("version__status");
  CREATE INDEX "_wings_v_created_at_idx" ON "_wings_v" USING btree ("created_at");
  CREATE INDEX "_wings_v_updated_at_idx" ON "_wings_v" USING btree ("updated_at");
  CREATE INDEX "_wings_v_latest_idx" ON "_wings_v" USING btree ("latest");
  CREATE INDEX "contact_open_to_order_idx" ON "contact_open_to" USING btree ("_order");
  CREATE INDEX "contact_open_to_parent_id_idx" ON "contact_open_to" USING btree ("_parent_id");
  CREATE INDEX "contact__status_idx" ON "contact" USING btree ("_status");
  CREATE INDEX "_contact_v_version_open_to_order_idx" ON "_contact_v_version_open_to" USING btree ("_order");
  CREATE INDEX "_contact_v_version_open_to_parent_id_idx" ON "_contact_v_version_open_to" USING btree ("_parent_id");
  CREATE INDEX "_contact_v_version_version__status_idx" ON "_contact_v" USING btree ("version__status");
  CREATE INDEX "_contact_v_created_at_idx" ON "_contact_v" USING btree ("created_at");
  CREATE INDEX "_contact_v_updated_at_idx" ON "_contact_v" USING btree ("updated_at");
  CREATE INDEX "_contact_v_latest_idx" ON "_contact_v" USING btree ("latest");
  CREATE INDEX "profiles_entries_placements_order_idx" ON "profiles_entries_placements" USING btree ("order");
  CREATE INDEX "profiles_entries_placements_parent_idx" ON "profiles_entries_placements" USING btree ("parent_id");
  CREATE INDEX "profiles_entries_order_idx" ON "profiles_entries" USING btree ("_order");
  CREATE INDEX "profiles_entries_parent_id_idx" ON "profiles_entries" USING btree ("_parent_id");
  CREATE INDEX "profiles__status_idx" ON "profiles" USING btree ("_status");
  CREATE INDEX "_profiles_v_version_entries_placements_order_idx" ON "_profiles_v_version_entries_placements" USING btree ("order");
  CREATE INDEX "_profiles_v_version_entries_placements_parent_idx" ON "_profiles_v_version_entries_placements" USING btree ("parent_id");
  CREATE INDEX "_profiles_v_version_entries_order_idx" ON "_profiles_v_version_entries" USING btree ("_order");
  CREATE INDEX "_profiles_v_version_entries_parent_id_idx" ON "_profiles_v_version_entries" USING btree ("_parent_id");
  CREATE INDEX "_profiles_v_version_version__status_idx" ON "_profiles_v" USING btree ("version__status");
  CREATE INDEX "_profiles_v_created_at_idx" ON "_profiles_v" USING btree ("created_at");
  CREATE INDEX "_profiles_v_updated_at_idx" ON "_profiles_v" USING btree ("updated_at");
  CREATE INDEX "_profiles_v_latest_idx" ON "_profiles_v" USING btree ("latest");
  CREATE INDEX "about_blocks_narrative_order_idx" ON "about_blocks_narrative" USING btree ("_order");
  CREATE INDEX "about_blocks_narrative_parent_id_idx" ON "about_blocks_narrative" USING btree ("_parent_id");
  CREATE INDEX "about_blocks_narrative_path_idx" ON "about_blocks_narrative" USING btree ("_path");
  CREATE INDEX "about_blocks_specimen_rows_order_idx" ON "about_blocks_specimen_rows" USING btree ("_order");
  CREATE INDEX "about_blocks_specimen_rows_parent_id_idx" ON "about_blocks_specimen_rows" USING btree ("_parent_id");
  CREATE INDEX "about_blocks_specimen_order_idx" ON "about_blocks_specimen" USING btree ("_order");
  CREATE INDEX "about_blocks_specimen_parent_id_idx" ON "about_blocks_specimen" USING btree ("_parent_id");
  CREATE INDEX "about_blocks_specimen_path_idx" ON "about_blocks_specimen" USING btree ("_path");
  CREATE INDEX "about_blocks_diagram_order_idx" ON "about_blocks_diagram" USING btree ("_order");
  CREATE INDEX "about_blocks_diagram_parent_id_idx" ON "about_blocks_diagram" USING btree ("_parent_id");
  CREATE INDEX "about_blocks_diagram_path_idx" ON "about_blocks_diagram" USING btree ("_path");
  CREATE INDEX "about_blocks_pipeline_stages_order_idx" ON "about_blocks_pipeline_stages" USING btree ("_order");
  CREATE INDEX "about_blocks_pipeline_stages_parent_id_idx" ON "about_blocks_pipeline_stages" USING btree ("_parent_id");
  CREATE INDEX "about_blocks_pipeline_order_idx" ON "about_blocks_pipeline" USING btree ("_order");
  CREATE INDEX "about_blocks_pipeline_parent_id_idx" ON "about_blocks_pipeline" USING btree ("_parent_id");
  CREATE INDEX "about_blocks_pipeline_path_idx" ON "about_blocks_pipeline" USING btree ("_path");
  CREATE INDEX "about_blocks_principles_items_order_idx" ON "about_blocks_principles_items" USING btree ("_order");
  CREATE INDEX "about_blocks_principles_items_parent_id_idx" ON "about_blocks_principles_items" USING btree ("_parent_id");
  CREATE INDEX "about_blocks_principles_order_idx" ON "about_blocks_principles" USING btree ("_order");
  CREATE INDEX "about_blocks_principles_parent_id_idx" ON "about_blocks_principles" USING btree ("_parent_id");
  CREATE INDEX "about_blocks_principles_path_idx" ON "about_blocks_principles" USING btree ("_path");
  CREATE INDEX "about_blocks_figure_order_idx" ON "about_blocks_figure" USING btree ("_order");
  CREATE INDEX "about_blocks_figure_parent_id_idx" ON "about_blocks_figure" USING btree ("_parent_id");
  CREATE INDEX "about_blocks_figure_path_idx" ON "about_blocks_figure" USING btree ("_path");
  CREATE INDEX "about_blocks_figure_image_idx" ON "about_blocks_figure" USING btree ("image_id");
  CREATE INDEX "about_blocks_interface_study_order_idx" ON "about_blocks_interface_study" USING btree ("_order");
  CREATE INDEX "about_blocks_interface_study_parent_id_idx" ON "about_blocks_interface_study" USING btree ("_parent_id");
  CREATE INDEX "about_blocks_interface_study_path_idx" ON "about_blocks_interface_study" USING btree ("_path");
  CREATE INDEX "about_blocks_metrics_items_order_idx" ON "about_blocks_metrics_items" USING btree ("_order");
  CREATE INDEX "about_blocks_metrics_items_parent_id_idx" ON "about_blocks_metrics_items" USING btree ("_parent_id");
  CREATE INDEX "about_blocks_metrics_order_idx" ON "about_blocks_metrics" USING btree ("_order");
  CREATE INDEX "about_blocks_metrics_parent_id_idx" ON "about_blocks_metrics" USING btree ("_parent_id");
  CREATE INDEX "about_blocks_metrics_path_idx" ON "about_blocks_metrics" USING btree ("_path");
  CREATE INDEX "about_blocks_evidence_items_order_idx" ON "about_blocks_evidence_items" USING btree ("_order");
  CREATE INDEX "about_blocks_evidence_items_parent_id_idx" ON "about_blocks_evidence_items" USING btree ("_parent_id");
  CREATE INDEX "about_blocks_evidence_order_idx" ON "about_blocks_evidence" USING btree ("_order");
  CREATE INDEX "about_blocks_evidence_parent_id_idx" ON "about_blocks_evidence" USING btree ("_parent_id");
  CREATE INDEX "about_blocks_evidence_path_idx" ON "about_blocks_evidence" USING btree ("_path");
  CREATE INDEX "about_blocks_timeline_entries_order_idx" ON "about_blocks_timeline_entries" USING btree ("_order");
  CREATE INDEX "about_blocks_timeline_entries_parent_id_idx" ON "about_blocks_timeline_entries" USING btree ("_parent_id");
  CREATE INDEX "about_blocks_timeline_order_idx" ON "about_blocks_timeline" USING btree ("_order");
  CREATE INDEX "about_blocks_timeline_parent_id_idx" ON "about_blocks_timeline" USING btree ("_parent_id");
  CREATE INDEX "about_blocks_timeline_path_idx" ON "about_blocks_timeline" USING btree ("_path");
  CREATE INDEX "about_languages_order_idx" ON "about_languages" USING btree ("_order");
  CREATE INDEX "about_languages_parent_id_idx" ON "about_languages" USING btree ("_parent_id");
  CREATE INDEX "about_interests_order_idx" ON "about_interests" USING btree ("_order");
  CREATE INDEX "about_interests_parent_id_idx" ON "about_interests" USING btree ("_parent_id");
  CREATE INDEX "about_portrait_idx" ON "about" USING btree ("portrait_id");
  CREATE INDEX "about__status_idx" ON "about" USING btree ("_status");
  CREATE INDEX "_about_v_blocks_narrative_order_idx" ON "_about_v_blocks_narrative" USING btree ("_order");
  CREATE INDEX "_about_v_blocks_narrative_parent_id_idx" ON "_about_v_blocks_narrative" USING btree ("_parent_id");
  CREATE INDEX "_about_v_blocks_narrative_path_idx" ON "_about_v_blocks_narrative" USING btree ("_path");
  CREATE INDEX "_about_v_blocks_specimen_rows_order_idx" ON "_about_v_blocks_specimen_rows" USING btree ("_order");
  CREATE INDEX "_about_v_blocks_specimen_rows_parent_id_idx" ON "_about_v_blocks_specimen_rows" USING btree ("_parent_id");
  CREATE INDEX "_about_v_blocks_specimen_order_idx" ON "_about_v_blocks_specimen" USING btree ("_order");
  CREATE INDEX "_about_v_blocks_specimen_parent_id_idx" ON "_about_v_blocks_specimen" USING btree ("_parent_id");
  CREATE INDEX "_about_v_blocks_specimen_path_idx" ON "_about_v_blocks_specimen" USING btree ("_path");
  CREATE INDEX "_about_v_blocks_diagram_order_idx" ON "_about_v_blocks_diagram" USING btree ("_order");
  CREATE INDEX "_about_v_blocks_diagram_parent_id_idx" ON "_about_v_blocks_diagram" USING btree ("_parent_id");
  CREATE INDEX "_about_v_blocks_diagram_path_idx" ON "_about_v_blocks_diagram" USING btree ("_path");
  CREATE INDEX "_about_v_blocks_pipeline_stages_order_idx" ON "_about_v_blocks_pipeline_stages" USING btree ("_order");
  CREATE INDEX "_about_v_blocks_pipeline_stages_parent_id_idx" ON "_about_v_blocks_pipeline_stages" USING btree ("_parent_id");
  CREATE INDEX "_about_v_blocks_pipeline_order_idx" ON "_about_v_blocks_pipeline" USING btree ("_order");
  CREATE INDEX "_about_v_blocks_pipeline_parent_id_idx" ON "_about_v_blocks_pipeline" USING btree ("_parent_id");
  CREATE INDEX "_about_v_blocks_pipeline_path_idx" ON "_about_v_blocks_pipeline" USING btree ("_path");
  CREATE INDEX "_about_v_blocks_principles_items_order_idx" ON "_about_v_blocks_principles_items" USING btree ("_order");
  CREATE INDEX "_about_v_blocks_principles_items_parent_id_idx" ON "_about_v_blocks_principles_items" USING btree ("_parent_id");
  CREATE INDEX "_about_v_blocks_principles_order_idx" ON "_about_v_blocks_principles" USING btree ("_order");
  CREATE INDEX "_about_v_blocks_principles_parent_id_idx" ON "_about_v_blocks_principles" USING btree ("_parent_id");
  CREATE INDEX "_about_v_blocks_principles_path_idx" ON "_about_v_blocks_principles" USING btree ("_path");
  CREATE INDEX "_about_v_blocks_figure_order_idx" ON "_about_v_blocks_figure" USING btree ("_order");
  CREATE INDEX "_about_v_blocks_figure_parent_id_idx" ON "_about_v_blocks_figure" USING btree ("_parent_id");
  CREATE INDEX "_about_v_blocks_figure_path_idx" ON "_about_v_blocks_figure" USING btree ("_path");
  CREATE INDEX "_about_v_blocks_figure_image_idx" ON "_about_v_blocks_figure" USING btree ("image_id");
  CREATE INDEX "_about_v_blocks_interface_study_order_idx" ON "_about_v_blocks_interface_study" USING btree ("_order");
  CREATE INDEX "_about_v_blocks_interface_study_parent_id_idx" ON "_about_v_blocks_interface_study" USING btree ("_parent_id");
  CREATE INDEX "_about_v_blocks_interface_study_path_idx" ON "_about_v_blocks_interface_study" USING btree ("_path");
  CREATE INDEX "_about_v_blocks_metrics_items_order_idx" ON "_about_v_blocks_metrics_items" USING btree ("_order");
  CREATE INDEX "_about_v_blocks_metrics_items_parent_id_idx" ON "_about_v_blocks_metrics_items" USING btree ("_parent_id");
  CREATE INDEX "_about_v_blocks_metrics_order_idx" ON "_about_v_blocks_metrics" USING btree ("_order");
  CREATE INDEX "_about_v_blocks_metrics_parent_id_idx" ON "_about_v_blocks_metrics" USING btree ("_parent_id");
  CREATE INDEX "_about_v_blocks_metrics_path_idx" ON "_about_v_blocks_metrics" USING btree ("_path");
  CREATE INDEX "_about_v_blocks_evidence_items_order_idx" ON "_about_v_blocks_evidence_items" USING btree ("_order");
  CREATE INDEX "_about_v_blocks_evidence_items_parent_id_idx" ON "_about_v_blocks_evidence_items" USING btree ("_parent_id");
  CREATE INDEX "_about_v_blocks_evidence_order_idx" ON "_about_v_blocks_evidence" USING btree ("_order");
  CREATE INDEX "_about_v_blocks_evidence_parent_id_idx" ON "_about_v_blocks_evidence" USING btree ("_parent_id");
  CREATE INDEX "_about_v_blocks_evidence_path_idx" ON "_about_v_blocks_evidence" USING btree ("_path");
  CREATE INDEX "_about_v_blocks_timeline_entries_order_idx" ON "_about_v_blocks_timeline_entries" USING btree ("_order");
  CREATE INDEX "_about_v_blocks_timeline_entries_parent_id_idx" ON "_about_v_blocks_timeline_entries" USING btree ("_parent_id");
  CREATE INDEX "_about_v_blocks_timeline_order_idx" ON "_about_v_blocks_timeline" USING btree ("_order");
  CREATE INDEX "_about_v_blocks_timeline_parent_id_idx" ON "_about_v_blocks_timeline" USING btree ("_parent_id");
  CREATE INDEX "_about_v_blocks_timeline_path_idx" ON "_about_v_blocks_timeline" USING btree ("_path");
  CREATE INDEX "_about_v_version_languages_order_idx" ON "_about_v_version_languages" USING btree ("_order");
  CREATE INDEX "_about_v_version_languages_parent_id_idx" ON "_about_v_version_languages" USING btree ("_parent_id");
  CREATE INDEX "_about_v_version_interests_order_idx" ON "_about_v_version_interests" USING btree ("_order");
  CREATE INDEX "_about_v_version_interests_parent_id_idx" ON "_about_v_version_interests" USING btree ("_parent_id");
  CREATE INDEX "_about_v_version_version_portrait_idx" ON "_about_v" USING btree ("version_portrait_id");
  CREATE INDEX "_about_v_version_version__status_idx" ON "_about_v" USING btree ("version__status");
  CREATE INDEX "_about_v_created_at_idx" ON "_about_v" USING btree ("created_at");
  CREATE INDEX "_about_v_updated_at_idx" ON "_about_v" USING btree ("updated_at");
  CREATE INDEX "_about_v_latest_idx" ON "_about_v" USING btree ("latest");
  ALTER TABLE "experience" ADD CONSTRAINT "experience_org_logo_id_media_id_fk" FOREIGN KEY ("org_logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_experience_v" ADD CONSTRAINT "_experience_v_version_org_logo_id_media_id_fk" FOREIGN KEY ("version_org_logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_notes_fk" FOREIGN KEY ("notes_id") REFERENCES "public"."notes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_decision_records_fk" FOREIGN KEY ("decision_records_id") REFERENCES "public"."decision_records"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_inquiries_fk" FOREIGN KEY ("inquiries_id") REFERENCES "public"."inquiries"("id") ON DELETE cascade ON UPDATE no action;
  CREATE UNIQUE INDEX "organizations_slug_idx" ON "organizations" USING btree ("slug");
  CREATE INDEX "_organizations_v_version_version_slug_idx" ON "_organizations_v" USING btree ("version_slug");
  CREATE INDEX "projects_gallery_idx" ON "projects" USING btree ("gallery");
  CREATE INDEX "_projects_v_version_version_gallery_idx" ON "_projects_v" USING btree ("version_gallery");
  CREATE UNIQUE INDEX "credentials_slug_idx" ON "credentials" USING btree ("slug");
  CREATE INDEX "_credentials_v_version_version_slug_idx" ON "_credentials_v" USING btree ("version_slug");
  CREATE UNIQUE INDEX "education_slug_idx" ON "education" USING btree ("slug");
  CREATE INDEX "_education_v_version_version_slug_idx" ON "_education_v" USING btree ("version_slug");
  CREATE UNIQUE INDEX "experience_slug_idx" ON "experience" USING btree ("slug");
  CREATE INDEX "experience_org_logo_idx" ON "experience" USING btree ("org_logo_id");
  CREATE INDEX "_experience_v_version_version_slug_idx" ON "_experience_v" USING btree ("version_slug");
  CREATE INDEX "_experience_v_version_version_org_logo_idx" ON "_experience_v" USING btree ("version_org_logo_id");
  CREATE INDEX "payload_locked_documents_rels_notes_id_idx" ON "payload_locked_documents_rels" USING btree ("notes_id");
  CREATE INDEX "payload_locked_documents_rels_decision_records_id_idx" ON "payload_locked_documents_rels" USING btree ("decision_records_id");
  CREATE INDEX "payload_locked_documents_rels_inquiries_id_idx" ON "payload_locked_documents_rels" USING btree ("inquiries_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "projects_discipline" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "projects_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "projects_blocks_narrative" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "projects_blocks_specimen_rows" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "projects_blocks_specimen" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "projects_blocks_diagram" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "projects_blocks_pipeline_stages" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "projects_blocks_pipeline" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "projects_blocks_principles_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "projects_blocks_principles" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "projects_blocks_figure" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "projects_blocks_interface_study" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "projects_blocks_metrics_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "projects_blocks_metrics" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "projects_blocks_evidence_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "projects_blocks_evidence" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "projects_blocks_timeline_entries" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "projects_blocks_timeline" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_projects_v_version_discipline" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_projects_v_version_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_projects_v_blocks_narrative" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_projects_v_blocks_specimen_rows" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_projects_v_blocks_specimen" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_projects_v_blocks_diagram" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_projects_v_blocks_pipeline_stages" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_projects_v_blocks_pipeline" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_projects_v_blocks_principles_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_projects_v_blocks_principles" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_projects_v_blocks_figure" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_projects_v_blocks_interface_study" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_projects_v_blocks_metrics_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_projects_v_blocks_metrics" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_projects_v_blocks_evidence_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_projects_v_blocks_evidence" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_projects_v_blocks_timeline_entries" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_projects_v_blocks_timeline" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "credentials_syllabus" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "credentials_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_credentials_v_version_syllabus" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_credentials_v_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "education_modules" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "education_roles" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_education_v_version_modules" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_education_v_version_roles" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "experience_titles" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "experience_methods" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "experience_blocks_narrative" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "experience_blocks_specimen_rows" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "experience_blocks_specimen" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "experience_blocks_diagram" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "experience_blocks_pipeline_stages" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "experience_blocks_pipeline" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "experience_blocks_principles_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "experience_blocks_principles" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "experience_blocks_figure" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "experience_blocks_interface_study" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "experience_blocks_metrics_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "experience_blocks_metrics" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "experience_blocks_evidence_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "experience_blocks_evidence" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "experience_blocks_timeline_entries" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "experience_blocks_timeline" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "experience_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_experience_v_version_titles" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_experience_v_version_methods" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_experience_v_blocks_narrative" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_experience_v_blocks_specimen_rows" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_experience_v_blocks_specimen" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_experience_v_blocks_diagram" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_experience_v_blocks_pipeline_stages" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_experience_v_blocks_pipeline" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_experience_v_blocks_principles_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_experience_v_blocks_principles" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_experience_v_blocks_figure" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_experience_v_blocks_interface_study" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_experience_v_blocks_metrics_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_experience_v_blocks_metrics" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_experience_v_blocks_evidence_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_experience_v_blocks_evidence" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_experience_v_blocks_timeline_entries" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_experience_v_blocks_timeline" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_experience_v_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "notes_blocks_narrative" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "notes_blocks_specimen_rows" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "notes_blocks_specimen" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "notes_blocks_diagram" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "notes_blocks_pipeline_stages" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "notes_blocks_pipeline" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "notes_blocks_principles_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "notes_blocks_principles" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "notes_blocks_figure" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "notes_blocks_interface_study" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "notes_blocks_metrics_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "notes_blocks_metrics" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "notes_blocks_evidence_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "notes_blocks_evidence" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "notes_blocks_timeline_entries" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "notes_blocks_timeline" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "notes" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "notes_texts" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_notes_v_blocks_narrative" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_notes_v_blocks_specimen_rows" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_notes_v_blocks_specimen" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_notes_v_blocks_diagram" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_notes_v_blocks_pipeline_stages" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_notes_v_blocks_pipeline" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_notes_v_blocks_principles_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_notes_v_blocks_principles" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_notes_v_blocks_figure" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_notes_v_blocks_interface_study" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_notes_v_blocks_metrics_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_notes_v_blocks_metrics" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_notes_v_blocks_evidence_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_notes_v_blocks_evidence" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_notes_v_blocks_timeline_entries" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_notes_v_blocks_timeline" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_notes_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_notes_v_texts" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "decision_records" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_decision_records_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "inquiries" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "wings_colophon_team" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "wings_colophon_governance" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "wings" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_wings_v_version_colophon_team" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_wings_v_version_colophon_governance" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_wings_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "contact_open_to" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "contact" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_contact_v_version_open_to" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_contact_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "profiles_entries_placements" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "profiles_entries" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "profiles" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_profiles_v_version_entries_placements" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_profiles_v_version_entries" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_profiles_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "about_blocks_narrative" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "about_blocks_specimen_rows" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "about_blocks_specimen" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "about_blocks_diagram" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "about_blocks_pipeline_stages" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "about_blocks_pipeline" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "about_blocks_principles_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "about_blocks_principles" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "about_blocks_figure" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "about_blocks_interface_study" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "about_blocks_metrics_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "about_blocks_metrics" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "about_blocks_evidence_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "about_blocks_evidence" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "about_blocks_timeline_entries" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "about_blocks_timeline" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "about_languages" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "about_interests" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "about" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_about_v_blocks_narrative" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_about_v_blocks_specimen_rows" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_about_v_blocks_specimen" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_about_v_blocks_diagram" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_about_v_blocks_pipeline_stages" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_about_v_blocks_pipeline" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_about_v_blocks_principles_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_about_v_blocks_principles" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_about_v_blocks_figure" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_about_v_blocks_interface_study" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_about_v_blocks_metrics_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_about_v_blocks_metrics" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_about_v_blocks_evidence_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_about_v_blocks_evidence" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_about_v_blocks_timeline_entries" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_about_v_blocks_timeline" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_about_v_version_languages" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_about_v_version_interests" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_about_v" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "projects_discipline" CASCADE;
  DROP TABLE "projects_links" CASCADE;
  DROP TABLE "projects_blocks_narrative" CASCADE;
  DROP TABLE "projects_blocks_specimen_rows" CASCADE;
  DROP TABLE "projects_blocks_specimen" CASCADE;
  DROP TABLE "projects_blocks_diagram" CASCADE;
  DROP TABLE "projects_blocks_pipeline_stages" CASCADE;
  DROP TABLE "projects_blocks_pipeline" CASCADE;
  DROP TABLE "projects_blocks_principles_items" CASCADE;
  DROP TABLE "projects_blocks_principles" CASCADE;
  DROP TABLE "projects_blocks_figure" CASCADE;
  DROP TABLE "projects_blocks_interface_study" CASCADE;
  DROP TABLE "projects_blocks_metrics_items" CASCADE;
  DROP TABLE "projects_blocks_metrics" CASCADE;
  DROP TABLE "projects_blocks_evidence_items" CASCADE;
  DROP TABLE "projects_blocks_evidence" CASCADE;
  DROP TABLE "projects_blocks_timeline_entries" CASCADE;
  DROP TABLE "projects_blocks_timeline" CASCADE;
  DROP TABLE "_projects_v_version_discipline" CASCADE;
  DROP TABLE "_projects_v_version_links" CASCADE;
  DROP TABLE "_projects_v_blocks_narrative" CASCADE;
  DROP TABLE "_projects_v_blocks_specimen_rows" CASCADE;
  DROP TABLE "_projects_v_blocks_specimen" CASCADE;
  DROP TABLE "_projects_v_blocks_diagram" CASCADE;
  DROP TABLE "_projects_v_blocks_pipeline_stages" CASCADE;
  DROP TABLE "_projects_v_blocks_pipeline" CASCADE;
  DROP TABLE "_projects_v_blocks_principles_items" CASCADE;
  DROP TABLE "_projects_v_blocks_principles" CASCADE;
  DROP TABLE "_projects_v_blocks_figure" CASCADE;
  DROP TABLE "_projects_v_blocks_interface_study" CASCADE;
  DROP TABLE "_projects_v_blocks_metrics_items" CASCADE;
  DROP TABLE "_projects_v_blocks_metrics" CASCADE;
  DROP TABLE "_projects_v_blocks_evidence_items" CASCADE;
  DROP TABLE "_projects_v_blocks_evidence" CASCADE;
  DROP TABLE "_projects_v_blocks_timeline_entries" CASCADE;
  DROP TABLE "_projects_v_blocks_timeline" CASCADE;
  DROP TABLE "credentials_syllabus" CASCADE;
  DROP TABLE "credentials_rels" CASCADE;
  DROP TABLE "_credentials_v_version_syllabus" CASCADE;
  DROP TABLE "_credentials_v_rels" CASCADE;
  DROP TABLE "education_modules" CASCADE;
  DROP TABLE "education_roles" CASCADE;
  DROP TABLE "_education_v_version_modules" CASCADE;
  DROP TABLE "_education_v_version_roles" CASCADE;
  DROP TABLE "experience_titles" CASCADE;
  DROP TABLE "experience_methods" CASCADE;
  DROP TABLE "experience_blocks_narrative" CASCADE;
  DROP TABLE "experience_blocks_specimen_rows" CASCADE;
  DROP TABLE "experience_blocks_specimen" CASCADE;
  DROP TABLE "experience_blocks_diagram" CASCADE;
  DROP TABLE "experience_blocks_pipeline_stages" CASCADE;
  DROP TABLE "experience_blocks_pipeline" CASCADE;
  DROP TABLE "experience_blocks_principles_items" CASCADE;
  DROP TABLE "experience_blocks_principles" CASCADE;
  DROP TABLE "experience_blocks_figure" CASCADE;
  DROP TABLE "experience_blocks_interface_study" CASCADE;
  DROP TABLE "experience_blocks_metrics_items" CASCADE;
  DROP TABLE "experience_blocks_metrics" CASCADE;
  DROP TABLE "experience_blocks_evidence_items" CASCADE;
  DROP TABLE "experience_blocks_evidence" CASCADE;
  DROP TABLE "experience_blocks_timeline_entries" CASCADE;
  DROP TABLE "experience_blocks_timeline" CASCADE;
  DROP TABLE "experience_rels" CASCADE;
  DROP TABLE "_experience_v_version_titles" CASCADE;
  DROP TABLE "_experience_v_version_methods" CASCADE;
  DROP TABLE "_experience_v_blocks_narrative" CASCADE;
  DROP TABLE "_experience_v_blocks_specimen_rows" CASCADE;
  DROP TABLE "_experience_v_blocks_specimen" CASCADE;
  DROP TABLE "_experience_v_blocks_diagram" CASCADE;
  DROP TABLE "_experience_v_blocks_pipeline_stages" CASCADE;
  DROP TABLE "_experience_v_blocks_pipeline" CASCADE;
  DROP TABLE "_experience_v_blocks_principles_items" CASCADE;
  DROP TABLE "_experience_v_blocks_principles" CASCADE;
  DROP TABLE "_experience_v_blocks_figure" CASCADE;
  DROP TABLE "_experience_v_blocks_interface_study" CASCADE;
  DROP TABLE "_experience_v_blocks_metrics_items" CASCADE;
  DROP TABLE "_experience_v_blocks_metrics" CASCADE;
  DROP TABLE "_experience_v_blocks_evidence_items" CASCADE;
  DROP TABLE "_experience_v_blocks_evidence" CASCADE;
  DROP TABLE "_experience_v_blocks_timeline_entries" CASCADE;
  DROP TABLE "_experience_v_blocks_timeline" CASCADE;
  DROP TABLE "_experience_v_rels" CASCADE;
  DROP TABLE "notes_blocks_narrative" CASCADE;
  DROP TABLE "notes_blocks_specimen_rows" CASCADE;
  DROP TABLE "notes_blocks_specimen" CASCADE;
  DROP TABLE "notes_blocks_diagram" CASCADE;
  DROP TABLE "notes_blocks_pipeline_stages" CASCADE;
  DROP TABLE "notes_blocks_pipeline" CASCADE;
  DROP TABLE "notes_blocks_principles_items" CASCADE;
  DROP TABLE "notes_blocks_principles" CASCADE;
  DROP TABLE "notes_blocks_figure" CASCADE;
  DROP TABLE "notes_blocks_interface_study" CASCADE;
  DROP TABLE "notes_blocks_metrics_items" CASCADE;
  DROP TABLE "notes_blocks_metrics" CASCADE;
  DROP TABLE "notes_blocks_evidence_items" CASCADE;
  DROP TABLE "notes_blocks_evidence" CASCADE;
  DROP TABLE "notes_blocks_timeline_entries" CASCADE;
  DROP TABLE "notes_blocks_timeline" CASCADE;
  DROP TABLE "notes" CASCADE;
  DROP TABLE "notes_texts" CASCADE;
  DROP TABLE "_notes_v_blocks_narrative" CASCADE;
  DROP TABLE "_notes_v_blocks_specimen_rows" CASCADE;
  DROP TABLE "_notes_v_blocks_specimen" CASCADE;
  DROP TABLE "_notes_v_blocks_diagram" CASCADE;
  DROP TABLE "_notes_v_blocks_pipeline_stages" CASCADE;
  DROP TABLE "_notes_v_blocks_pipeline" CASCADE;
  DROP TABLE "_notes_v_blocks_principles_items" CASCADE;
  DROP TABLE "_notes_v_blocks_principles" CASCADE;
  DROP TABLE "_notes_v_blocks_figure" CASCADE;
  DROP TABLE "_notes_v_blocks_interface_study" CASCADE;
  DROP TABLE "_notes_v_blocks_metrics_items" CASCADE;
  DROP TABLE "_notes_v_blocks_metrics" CASCADE;
  DROP TABLE "_notes_v_blocks_evidence_items" CASCADE;
  DROP TABLE "_notes_v_blocks_evidence" CASCADE;
  DROP TABLE "_notes_v_blocks_timeline_entries" CASCADE;
  DROP TABLE "_notes_v_blocks_timeline" CASCADE;
  DROP TABLE "_notes_v" CASCADE;
  DROP TABLE "_notes_v_texts" CASCADE;
  DROP TABLE "decision_records" CASCADE;
  DROP TABLE "_decision_records_v" CASCADE;
  DROP TABLE "inquiries" CASCADE;
  DROP TABLE "wings_colophon_team" CASCADE;
  DROP TABLE "wings_colophon_governance" CASCADE;
  DROP TABLE "wings" CASCADE;
  DROP TABLE "_wings_v_version_colophon_team" CASCADE;
  DROP TABLE "_wings_v_version_colophon_governance" CASCADE;
  DROP TABLE "_wings_v" CASCADE;
  DROP TABLE "contact_open_to" CASCADE;
  DROP TABLE "contact" CASCADE;
  DROP TABLE "_contact_v_version_open_to" CASCADE;
  DROP TABLE "_contact_v" CASCADE;
  DROP TABLE "profiles_entries_placements" CASCADE;
  DROP TABLE "profiles_entries" CASCADE;
  DROP TABLE "profiles" CASCADE;
  DROP TABLE "_profiles_v_version_entries_placements" CASCADE;
  DROP TABLE "_profiles_v_version_entries" CASCADE;
  DROP TABLE "_profiles_v" CASCADE;
  DROP TABLE "about_blocks_narrative" CASCADE;
  DROP TABLE "about_blocks_specimen_rows" CASCADE;
  DROP TABLE "about_blocks_specimen" CASCADE;
  DROP TABLE "about_blocks_diagram" CASCADE;
  DROP TABLE "about_blocks_pipeline_stages" CASCADE;
  DROP TABLE "about_blocks_pipeline" CASCADE;
  DROP TABLE "about_blocks_principles_items" CASCADE;
  DROP TABLE "about_blocks_principles" CASCADE;
  DROP TABLE "about_blocks_figure" CASCADE;
  DROP TABLE "about_blocks_interface_study" CASCADE;
  DROP TABLE "about_blocks_metrics_items" CASCADE;
  DROP TABLE "about_blocks_metrics" CASCADE;
  DROP TABLE "about_blocks_evidence_items" CASCADE;
  DROP TABLE "about_blocks_evidence" CASCADE;
  DROP TABLE "about_blocks_timeline_entries" CASCADE;
  DROP TABLE "about_blocks_timeline" CASCADE;
  DROP TABLE "about_languages" CASCADE;
  DROP TABLE "about_interests" CASCADE;
  DROP TABLE "about" CASCADE;
  DROP TABLE "_about_v_blocks_narrative" CASCADE;
  DROP TABLE "_about_v_blocks_specimen_rows" CASCADE;
  DROP TABLE "_about_v_blocks_specimen" CASCADE;
  DROP TABLE "_about_v_blocks_diagram" CASCADE;
  DROP TABLE "_about_v_blocks_pipeline_stages" CASCADE;
  DROP TABLE "_about_v_blocks_pipeline" CASCADE;
  DROP TABLE "_about_v_blocks_principles_items" CASCADE;
  DROP TABLE "_about_v_blocks_principles" CASCADE;
  DROP TABLE "_about_v_blocks_figure" CASCADE;
  DROP TABLE "_about_v_blocks_interface_study" CASCADE;
  DROP TABLE "_about_v_blocks_metrics_items" CASCADE;
  DROP TABLE "_about_v_blocks_metrics" CASCADE;
  DROP TABLE "_about_v_blocks_evidence_items" CASCADE;
  DROP TABLE "_about_v_blocks_evidence" CASCADE;
  DROP TABLE "_about_v_blocks_timeline_entries" CASCADE;
  DROP TABLE "_about_v_blocks_timeline" CASCADE;
  DROP TABLE "_about_v_version_languages" CASCADE;
  DROP TABLE "_about_v_version_interests" CASCADE;
  DROP TABLE "_about_v" CASCADE;
  ALTER TABLE "experience" DROP CONSTRAINT "experience_org_logo_id_media_id_fk";
  
  ALTER TABLE "_experience_v" DROP CONSTRAINT "_experience_v_version_org_logo_id_media_id_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_notes_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_decision_records_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_inquiries_fk";
  
  DROP INDEX "organizations_slug_idx";
  DROP INDEX "_organizations_v_version_version_slug_idx";
  DROP INDEX "projects_gallery_idx";
  DROP INDEX "_projects_v_version_version_gallery_idx";
  DROP INDEX "credentials_slug_idx";
  DROP INDEX "_credentials_v_version_version_slug_idx";
  DROP INDEX "education_slug_idx";
  DROP INDEX "_education_v_version_version_slug_idx";
  DROP INDEX "experience_slug_idx";
  DROP INDEX "experience_org_logo_idx";
  DROP INDEX "_experience_v_version_version_slug_idx";
  DROP INDEX "_experience_v_version_version_org_logo_idx";
  DROP INDEX "payload_locked_documents_rels_notes_id_idx";
  DROP INDEX "payload_locked_documents_rels_decision_records_id_idx";
  DROP INDEX "payload_locked_documents_rels_inquiries_id_idx";
  ALTER TABLE "organizations" DROP COLUMN "slug";
  ALTER TABLE "_organizations_v" DROP COLUMN "version_slug";
  ALTER TABLE "projects" DROP COLUMN "gallery";
  ALTER TABLE "projects" DROP COLUMN "lab_status";
  ALTER TABLE "projects" DROP COLUMN "role";
  ALTER TABLE "projects" DROP COLUMN "start_date";
  ALTER TABLE "projects" DROP COLUMN "end_date";
  ALTER TABLE "projects" DROP COLUMN "period_precision";
  ALTER TABLE "_projects_v" DROP COLUMN "version_gallery";
  ALTER TABLE "_projects_v" DROP COLUMN "version_lab_status";
  ALTER TABLE "_projects_v" DROP COLUMN "version_role";
  ALTER TABLE "_projects_v" DROP COLUMN "version_start_date";
  ALTER TABLE "_projects_v" DROP COLUMN "version_end_date";
  ALTER TABLE "_projects_v" DROP COLUMN "version_period_precision";
  ALTER TABLE "credentials" DROP COLUMN "slug";
  ALTER TABLE "credentials" DROP COLUMN "completed_on";
  ALTER TABLE "credentials" DROP COLUMN "exhibit";
  ALTER TABLE "_credentials_v" DROP COLUMN "version_slug";
  ALTER TABLE "_credentials_v" DROP COLUMN "version_completed_on";
  ALTER TABLE "_credentials_v" DROP COLUMN "version_exhibit";
  ALTER TABLE "education" DROP COLUMN "slug";
  ALTER TABLE "education" DROP COLUMN "level";
  ALTER TABLE "education" DROP COLUMN "programme";
  ALTER TABLE "education" DROP COLUMN "faculty";
  ALTER TABLE "education" DROP COLUMN "period_precision";
  ALTER TABLE "_education_v" DROP COLUMN "version_slug";
  ALTER TABLE "_education_v" DROP COLUMN "version_level";
  ALTER TABLE "_education_v" DROP COLUMN "version_programme";
  ALTER TABLE "_education_v" DROP COLUMN "version_faculty";
  ALTER TABLE "_education_v" DROP COLUMN "version_period_precision";
  ALTER TABLE "experience" DROP COLUMN "slug";
  ALTER TABLE "experience" DROP COLUMN "engagement_type";
  ALTER TABLE "experience" DROP COLUMN "org_url";
  ALTER TABLE "experience" DROP COLUMN "org_logo_id";
  ALTER TABLE "experience" DROP COLUMN "period_precision";
  ALTER TABLE "experience" DROP COLUMN "location";
  ALTER TABLE "experience" DROP COLUMN "mode";
  ALTER TABLE "experience" DROP COLUMN "confidentiality";
  ALTER TABLE "experience" DROP COLUMN "references_on_request";
  ALTER TABLE "_experience_v" DROP COLUMN "version_slug";
  ALTER TABLE "_experience_v" DROP COLUMN "version_engagement_type";
  ALTER TABLE "_experience_v" DROP COLUMN "version_org_url";
  ALTER TABLE "_experience_v" DROP COLUMN "version_org_logo_id";
  ALTER TABLE "_experience_v" DROP COLUMN "version_period_precision";
  ALTER TABLE "_experience_v" DROP COLUMN "version_location";
  ALTER TABLE "_experience_v" DROP COLUMN "version_mode";
  ALTER TABLE "_experience_v" DROP COLUMN "version_confidentiality";
  ALTER TABLE "_experience_v" DROP COLUMN "version_references_on_request";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "notes_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "decision_records_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "inquiries_id";
  ALTER TABLE "site_settings" DROP COLUMN "owner_name";
  ALTER TABLE "_site_settings_v" DROP COLUMN "version_owner_name";
  DROP TYPE "public"."enum_projects_discipline";
  DROP TYPE "public"."enum_projects_links_kind";
  DROP TYPE "public"."enum_projects_blocks_pipeline_stages_status";
  DROP TYPE "public"."enum_projects_blocks_evidence_items_kind";
  DROP TYPE "public"."enum_projects_blocks_timeline_entries_precision";
  DROP TYPE "public"."enum_projects_gallery";
  DROP TYPE "public"."enum_projects_lab_status";
  DROP TYPE "public"."enum_projects_period_precision";
  DROP TYPE "public"."enum__projects_v_version_discipline";
  DROP TYPE "public"."enum__projects_v_version_links_kind";
  DROP TYPE "public"."enum__projects_v_blocks_pipeline_stages_status";
  DROP TYPE "public"."enum__projects_v_blocks_evidence_items_kind";
  DROP TYPE "public"."enum__projects_v_blocks_timeline_entries_precision";
  DROP TYPE "public"."enum__projects_v_version_gallery";
  DROP TYPE "public"."enum__projects_v_version_lab_status";
  DROP TYPE "public"."enum__projects_v_version_period_precision";
  DROP TYPE "public"."enum_education_level";
  DROP TYPE "public"."enum_education_period_precision";
  DROP TYPE "public"."enum__education_v_version_level";
  DROP TYPE "public"."enum__education_v_version_period_precision";
  DROP TYPE "public"."enum_experience_blocks_pipeline_stages_status";
  DROP TYPE "public"."enum_experience_blocks_evidence_items_kind";
  DROP TYPE "public"."enum_experience_blocks_timeline_entries_precision";
  DROP TYPE "public"."enum_experience_engagement_type";
  DROP TYPE "public"."enum_experience_period_precision";
  DROP TYPE "public"."enum_experience_mode";
  DROP TYPE "public"."enum__experience_v_blocks_pipeline_stages_status";
  DROP TYPE "public"."enum__experience_v_blocks_evidence_items_kind";
  DROP TYPE "public"."enum__experience_v_blocks_timeline_entries_precision";
  DROP TYPE "public"."enum__experience_v_version_engagement_type";
  DROP TYPE "public"."enum__experience_v_version_period_precision";
  DROP TYPE "public"."enum__experience_v_version_mode";
  DROP TYPE "public"."enum_notes_blocks_pipeline_stages_status";
  DROP TYPE "public"."enum_notes_blocks_evidence_items_kind";
  DROP TYPE "public"."enum_notes_blocks_timeline_entries_precision";
  DROP TYPE "public"."enum_notes_kind";
  DROP TYPE "public"."enum_notes_visibility";
  DROP TYPE "public"."enum_notes_verification";
  DROP TYPE "public"."enum_notes_status";
  DROP TYPE "public"."enum__notes_v_blocks_pipeline_stages_status";
  DROP TYPE "public"."enum__notes_v_blocks_evidence_items_kind";
  DROP TYPE "public"."enum__notes_v_blocks_timeline_entries_precision";
  DROP TYPE "public"."enum__notes_v_version_kind";
  DROP TYPE "public"."enum__notes_v_version_visibility";
  DROP TYPE "public"."enum__notes_v_version_verification";
  DROP TYPE "public"."enum__notes_v_version_status";
  DROP TYPE "public"."enum_decision_records_decision_status";
  DROP TYPE "public"."enum_decision_records_visibility";
  DROP TYPE "public"."enum_decision_records_verification";
  DROP TYPE "public"."enum_decision_records_status";
  DROP TYPE "public"."enum__decision_records_v_version_decision_status";
  DROP TYPE "public"."enum__decision_records_v_version_visibility";
  DROP TYPE "public"."enum__decision_records_v_version_verification";
  DROP TYPE "public"."enum__decision_records_v_version_status";
  DROP TYPE "public"."enum_inquiries_inquiry_type";
  DROP TYPE "public"."enum_wings_status";
  DROP TYPE "public"."enum__wings_v_version_status";
  DROP TYPE "public"."enum_contact_status";
  DROP TYPE "public"."enum__contact_v_version_status";
  DROP TYPE "public"."enum_profiles_entries_placements";
  DROP TYPE "public"."enum_profiles_status";
  DROP TYPE "public"."enum__profiles_v_version_entries_placements";
  DROP TYPE "public"."enum__profiles_v_version_status";
  DROP TYPE "public"."enum_about_blocks_pipeline_stages_status";
  DROP TYPE "public"."enum_about_blocks_evidence_items_kind";
  DROP TYPE "public"."enum_about_blocks_timeline_entries_precision";
  DROP TYPE "public"."enum_about_languages_level";
  DROP TYPE "public"."enum_about_status";
  DROP TYPE "public"."enum__about_v_blocks_pipeline_stages_status";
  DROP TYPE "public"."enum__about_v_blocks_evidence_items_kind";
  DROP TYPE "public"."enum__about_v_blocks_timeline_entries_precision";
  DROP TYPE "public"."enum__about_v_version_languages_level";
  DROP TYPE "public"."enum__about_v_version_status";`)
}
