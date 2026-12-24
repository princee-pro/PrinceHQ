import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_education_end_precision" AS ENUM('month', 'year');
  CREATE TYPE "public"."enum__education_v_version_end_precision" AS ENUM('month', 'year');
  CREATE TYPE "public"."enum_navigation_items_page" AS ENUM('projects', 'research', 'experience', 'education', 'skills', 'credentials', 'writing', 'about', 'cv', 'colophon');
  CREATE TYPE "public"."enum_navigation_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__navigation_v_version_items_page" AS ENUM('projects', 'research', 'experience', 'education', 'skills', 'credentials', 'writing', 'about', 'cv', 'colophon');
  CREATE TYPE "public"."enum__navigation_v_version_status" AS ENUM('draft', 'published');
  CREATE TABLE "projects_figure_parts" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"text" varchar,
  	"href" varchar
  );
  
  CREATE TABLE "_projects_v_version_figure_parts" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"text" varchar,
  	"href" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "navigation_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"page" "enum_navigation_items_page",
  	"label" varchar,
  	"header" boolean DEFAULT true
  );
  
  CREATE TABLE "navigation_suggestions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "navigation_synonyms" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"said" varchar,
  	"means" varchar
  );
  
  CREATE TABLE "navigation" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"_status" "enum_navigation_status" DEFAULT 'draft',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "_navigation_v_version_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"page" "enum__navigation_v_version_items_page",
  	"label" varchar,
  	"header" boolean DEFAULT true,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_navigation_v_version_suggestions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"text" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_navigation_v_version_synonyms" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"said" varchar,
  	"means" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_navigation_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version__status" "enum__navigation_v_version_status" DEFAULT 'draft',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "wings_research_rules" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"rule" varchar,
  	"why" varchar
  );
  
  CREATE TABLE "_wings_v_version_research_rules" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"rule" varchar,
  	"why" varchar,
  	"_uuid" varchar
  );
  
  ALTER TABLE "projects" ADD COLUMN "search_terms" varchar;
  ALTER TABLE "projects_rels" ADD COLUMN "projects_id" integer;
  ALTER TABLE "_projects_v" ADD COLUMN "version_search_terms" varchar;
  ALTER TABLE "_projects_v_rels" ADD COLUMN "projects_id" integer;
  ALTER TABLE "notes" ADD COLUMN "search_terms" varchar;
  ALTER TABLE "_notes_v" ADD COLUMN "version_search_terms" varchar;
  ALTER TABLE "education" ADD COLUMN "end_precision" "enum_education_end_precision";
  ALTER TABLE "education" ADD COLUMN "end_unknown" boolean DEFAULT false;
  ALTER TABLE "education" ADD COLUMN "show_on_cv" boolean DEFAULT true;
  ALTER TABLE "education" ADD COLUMN "search_terms" varchar;
  ALTER TABLE "_education_v" ADD COLUMN "version_end_precision" "enum__education_v_version_end_precision";
  ALTER TABLE "_education_v" ADD COLUMN "version_end_unknown" boolean DEFAULT false;
  ALTER TABLE "_education_v" ADD COLUMN "version_show_on_cv" boolean DEFAULT true;
  ALTER TABLE "_education_v" ADD COLUMN "version_search_terms" varchar;
  ALTER TABLE "experience" ADD COLUMN "search_terms" varchar;
  ALTER TABLE "_experience_v" ADD COLUMN "version_search_terms" varchar;
  ALTER TABLE "credentials" ADD COLUMN "search_terms" varchar;
  ALTER TABLE "_credentials_v" ADD COLUMN "version_search_terms" varchar;
  ALTER TABLE "organizations" ADD COLUMN "search_terms" varchar;
  ALTER TABLE "_organizations_v" ADD COLUMN "version_search_terms" varchar;
  ALTER TABLE "skills" ADD COLUMN "search_terms" varchar;
  ALTER TABLE "_skills_v" ADD COLUMN "version_search_terms" varchar;
  ALTER TABLE "decision_records" ADD COLUMN "search_terms" varchar;
  ALTER TABLE "_decision_records_v" ADD COLUMN "version_search_terms" varchar;
  ALTER TABLE "wings" ADD COLUMN "atrium_hide_drawing" boolean DEFAULT false;
  ALTER TABLE "wings" ADD COLUMN "collections_hide_drawing" boolean DEFAULT false;
  ALTER TABLE "wings" ADD COLUMN "laboratory_hide_drawing" boolean DEFAULT false;
  ALTER TABLE "wings" ADD COLUMN "work_hide_drawing" boolean DEFAULT false;
  ALTER TABLE "wings" ADD COLUMN "archive_hide_drawing" boolean DEFAULT false;
  ALTER TABLE "wings" ADD COLUMN "record_hide_drawing" boolean DEFAULT false;
  ALTER TABLE "wings" ADD COLUMN "writing_hide_drawing" boolean DEFAULT false;
  ALTER TABLE "wings" ADD COLUMN "about_hide_drawing" boolean DEFAULT false;
  ALTER TABLE "wings" ADD COLUMN "colophon_hide_drawing" boolean DEFAULT false;
  ALTER TABLE "wings" ADD COLUMN "correspondence_hide_drawing" boolean DEFAULT false;
  ALTER TABLE "wings" ADD COLUMN "ask_hide_drawing" boolean DEFAULT false;
  ALTER TABLE "wings" ADD COLUMN "research_label" varchar;
  ALTER TABLE "wings" ADD COLUMN "research_intro" varchar;
  ALTER TABLE "wings" ADD COLUMN "research_hide_drawing" boolean DEFAULT false;
  ALTER TABLE "wings" ADD COLUMN "education_label" varchar;
  ALTER TABLE "wings" ADD COLUMN "education_intro" varchar;
  ALTER TABLE "wings" ADD COLUMN "education_hide_drawing" boolean DEFAULT false;
  ALTER TABLE "wings" ADD COLUMN "skills_label" varchar;
  ALTER TABLE "wings" ADD COLUMN "skills_intro" varchar;
  ALTER TABLE "wings" ADD COLUMN "skills_hide_drawing" boolean DEFAULT false;
  ALTER TABLE "_wings_v" ADD COLUMN "version_atrium_hide_drawing" boolean DEFAULT false;
  ALTER TABLE "_wings_v" ADD COLUMN "version_collections_hide_drawing" boolean DEFAULT false;
  ALTER TABLE "_wings_v" ADD COLUMN "version_laboratory_hide_drawing" boolean DEFAULT false;
  ALTER TABLE "_wings_v" ADD COLUMN "version_work_hide_drawing" boolean DEFAULT false;
  ALTER TABLE "_wings_v" ADD COLUMN "version_archive_hide_drawing" boolean DEFAULT false;
  ALTER TABLE "_wings_v" ADD COLUMN "version_record_hide_drawing" boolean DEFAULT false;
  ALTER TABLE "_wings_v" ADD COLUMN "version_writing_hide_drawing" boolean DEFAULT false;
  ALTER TABLE "_wings_v" ADD COLUMN "version_about_hide_drawing" boolean DEFAULT false;
  ALTER TABLE "_wings_v" ADD COLUMN "version_colophon_hide_drawing" boolean DEFAULT false;
  ALTER TABLE "_wings_v" ADD COLUMN "version_correspondence_hide_drawing" boolean DEFAULT false;
  ALTER TABLE "_wings_v" ADD COLUMN "version_ask_hide_drawing" boolean DEFAULT false;
  ALTER TABLE "_wings_v" ADD COLUMN "version_research_label" varchar;
  ALTER TABLE "_wings_v" ADD COLUMN "version_research_intro" varchar;
  ALTER TABLE "_wings_v" ADD COLUMN "version_research_hide_drawing" boolean DEFAULT false;
  ALTER TABLE "_wings_v" ADD COLUMN "version_education_label" varchar;
  ALTER TABLE "_wings_v" ADD COLUMN "version_education_intro" varchar;
  ALTER TABLE "_wings_v" ADD COLUMN "version_education_hide_drawing" boolean DEFAULT false;
  ALTER TABLE "_wings_v" ADD COLUMN "version_skills_label" varchar;
  ALTER TABLE "_wings_v" ADD COLUMN "version_skills_intro" varchar;
  ALTER TABLE "_wings_v" ADD COLUMN "version_skills_hide_drawing" boolean DEFAULT false;
  ALTER TABLE "projects_figure_parts" ADD CONSTRAINT "projects_figure_parts_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_version_figure_parts" ADD CONSTRAINT "_projects_v_version_figure_parts_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "navigation_items" ADD CONSTRAINT "navigation_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."navigation"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "navigation_suggestions" ADD CONSTRAINT "navigation_suggestions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."navigation"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "navigation_synonyms" ADD CONSTRAINT "navigation_synonyms_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."navigation"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_navigation_v_version_items" ADD CONSTRAINT "_navigation_v_version_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_navigation_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_navigation_v_version_suggestions" ADD CONSTRAINT "_navigation_v_version_suggestions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_navigation_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_navigation_v_version_synonyms" ADD CONSTRAINT "_navigation_v_version_synonyms_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_navigation_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "wings_research_rules" ADD CONSTRAINT "wings_research_rules_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."wings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_wings_v_version_research_rules" ADD CONSTRAINT "_wings_v_version_research_rules_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_wings_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "projects_figure_parts_order_idx" ON "projects_figure_parts" USING btree ("_order");
  CREATE INDEX "projects_figure_parts_parent_id_idx" ON "projects_figure_parts" USING btree ("_parent_id");
  CREATE INDEX "_projects_v_version_figure_parts_order_idx" ON "_projects_v_version_figure_parts" USING btree ("_order");
  CREATE INDEX "_projects_v_version_figure_parts_parent_id_idx" ON "_projects_v_version_figure_parts" USING btree ("_parent_id");
  CREATE INDEX "navigation_items_order_idx" ON "navigation_items" USING btree ("_order");
  CREATE INDEX "navigation_items_parent_id_idx" ON "navigation_items" USING btree ("_parent_id");
  CREATE INDEX "navigation_suggestions_order_idx" ON "navigation_suggestions" USING btree ("_order");
  CREATE INDEX "navigation_suggestions_parent_id_idx" ON "navigation_suggestions" USING btree ("_parent_id");
  CREATE INDEX "navigation_synonyms_order_idx" ON "navigation_synonyms" USING btree ("_order");
  CREATE INDEX "navigation_synonyms_parent_id_idx" ON "navigation_synonyms" USING btree ("_parent_id");
  CREATE INDEX "navigation__status_idx" ON "navigation" USING btree ("_status");
  CREATE INDEX "_navigation_v_version_items_order_idx" ON "_navigation_v_version_items" USING btree ("_order");
  CREATE INDEX "_navigation_v_version_items_parent_id_idx" ON "_navigation_v_version_items" USING btree ("_parent_id");
  CREATE INDEX "_navigation_v_version_suggestions_order_idx" ON "_navigation_v_version_suggestions" USING btree ("_order");
  CREATE INDEX "_navigation_v_version_suggestions_parent_id_idx" ON "_navigation_v_version_suggestions" USING btree ("_parent_id");
  CREATE INDEX "_navigation_v_version_synonyms_order_idx" ON "_navigation_v_version_synonyms" USING btree ("_order");
  CREATE INDEX "_navigation_v_version_synonyms_parent_id_idx" ON "_navigation_v_version_synonyms" USING btree ("_parent_id");
  CREATE INDEX "_navigation_v_version_version__status_idx" ON "_navigation_v" USING btree ("version__status");
  CREATE INDEX "_navigation_v_created_at_idx" ON "_navigation_v" USING btree ("created_at");
  CREATE INDEX "_navigation_v_updated_at_idx" ON "_navigation_v" USING btree ("updated_at");
  CREATE INDEX "_navigation_v_latest_idx" ON "_navigation_v" USING btree ("latest");
  CREATE INDEX "wings_research_rules_order_idx" ON "wings_research_rules" USING btree ("_order");
  CREATE INDEX "wings_research_rules_parent_id_idx" ON "wings_research_rules" USING btree ("_parent_id");
  CREATE INDEX "_wings_v_version_research_rules_order_idx" ON "_wings_v_version_research_rules" USING btree ("_order");
  CREATE INDEX "_wings_v_version_research_rules_parent_id_idx" ON "_wings_v_version_research_rules" USING btree ("_parent_id");
  ALTER TABLE "projects_rels" ADD CONSTRAINT "projects_rels_projects_fk" FOREIGN KEY ("projects_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_rels" ADD CONSTRAINT "_projects_v_rels_projects_fk" FOREIGN KEY ("projects_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "projects_rels_projects_id_idx" ON "projects_rels" USING btree ("projects_id");
  CREATE INDEX "_projects_v_rels_projects_id_idx" ON "_projects_v_rels" USING btree ("projects_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "projects_figure_parts" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_projects_v_version_figure_parts" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "navigation_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "navigation_suggestions" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "navigation_synonyms" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "navigation" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_navigation_v_version_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_navigation_v_version_suggestions" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_navigation_v_version_synonyms" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_navigation_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "wings_research_rules" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_wings_v_version_research_rules" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "projects_figure_parts" CASCADE;
  DROP TABLE "_projects_v_version_figure_parts" CASCADE;
  DROP TABLE "navigation_items" CASCADE;
  DROP TABLE "navigation_suggestions" CASCADE;
  DROP TABLE "navigation_synonyms" CASCADE;
  DROP TABLE "navigation" CASCADE;
  DROP TABLE "_navigation_v_version_items" CASCADE;
  DROP TABLE "_navigation_v_version_suggestions" CASCADE;
  DROP TABLE "_navigation_v_version_synonyms" CASCADE;
  DROP TABLE "_navigation_v" CASCADE;
  DROP TABLE "wings_research_rules" CASCADE;
  DROP TABLE "_wings_v_version_research_rules" CASCADE;
  ALTER TABLE "projects_rels" DROP CONSTRAINT "projects_rels_projects_fk";
  
  ALTER TABLE "_projects_v_rels" DROP CONSTRAINT "_projects_v_rels_projects_fk";
  
  DROP INDEX "projects_rels_projects_id_idx";
  DROP INDEX "_projects_v_rels_projects_id_idx";
  ALTER TABLE "projects" DROP COLUMN "search_terms";
  ALTER TABLE "projects_rels" DROP COLUMN "projects_id";
  ALTER TABLE "_projects_v" DROP COLUMN "version_search_terms";
  ALTER TABLE "_projects_v_rels" DROP COLUMN "projects_id";
  ALTER TABLE "notes" DROP COLUMN "search_terms";
  ALTER TABLE "_notes_v" DROP COLUMN "version_search_terms";
  ALTER TABLE "education" DROP COLUMN "end_precision";
  ALTER TABLE "education" DROP COLUMN "end_unknown";
  ALTER TABLE "education" DROP COLUMN "show_on_cv";
  ALTER TABLE "education" DROP COLUMN "search_terms";
  ALTER TABLE "_education_v" DROP COLUMN "version_end_precision";
  ALTER TABLE "_education_v" DROP COLUMN "version_end_unknown";
  ALTER TABLE "_education_v" DROP COLUMN "version_show_on_cv";
  ALTER TABLE "_education_v" DROP COLUMN "version_search_terms";
  ALTER TABLE "experience" DROP COLUMN "search_terms";
  ALTER TABLE "_experience_v" DROP COLUMN "version_search_terms";
  ALTER TABLE "credentials" DROP COLUMN "search_terms";
  ALTER TABLE "_credentials_v" DROP COLUMN "version_search_terms";
  ALTER TABLE "organizations" DROP COLUMN "search_terms";
  ALTER TABLE "_organizations_v" DROP COLUMN "version_search_terms";
  ALTER TABLE "skills" DROP COLUMN "search_terms";
  ALTER TABLE "_skills_v" DROP COLUMN "version_search_terms";
  ALTER TABLE "decision_records" DROP COLUMN "search_terms";
  ALTER TABLE "_decision_records_v" DROP COLUMN "version_search_terms";
  ALTER TABLE "wings" DROP COLUMN "atrium_hide_drawing";
  ALTER TABLE "wings" DROP COLUMN "collections_hide_drawing";
  ALTER TABLE "wings" DROP COLUMN "laboratory_hide_drawing";
  ALTER TABLE "wings" DROP COLUMN "work_hide_drawing";
  ALTER TABLE "wings" DROP COLUMN "archive_hide_drawing";
  ALTER TABLE "wings" DROP COLUMN "record_hide_drawing";
  ALTER TABLE "wings" DROP COLUMN "writing_hide_drawing";
  ALTER TABLE "wings" DROP COLUMN "about_hide_drawing";
  ALTER TABLE "wings" DROP COLUMN "colophon_hide_drawing";
  ALTER TABLE "wings" DROP COLUMN "correspondence_hide_drawing";
  ALTER TABLE "wings" DROP COLUMN "ask_hide_drawing";
  ALTER TABLE "wings" DROP COLUMN "research_label";
  ALTER TABLE "wings" DROP COLUMN "research_intro";
  ALTER TABLE "wings" DROP COLUMN "research_hide_drawing";
  ALTER TABLE "wings" DROP COLUMN "education_label";
  ALTER TABLE "wings" DROP COLUMN "education_intro";
  ALTER TABLE "wings" DROP COLUMN "education_hide_drawing";
  ALTER TABLE "wings" DROP COLUMN "skills_label";
  ALTER TABLE "wings" DROP COLUMN "skills_intro";
  ALTER TABLE "wings" DROP COLUMN "skills_hide_drawing";
  ALTER TABLE "_wings_v" DROP COLUMN "version_atrium_hide_drawing";
  ALTER TABLE "_wings_v" DROP COLUMN "version_collections_hide_drawing";
  ALTER TABLE "_wings_v" DROP COLUMN "version_laboratory_hide_drawing";
  ALTER TABLE "_wings_v" DROP COLUMN "version_work_hide_drawing";
  ALTER TABLE "_wings_v" DROP COLUMN "version_archive_hide_drawing";
  ALTER TABLE "_wings_v" DROP COLUMN "version_record_hide_drawing";
  ALTER TABLE "_wings_v" DROP COLUMN "version_writing_hide_drawing";
  ALTER TABLE "_wings_v" DROP COLUMN "version_about_hide_drawing";
  ALTER TABLE "_wings_v" DROP COLUMN "version_colophon_hide_drawing";
  ALTER TABLE "_wings_v" DROP COLUMN "version_correspondence_hide_drawing";
  ALTER TABLE "_wings_v" DROP COLUMN "version_ask_hide_drawing";
  ALTER TABLE "_wings_v" DROP COLUMN "version_research_label";
  ALTER TABLE "_wings_v" DROP COLUMN "version_research_intro";
  ALTER TABLE "_wings_v" DROP COLUMN "version_research_hide_drawing";
  ALTER TABLE "_wings_v" DROP COLUMN "version_education_label";
  ALTER TABLE "_wings_v" DROP COLUMN "version_education_intro";
  ALTER TABLE "_wings_v" DROP COLUMN "version_education_hide_drawing";
  ALTER TABLE "_wings_v" DROP COLUMN "version_skills_label";
  ALTER TABLE "_wings_v" DROP COLUMN "version_skills_intro";
  ALTER TABLE "_wings_v" DROP COLUMN "version_skills_hide_drawing";
  DROP TYPE "public"."enum_education_end_precision";
  DROP TYPE "public"."enum__education_v_version_end_precision";
  DROP TYPE "public"."enum_navigation_items_page";
  DROP TYPE "public"."enum_navigation_status";
  DROP TYPE "public"."enum__navigation_v_version_items_page";
  DROP TYPE "public"."enum__navigation_v_version_status";`)
}
