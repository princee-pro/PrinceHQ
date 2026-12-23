import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TYPE "public"."enum_home_sections_section" ADD VALUE 'desk';
  ALTER TYPE "public"."enum_home_sections_section" ADD VALUE 'axiis';
  ALTER TYPE "public"."enum_home_sections_section" ADD VALUE 'fxil';
  ALTER TYPE "public"."enum_home_sections_section" ADD VALUE 'bench';
  ALTER TYPE "public"."enum_home_sections_section" ADD VALUE 'method';
  ALTER TYPE "public"."enum__home_v_version_sections_section" ADD VALUE 'desk';
  ALTER TYPE "public"."enum__home_v_version_sections_section" ADD VALUE 'axiis';
  ALTER TYPE "public"."enum__home_v_version_sections_section" ADD VALUE 'fxil';
  ALTER TYPE "public"."enum__home_v_version_sections_section" ADD VALUE 'bench';
  ALTER TYPE "public"."enum__home_v_version_sections_section" ADD VALUE 'method';
  CREATE TABLE "home_method_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"detail" varchar
  );
  
  CREATE TABLE "_home_v_version_method_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"detail" varchar,
  	"_uuid" varchar
  );
  
  ALTER TABLE "home" ALTER COLUMN "primary_action_label" SET DEFAULT 'See the systems';
  ALTER TABLE "home" ALTER COLUMN "secondary_action_label" SET DEFAULT 'Read my record';
  ALTER TABLE "_home_v" ALTER COLUMN "version_primary_action_label" SET DEFAULT 'See the systems';
  ALTER TABLE "_home_v" ALTER COLUMN "version_secondary_action_label" SET DEFAULT 'Read my record';
  ALTER TABLE "projects" ADD COLUMN "tagline" varchar;
  ALTER TABLE "projects" ADD COLUMN "state_note" varchar;
  ALTER TABLE "projects" ADD COLUMN "headline" varchar;
  ALTER TABLE "_projects_v" ADD COLUMN "version_tagline" varchar;
  ALTER TABLE "_projects_v" ADD COLUMN "version_state_note" varchar;
  ALTER TABLE "_projects_v" ADD COLUMN "version_headline" varchar;
  ALTER TABLE "credentials" ADD COLUMN "certificate_image_id" integer;
  ALTER TABLE "_credentials_v" ADD COLUMN "version_certificate_image_id" integer;
  ALTER TABLE "home" ADD COLUMN "hero_lede" varchar;
  ALTER TABLE "home" ADD COLUMN "bench_heading" varchar;
  ALTER TABLE "home" ADD COLUMN "bench_lede" varchar;
  ALTER TABLE "home" ADD COLUMN "method_heading" varchar DEFAULT 'One engineer, a team of AI agents, and rules that keep them honest.';
  ALTER TABLE "home" ADD COLUMN "method_lede" varchar DEFAULT 'I set the direction and the architecture; AI agents design, build and verify under written rules. No agent ever approves its own work, and nothing reaches the main line without my merge.';
  ALTER TABLE "home" ADD COLUMN "record_note" varchar;
  ALTER TABLE "home" ADD COLUMN "contact_heading" varchar;
  ALTER TABLE "_home_v" ADD COLUMN "version_hero_lede" varchar;
  ALTER TABLE "_home_v" ADD COLUMN "version_bench_heading" varchar;
  ALTER TABLE "_home_v" ADD COLUMN "version_bench_lede" varchar;
  ALTER TABLE "_home_v" ADD COLUMN "version_method_heading" varchar DEFAULT 'One engineer, a team of AI agents, and rules that keep them honest.';
  ALTER TABLE "_home_v" ADD COLUMN "version_method_lede" varchar DEFAULT 'I set the direction and the architecture; AI agents design, build and verify under written rules. No agent ever approves its own work, and nothing reaches the main line without my merge.';
  ALTER TABLE "_home_v" ADD COLUMN "version_record_note" varchar;
  ALTER TABLE "_home_v" ADD COLUMN "version_contact_heading" varchar;
  ALTER TABLE "profile" ADD COLUMN "title" varchar;
  ALTER TABLE "_profile_v" ADD COLUMN "version_title" varchar;
  ALTER TABLE "home_method_steps" ADD CONSTRAINT "home_method_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_home_v_version_method_steps" ADD CONSTRAINT "_home_v_version_method_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_home_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "home_method_steps_order_idx" ON "home_method_steps" USING btree ("_order");
  CREATE INDEX "home_method_steps_parent_id_idx" ON "home_method_steps" USING btree ("_parent_id");
  CREATE INDEX "_home_v_version_method_steps_order_idx" ON "_home_v_version_method_steps" USING btree ("_order");
  CREATE INDEX "_home_v_version_method_steps_parent_id_idx" ON "_home_v_version_method_steps" USING btree ("_parent_id");
  ALTER TABLE "credentials" ADD CONSTRAINT "credentials_certificate_image_id_media_id_fk" FOREIGN KEY ("certificate_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_credentials_v" ADD CONSTRAINT "_credentials_v_version_certificate_image_id_media_id_fk" FOREIGN KEY ("version_certificate_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "credentials_certificate_image_idx" ON "credentials" USING btree ("certificate_image_id");
  CREATE INDEX "_credentials_v_version_version_certificate_image_idx" ON "_credentials_v" USING btree ("version_certificate_image_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "home_method_steps" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_home_v_version_method_steps" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "home_method_steps" CASCADE;
  DROP TABLE "_home_v_version_method_steps" CASCADE;
  ALTER TABLE "credentials" DROP CONSTRAINT "credentials_certificate_image_id_media_id_fk";
  
  ALTER TABLE "_credentials_v" DROP CONSTRAINT "_credentials_v_version_certificate_image_id_media_id_fk";
  
  ALTER TABLE "home_sections" ALTER COLUMN "section" SET DATA TYPE text;
  DROP TYPE "public"."enum_home_sections_section";
  CREATE TYPE "public"."enum_home_sections_section" AS ENUM('hero', 'focus', 'flagships', 'feature', 'capabilities', 'record', 'credentials', 'contact');
  ALTER TABLE "home_sections" ALTER COLUMN "section" SET DATA TYPE "public"."enum_home_sections_section" USING "section"::"public"."enum_home_sections_section";
  ALTER TABLE "_home_v_version_sections" ALTER COLUMN "section" SET DATA TYPE text;
  DROP TYPE "public"."enum__home_v_version_sections_section";
  CREATE TYPE "public"."enum__home_v_version_sections_section" AS ENUM('hero', 'focus', 'flagships', 'feature', 'capabilities', 'record', 'credentials', 'contact');
  ALTER TABLE "_home_v_version_sections" ALTER COLUMN "section" SET DATA TYPE "public"."enum__home_v_version_sections_section" USING "section"::"public"."enum__home_v_version_sections_section";
  DROP INDEX "credentials_certificate_image_idx";
  DROP INDEX "_credentials_v_version_version_certificate_image_idx";
  ALTER TABLE "home" ALTER COLUMN "primary_action_label" SET DEFAULT 'Explore the work';
  ALTER TABLE "home" ALTER COLUMN "secondary_action_label" SET DEFAULT 'Read the record';
  ALTER TABLE "_home_v" ALTER COLUMN "version_primary_action_label" SET DEFAULT 'Explore the work';
  ALTER TABLE "_home_v" ALTER COLUMN "version_secondary_action_label" SET DEFAULT 'Read the record';
  ALTER TABLE "projects" DROP COLUMN "tagline";
  ALTER TABLE "projects" DROP COLUMN "state_note";
  ALTER TABLE "projects" DROP COLUMN "headline";
  ALTER TABLE "_projects_v" DROP COLUMN "version_tagline";
  ALTER TABLE "_projects_v" DROP COLUMN "version_state_note";
  ALTER TABLE "_projects_v" DROP COLUMN "version_headline";
  ALTER TABLE "credentials" DROP COLUMN "certificate_image_id";
  ALTER TABLE "_credentials_v" DROP COLUMN "version_certificate_image_id";
  ALTER TABLE "home" DROP COLUMN "hero_lede";
  ALTER TABLE "home" DROP COLUMN "bench_heading";
  ALTER TABLE "home" DROP COLUMN "bench_lede";
  ALTER TABLE "home" DROP COLUMN "method_heading";
  ALTER TABLE "home" DROP COLUMN "method_lede";
  ALTER TABLE "home" DROP COLUMN "record_note";
  ALTER TABLE "home" DROP COLUMN "contact_heading";
  ALTER TABLE "_home_v" DROP COLUMN "version_hero_lede";
  ALTER TABLE "_home_v" DROP COLUMN "version_bench_heading";
  ALTER TABLE "_home_v" DROP COLUMN "version_bench_lede";
  ALTER TABLE "_home_v" DROP COLUMN "version_method_heading";
  ALTER TABLE "_home_v" DROP COLUMN "version_method_lede";
  ALTER TABLE "_home_v" DROP COLUMN "version_record_note";
  ALTER TABLE "_home_v" DROP COLUMN "version_contact_heading";
  ALTER TABLE "profile" DROP COLUMN "title";
  ALTER TABLE "_profile_v" DROP COLUMN "version_title";`)
}
