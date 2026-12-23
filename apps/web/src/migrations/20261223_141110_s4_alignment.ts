import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_projects_blocks_diagram_basis" AS ENUM('verified', 'conceptual');
  CREATE TYPE "public"."enum_projects_category" AS ENUM('data-science', 'software-engineering', 'ai-ml');
  CREATE TYPE "public"."enum_projects_nature" AS ENUM('independent-engineering', 'research', 'design-study', 'experiment', 'educational', 'initiative');
  CREATE TYPE "public"."enum_projects_figure" AS ENUM('survey-weights', 'price-gaps', 'counterfactual', 'forecast-fan', 'storefront', 'brick-course', 'state-machine', 'cited-claim', 'marked-page', 'odd-cell', 'two-tongues', 'ledger', 'gate', 'strata');
  CREATE TYPE "public"."enum__projects_v_blocks_diagram_basis" AS ENUM('verified', 'conceptual');
  CREATE TYPE "public"."enum__projects_v_version_category" AS ENUM('data-science', 'software-engineering', 'ai-ml');
  CREATE TYPE "public"."enum__projects_v_version_nature" AS ENUM('independent-engineering', 'research', 'design-study', 'experiment', 'educational', 'initiative');
  CREATE TYPE "public"."enum__projects_v_version_figure" AS ENUM('survey-weights', 'price-gaps', 'counterfactual', 'forecast-fan', 'storefront', 'brick-course', 'state-machine', 'cited-claim', 'marked-page', 'odd-cell', 'two-tongues', 'ledger', 'gate', 'strata');
  CREATE TYPE "public"."enum_notes_blocks_diagram_basis" AS ENUM('verified', 'conceptual');
  CREATE TYPE "public"."enum__notes_v_blocks_diagram_basis" AS ENUM('verified', 'conceptual');
  CREATE TYPE "public"."enum_experience_blocks_diagram_basis" AS ENUM('verified', 'conceptual');
  CREATE TYPE "public"."enum__experience_v_blocks_diagram_basis" AS ENUM('verified', 'conceptual');
  CREATE TYPE "public"."enum_skills_groups" AS ENUM('ai-ml', 'data-science', 'software', 'cloud-devops', 'data-engineering');
  CREATE TYPE "public"."enum__skills_v_version_groups" AS ENUM('ai-ml', 'data-science', 'software', 'cloud-devops', 'data-engineering');
  CREATE TYPE "public"."enum_about_blocks_diagram_basis" AS ENUM('verified', 'conceptual');
  CREATE TYPE "public"."enum__about_v_blocks_diagram_basis" AS ENUM('verified', 'conceptual');
  ALTER TYPE "public"."enum_projects_record_status" ADD VALUE 'in-development';
  ALTER TYPE "public"."enum_projects_record_status" ADD VALUE 'design-stage';
  ALTER TYPE "public"."enum_education_level" ADD VALUE 'diploma';
  ALTER TYPE "public"."enum_education_record_status" ADD VALUE 'completed';
  ALTER TYPE "public"."enum__education_v_version_level" ADD VALUE 'diploma';
  ALTER TYPE "public"."enum_experience_engagement_type" ADD VALUE 'contract';
  ALTER TYPE "public"."enum_experience_engagement_type" ADD VALUE 'freelance';
  ALTER TYPE "public"."enum_experience_engagement_type" ADD VALUE 'self-employed';
  ALTER TYPE "public"."enum__experience_v_version_engagement_type" ADD VALUE 'contract';
  ALTER TYPE "public"."enum__experience_v_version_engagement_type" ADD VALUE 'freelance';
  ALTER TYPE "public"."enum__experience_v_version_engagement_type" ADD VALUE 'self-employed';
  ALTER TYPE "public"."enum_about_languages_level" ADD VALUE 'basic-intermediate';
  ALTER TYPE "public"."enum__about_v_version_languages_level" ADD VALUE 'basic-intermediate';
  CREATE TABLE "education_modules_topics" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"topic" varchar
  );
  
  CREATE TABLE "education_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"skills_id" integer,
  	"projects_id" integer
  );
  
  CREATE TABLE "_education_v_version_modules_topics" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"topic" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_education_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"skills_id" integer,
  	"projects_id" integer
  );
  
  CREATE TABLE "skills_groups" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_skills_groups",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "_skills_v_version_groups" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum__skills_v_version_groups",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  ALTER TABLE "projects" ALTER COLUMN "status" DROP DEFAULT;
  ALTER TABLE "_projects_v" ALTER COLUMN "version_status" DROP DEFAULT;
  ALTER TABLE "projects_blocks_diagram" ADD COLUMN "basis" "enum_projects_blocks_diagram_basis";
  ALTER TABLE "projects" ADD COLUMN "category" "enum_projects_category";
  ALTER TABLE "projects" ADD COLUMN "nature" "enum_projects_nature";
  ALTER TABLE "projects" ADD COLUMN "question" varchar;
  ALTER TABLE "projects" ADD COLUMN "figure" "enum_projects_figure";
  ALTER TABLE "_projects_v_blocks_diagram" ADD COLUMN "basis" "enum__projects_v_blocks_diagram_basis";
  ALTER TABLE "_projects_v" ADD COLUMN "version_category" "enum__projects_v_version_category";
  ALTER TABLE "_projects_v" ADD COLUMN "version_nature" "enum__projects_v_version_nature";
  ALTER TABLE "_projects_v" ADD COLUMN "version_question" varchar;
  ALTER TABLE "_projects_v" ADD COLUMN "version_figure" "enum__projects_v_version_figure";
  ALTER TABLE "notes_blocks_diagram" ADD COLUMN "basis" "enum_notes_blocks_diagram_basis";
  ALTER TABLE "_notes_v_blocks_diagram" ADD COLUMN "basis" "enum__notes_v_blocks_diagram_basis";
  ALTER TABLE "education_modules" ADD COLUMN "summary" varchar;
  ALTER TABLE "education" ADD COLUMN "overview" varchar;
  ALTER TABLE "_education_v_version_modules" ADD COLUMN "summary" varchar;
  ALTER TABLE "_education_v" ADD COLUMN "version_overview" varchar;
  ALTER TABLE "experience_blocks_diagram" ADD COLUMN "basis" "enum_experience_blocks_diagram_basis";
  ALTER TABLE "experience_rels" ADD COLUMN "projects_id" integer;
  ALTER TABLE "experience_rels" ADD COLUMN "education_id" integer;
  ALTER TABLE "experience_rels" ADD COLUMN "credentials_id" integer;
  ALTER TABLE "_experience_v_blocks_diagram" ADD COLUMN "basis" "enum__experience_v_blocks_diagram_basis";
  ALTER TABLE "_experience_v_rels" ADD COLUMN "projects_id" integer;
  ALTER TABLE "_experience_v_rels" ADD COLUMN "education_id" integer;
  ALTER TABLE "_experience_v_rels" ADD COLUMN "credentials_id" integer;
  ALTER TABLE "credentials" ADD COLUMN "started_on" timestamp(3) with time zone;
  ALTER TABLE "credentials" ADD COLUMN "narrative" varchar;
  ALTER TABLE "credentials" ADD COLUMN "list_in_education" boolean DEFAULT false;
  ALTER TABLE "_credentials_v" ADD COLUMN "version_started_on" timestamp(3) with time zone;
  ALTER TABLE "_credentials_v" ADD COLUMN "version_narrative" varchar;
  ALTER TABLE "_credentials_v" ADD COLUMN "version_list_in_education" boolean DEFAULT false;
  ALTER TABLE "skills" ADD COLUMN "order" numeric;
  ALTER TABLE "_skills_v" ADD COLUMN "version_order" numeric;
  ALTER TABLE "about_blocks_diagram" ADD COLUMN "basis" "enum_about_blocks_diagram_basis";
  ALTER TABLE "_about_v_blocks_diagram" ADD COLUMN "basis" "enum__about_v_blocks_diagram_basis";
  ALTER TABLE "contact" ADD COLUMN "show_email" boolean DEFAULT false;
  ALTER TABLE "contact" ADD COLUMN "show_whatsapp" boolean DEFAULT false;
  ALTER TABLE "contact" ADD COLUMN "show_booking" boolean DEFAULT false;
  ALTER TABLE "_contact_v" ADD COLUMN "version_show_email" boolean DEFAULT false;
  ALTER TABLE "_contact_v" ADD COLUMN "version_show_whatsapp" boolean DEFAULT false;
  ALTER TABLE "_contact_v" ADD COLUMN "version_show_booking" boolean DEFAULT false;
  ALTER TABLE "education_modules_topics" ADD CONSTRAINT "education_modules_topics_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."education_modules"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "education_rels" ADD CONSTRAINT "education_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."education"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "education_rels" ADD CONSTRAINT "education_rels_skills_fk" FOREIGN KEY ("skills_id") REFERENCES "public"."skills"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "education_rels" ADD CONSTRAINT "education_rels_projects_fk" FOREIGN KEY ("projects_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_education_v_version_modules_topics" ADD CONSTRAINT "_education_v_version_modules_topics_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_education_v_version_modules"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_education_v_rels" ADD CONSTRAINT "_education_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_education_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_education_v_rels" ADD CONSTRAINT "_education_v_rels_skills_fk" FOREIGN KEY ("skills_id") REFERENCES "public"."skills"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_education_v_rels" ADD CONSTRAINT "_education_v_rels_projects_fk" FOREIGN KEY ("projects_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "skills_groups" ADD CONSTRAINT "skills_groups_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."skills"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_skills_v_version_groups" ADD CONSTRAINT "_skills_v_version_groups_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_skills_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "education_modules_topics_order_idx" ON "education_modules_topics" USING btree ("_order");
  CREATE INDEX "education_modules_topics_parent_id_idx" ON "education_modules_topics" USING btree ("_parent_id");
  CREATE INDEX "education_rels_order_idx" ON "education_rels" USING btree ("order");
  CREATE INDEX "education_rels_parent_idx" ON "education_rels" USING btree ("parent_id");
  CREATE INDEX "education_rels_path_idx" ON "education_rels" USING btree ("path");
  CREATE INDEX "education_rels_skills_id_idx" ON "education_rels" USING btree ("skills_id");
  CREATE INDEX "education_rels_projects_id_idx" ON "education_rels" USING btree ("projects_id");
  CREATE INDEX "_education_v_version_modules_topics_order_idx" ON "_education_v_version_modules_topics" USING btree ("_order");
  CREATE INDEX "_education_v_version_modules_topics_parent_id_idx" ON "_education_v_version_modules_topics" USING btree ("_parent_id");
  CREATE INDEX "_education_v_rels_order_idx" ON "_education_v_rels" USING btree ("order");
  CREATE INDEX "_education_v_rels_parent_idx" ON "_education_v_rels" USING btree ("parent_id");
  CREATE INDEX "_education_v_rels_path_idx" ON "_education_v_rels" USING btree ("path");
  CREATE INDEX "_education_v_rels_skills_id_idx" ON "_education_v_rels" USING btree ("skills_id");
  CREATE INDEX "_education_v_rels_projects_id_idx" ON "_education_v_rels" USING btree ("projects_id");
  CREATE INDEX "skills_groups_order_idx" ON "skills_groups" USING btree ("order");
  CREATE INDEX "skills_groups_parent_idx" ON "skills_groups" USING btree ("parent_id");
  CREATE INDEX "_skills_v_version_groups_order_idx" ON "_skills_v_version_groups" USING btree ("order");
  CREATE INDEX "_skills_v_version_groups_parent_idx" ON "_skills_v_version_groups" USING btree ("parent_id");
  ALTER TABLE "experience_rels" ADD CONSTRAINT "experience_rels_projects_fk" FOREIGN KEY ("projects_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "experience_rels" ADD CONSTRAINT "experience_rels_education_fk" FOREIGN KEY ("education_id") REFERENCES "public"."education"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "experience_rels" ADD CONSTRAINT "experience_rels_credentials_fk" FOREIGN KEY ("credentials_id") REFERENCES "public"."credentials"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_experience_v_rels" ADD CONSTRAINT "_experience_v_rels_projects_fk" FOREIGN KEY ("projects_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_experience_v_rels" ADD CONSTRAINT "_experience_v_rels_education_fk" FOREIGN KEY ("education_id") REFERENCES "public"."education"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_experience_v_rels" ADD CONSTRAINT "_experience_v_rels_credentials_fk" FOREIGN KEY ("credentials_id") REFERENCES "public"."credentials"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "projects_category_idx" ON "projects" USING btree ("category");
  CREATE INDEX "projects_nature_idx" ON "projects" USING btree ("nature");
  CREATE INDEX "_projects_v_version_version_category_idx" ON "_projects_v" USING btree ("version_category");
  CREATE INDEX "_projects_v_version_version_nature_idx" ON "_projects_v" USING btree ("version_nature");
  CREATE INDEX "experience_rels_projects_id_idx" ON "experience_rels" USING btree ("projects_id");
  CREATE INDEX "experience_rels_education_id_idx" ON "experience_rels" USING btree ("education_id");
  CREATE INDEX "experience_rels_credentials_id_idx" ON "experience_rels" USING btree ("credentials_id");
  CREATE INDEX "_experience_v_rels_projects_id_idx" ON "_experience_v_rels" USING btree ("projects_id");
  CREATE INDEX "_experience_v_rels_education_id_idx" ON "_experience_v_rels" USING btree ("education_id");
  CREATE INDEX "_experience_v_rels_credentials_id_idx" ON "_experience_v_rels" USING btree ("credentials_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "education_modules_topics" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "education_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_education_v_version_modules_topics" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_education_v_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "skills_groups" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_skills_v_version_groups" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "education_modules_topics" CASCADE;
  DROP TABLE "education_rels" CASCADE;
  DROP TABLE "_education_v_version_modules_topics" CASCADE;
  DROP TABLE "_education_v_rels" CASCADE;
  DROP TABLE "skills_groups" CASCADE;
  DROP TABLE "_skills_v_version_groups" CASCADE;
  ALTER TABLE "experience_rels" DROP CONSTRAINT "experience_rels_projects_fk";
  
  ALTER TABLE "experience_rels" DROP CONSTRAINT "experience_rels_education_fk";
  
  ALTER TABLE "experience_rels" DROP CONSTRAINT "experience_rels_credentials_fk";
  
  ALTER TABLE "_experience_v_rels" DROP CONSTRAINT "_experience_v_rels_projects_fk";
  
  ALTER TABLE "_experience_v_rels" DROP CONSTRAINT "_experience_v_rels_education_fk";
  
  ALTER TABLE "_experience_v_rels" DROP CONSTRAINT "_experience_v_rels_credentials_fk";
  
  ALTER TABLE "projects" ALTER COLUMN "status" SET DATA TYPE text;
  ALTER TABLE "projects" ALTER COLUMN "status" SET DEFAULT 'concept'::text;
  ALTER TABLE "_projects_v" ALTER COLUMN "version_status" SET DATA TYPE text;
  ALTER TABLE "_projects_v" ALTER COLUMN "version_status" SET DEFAULT 'concept'::text;
  DROP TYPE "public"."enum_projects_record_status";
  CREATE TYPE "public"."enum_projects_record_status" AS ENUM('concept', 'prototype', 'alpha', 'in-use', 'paused', 'completed', 'archived');
  ALTER TABLE "projects" ALTER COLUMN "status" SET DEFAULT 'concept'::"public"."enum_projects_record_status";
  ALTER TABLE "projects" ALTER COLUMN "status" SET DATA TYPE "public"."enum_projects_record_status" USING "status"::"public"."enum_projects_record_status";
  ALTER TABLE "_projects_v" ALTER COLUMN "version_status" SET DEFAULT 'concept'::"public"."enum_projects_record_status";
  ALTER TABLE "_projects_v" ALTER COLUMN "version_status" SET DATA TYPE "public"."enum_projects_record_status" USING "version_status"::"public"."enum_projects_record_status";
  ALTER TABLE "education" ALTER COLUMN "level" SET DATA TYPE text;
  DROP TYPE "public"."enum_education_level";
  CREATE TYPE "public"."enum_education_level" AS ENUM('secondary', 'bachelor', 'other');
  ALTER TABLE "education" ALTER COLUMN "level" SET DATA TYPE "public"."enum_education_level" USING "level"::"public"."enum_education_level";
  ALTER TABLE "education" ALTER COLUMN "status" SET DATA TYPE text;
  ALTER TABLE "education" ALTER COLUMN "status" SET DEFAULT 'in-progress'::text;
  ALTER TABLE "_education_v" ALTER COLUMN "version_status" SET DATA TYPE text;
  ALTER TABLE "_education_v" ALTER COLUMN "version_status" SET DEFAULT 'in-progress'::text;
  DROP TYPE "public"."enum_education_record_status";
  CREATE TYPE "public"."enum_education_record_status" AS ENUM('in-progress', 'coursework-completed', 'graduated', 'discontinued', 'attended');
  ALTER TABLE "education" ALTER COLUMN "status" SET DEFAULT 'in-progress'::"public"."enum_education_record_status";
  ALTER TABLE "education" ALTER COLUMN "status" SET DATA TYPE "public"."enum_education_record_status" USING "status"::"public"."enum_education_record_status";
  ALTER TABLE "_education_v" ALTER COLUMN "version_status" SET DEFAULT 'in-progress'::"public"."enum_education_record_status";
  ALTER TABLE "_education_v" ALTER COLUMN "version_status" SET DATA TYPE "public"."enum_education_record_status" USING "version_status"::"public"."enum_education_record_status";
  ALTER TABLE "_education_v" ALTER COLUMN "version_level" SET DATA TYPE text;
  DROP TYPE "public"."enum__education_v_version_level";
  CREATE TYPE "public"."enum__education_v_version_level" AS ENUM('secondary', 'bachelor', 'other');
  ALTER TABLE "_education_v" ALTER COLUMN "version_level" SET DATA TYPE "public"."enum__education_v_version_level" USING "version_level"::"public"."enum__education_v_version_level";
  ALTER TABLE "experience" ALTER COLUMN "engagement_type" SET DATA TYPE text;
  DROP TYPE "public"."enum_experience_engagement_type";
  CREATE TYPE "public"."enum_experience_engagement_type" AS ENUM('employment-full-time', 'employment-part-time', 'contract-freelance', 'internship', 'programme-simulation', 'self-directed');
  ALTER TABLE "experience" ALTER COLUMN "engagement_type" SET DATA TYPE "public"."enum_experience_engagement_type" USING "engagement_type"::"public"."enum_experience_engagement_type";
  ALTER TABLE "_experience_v" ALTER COLUMN "version_engagement_type" SET DATA TYPE text;
  DROP TYPE "public"."enum__experience_v_version_engagement_type";
  CREATE TYPE "public"."enum__experience_v_version_engagement_type" AS ENUM('employment-full-time', 'employment-part-time', 'contract-freelance', 'internship', 'programme-simulation', 'self-directed');
  ALTER TABLE "_experience_v" ALTER COLUMN "version_engagement_type" SET DATA TYPE "public"."enum__experience_v_version_engagement_type" USING "version_engagement_type"::"public"."enum__experience_v_version_engagement_type";
  ALTER TABLE "about_languages" ALTER COLUMN "level" SET DATA TYPE text;
  DROP TYPE "public"."enum_about_languages_level";
  CREATE TYPE "public"."enum_about_languages_level" AS ENUM('native', 'fluent', 'professional', 'conversational', 'elementary');
  ALTER TABLE "about_languages" ALTER COLUMN "level" SET DATA TYPE "public"."enum_about_languages_level" USING "level"::"public"."enum_about_languages_level";
  ALTER TABLE "_about_v_version_languages" ALTER COLUMN "level" SET DATA TYPE text;
  DROP TYPE "public"."enum__about_v_version_languages_level";
  CREATE TYPE "public"."enum__about_v_version_languages_level" AS ENUM('native', 'fluent', 'professional', 'conversational', 'elementary');
  ALTER TABLE "_about_v_version_languages" ALTER COLUMN "level" SET DATA TYPE "public"."enum__about_v_version_languages_level" USING "level"::"public"."enum__about_v_version_languages_level";
  DROP INDEX "projects_category_idx";
  DROP INDEX "projects_nature_idx";
  DROP INDEX "_projects_v_version_version_category_idx";
  DROP INDEX "_projects_v_version_version_nature_idx";
  DROP INDEX "experience_rels_projects_id_idx";
  DROP INDEX "experience_rels_education_id_idx";
  DROP INDEX "experience_rels_credentials_id_idx";
  DROP INDEX "_experience_v_rels_projects_id_idx";
  DROP INDEX "_experience_v_rels_education_id_idx";
  DROP INDEX "_experience_v_rels_credentials_id_idx";
  ALTER TABLE "projects_blocks_diagram" DROP COLUMN "basis";
  ALTER TABLE "projects" DROP COLUMN "category";
  ALTER TABLE "projects" DROP COLUMN "nature";
  ALTER TABLE "projects" DROP COLUMN "question";
  ALTER TABLE "projects" DROP COLUMN "figure";
  ALTER TABLE "_projects_v_blocks_diagram" DROP COLUMN "basis";
  ALTER TABLE "_projects_v" DROP COLUMN "version_category";
  ALTER TABLE "_projects_v" DROP COLUMN "version_nature";
  ALTER TABLE "_projects_v" DROP COLUMN "version_question";
  ALTER TABLE "_projects_v" DROP COLUMN "version_figure";
  ALTER TABLE "notes_blocks_diagram" DROP COLUMN "basis";
  ALTER TABLE "_notes_v_blocks_diagram" DROP COLUMN "basis";
  ALTER TABLE "education_modules" DROP COLUMN "summary";
  ALTER TABLE "education" DROP COLUMN "overview";
  ALTER TABLE "_education_v_version_modules" DROP COLUMN "summary";
  ALTER TABLE "_education_v" DROP COLUMN "version_overview";
  ALTER TABLE "experience_blocks_diagram" DROP COLUMN "basis";
  ALTER TABLE "experience_rels" DROP COLUMN "projects_id";
  ALTER TABLE "experience_rels" DROP COLUMN "education_id";
  ALTER TABLE "experience_rels" DROP COLUMN "credentials_id";
  ALTER TABLE "_experience_v_blocks_diagram" DROP COLUMN "basis";
  ALTER TABLE "_experience_v_rels" DROP COLUMN "projects_id";
  ALTER TABLE "_experience_v_rels" DROP COLUMN "education_id";
  ALTER TABLE "_experience_v_rels" DROP COLUMN "credentials_id";
  ALTER TABLE "credentials" DROP COLUMN "started_on";
  ALTER TABLE "credentials" DROP COLUMN "narrative";
  ALTER TABLE "credentials" DROP COLUMN "list_in_education";
  ALTER TABLE "_credentials_v" DROP COLUMN "version_started_on";
  ALTER TABLE "_credentials_v" DROP COLUMN "version_narrative";
  ALTER TABLE "_credentials_v" DROP COLUMN "version_list_in_education";
  ALTER TABLE "skills" DROP COLUMN "order";
  ALTER TABLE "_skills_v" DROP COLUMN "version_order";
  ALTER TABLE "about_blocks_diagram" DROP COLUMN "basis";
  ALTER TABLE "_about_v_blocks_diagram" DROP COLUMN "basis";
  ALTER TABLE "contact" DROP COLUMN "show_email";
  ALTER TABLE "contact" DROP COLUMN "show_whatsapp";
  ALTER TABLE "contact" DROP COLUMN "show_booking";
  ALTER TABLE "_contact_v" DROP COLUMN "version_show_email";
  ALTER TABLE "_contact_v" DROP COLUMN "version_show_whatsapp";
  ALTER TABLE "_contact_v" DROP COLUMN "version_show_booking";
  DROP TYPE "public"."enum_projects_blocks_diagram_basis";
  DROP TYPE "public"."enum_projects_category";
  DROP TYPE "public"."enum_projects_nature";
  DROP TYPE "public"."enum_projects_figure";
  DROP TYPE "public"."enum__projects_v_blocks_diagram_basis";
  DROP TYPE "public"."enum__projects_v_version_category";
  DROP TYPE "public"."enum__projects_v_version_nature";
  DROP TYPE "public"."enum__projects_v_version_figure";
  DROP TYPE "public"."enum_notes_blocks_diagram_basis";
  DROP TYPE "public"."enum__notes_v_blocks_diagram_basis";
  DROP TYPE "public"."enum_experience_blocks_diagram_basis";
  DROP TYPE "public"."enum__experience_v_blocks_diagram_basis";
  DROP TYPE "public"."enum_skills_groups";
  DROP TYPE "public"."enum__skills_v_version_groups";
  DROP TYPE "public"."enum_about_blocks_diagram_basis";
  DROP TYPE "public"."enum__about_v_blocks_diagram_basis";`)
}
