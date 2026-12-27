import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_projects_parts_standing" AS ENUM('runs', 'building', 'design');
  CREATE TYPE "public"."enum_projects_standing" AS ENUM('runs', 'building', 'design');
  CREATE TYPE "public"."enum__projects_v_version_parts_standing" AS ENUM('runs', 'building', 'design');
  CREATE TYPE "public"."enum__projects_v_version_standing" AS ENUM('runs', 'building', 'design');
  ALTER TYPE "public"."enum_home_sections_section" ADD VALUE 'sides';
  ALTER TYPE "public"."enum__home_v_version_sections_section" ADD VALUE 'sides';
  CREATE TABLE "projects_parts" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"standing" "enum_projects_parts_standing" DEFAULT 'building',
  	"text" varchar,
  	"href" varchar
  );
  
  CREATE TABLE "_projects_v_version_parts" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"standing" "enum__projects_v_version_parts_standing" DEFAULT 'building',
  	"text" varchar,
  	"href" varchar,
  	"_uuid" varchar
  );
  
  ALTER TABLE "projects" ADD COLUMN "standing" "enum_projects_standing";
  ALTER TABLE "_projects_v" ADD COLUMN "version_standing" "enum__projects_v_version_standing";
  ALTER TABLE "home" ADD COLUMN "portrait_drawing_id" integer;
  ALTER TABLE "home" ADD COLUMN "sides_heading" varchar;
  ALTER TABLE "home" ADD COLUMN "sides_lede" varchar;
  ALTER TABLE "home" ADD COLUMN "record_heading" varchar;
  ALTER TABLE "_home_v" ADD COLUMN "version_portrait_drawing_id" integer;
  ALTER TABLE "_home_v" ADD COLUMN "version_sides_heading" varchar;
  ALTER TABLE "_home_v" ADD COLUMN "version_sides_lede" varchar;
  ALTER TABLE "_home_v" ADD COLUMN "version_record_heading" varchar;
  ALTER TABLE "projects_parts" ADD CONSTRAINT "projects_parts_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_version_parts" ADD CONSTRAINT "_projects_v_version_parts_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "projects_parts_order_idx" ON "projects_parts" USING btree ("_order");
  CREATE INDEX "projects_parts_parent_id_idx" ON "projects_parts" USING btree ("_parent_id");
  CREATE INDEX "_projects_v_version_parts_order_idx" ON "_projects_v_version_parts" USING btree ("_order");
  CREATE INDEX "_projects_v_version_parts_parent_id_idx" ON "_projects_v_version_parts" USING btree ("_parent_id");
  ALTER TABLE "home" ADD CONSTRAINT "home_portrait_drawing_id_media_id_fk" FOREIGN KEY ("portrait_drawing_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_home_v" ADD CONSTRAINT "_home_v_version_portrait_drawing_id_media_id_fk" FOREIGN KEY ("version_portrait_drawing_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "home_portrait_drawing_idx" ON "home" USING btree ("portrait_drawing_id");
  CREATE INDEX "_home_v_version_version_portrait_drawing_idx" ON "_home_v" USING btree ("version_portrait_drawing_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "projects_parts" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_projects_v_version_parts" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "projects_parts" CASCADE;
  DROP TABLE "_projects_v_version_parts" CASCADE;
  ALTER TABLE "home" DROP CONSTRAINT "home_portrait_drawing_id_media_id_fk";
  
  ALTER TABLE "_home_v" DROP CONSTRAINT "_home_v_version_portrait_drawing_id_media_id_fk";
  
  ALTER TABLE "home_sections" ALTER COLUMN "section" SET DATA TYPE text;
  DROP TYPE "public"."enum_home_sections_section";
  CREATE TYPE "public"."enum_home_sections_section" AS ENUM('hero', 'focus', 'flagships', 'feature', 'capabilities', 'record', 'credentials', 'contact', 'desk', 'axiis', 'fxil', 'bench', 'method', 'tours');
  ALTER TABLE "home_sections" ALTER COLUMN "section" SET DATA TYPE "public"."enum_home_sections_section" USING "section"::"public"."enum_home_sections_section";
  ALTER TABLE "_home_v_version_sections" ALTER COLUMN "section" SET DATA TYPE text;
  DROP TYPE "public"."enum__home_v_version_sections_section";
  CREATE TYPE "public"."enum__home_v_version_sections_section" AS ENUM('hero', 'focus', 'flagships', 'feature', 'capabilities', 'record', 'credentials', 'contact', 'desk', 'axiis', 'fxil', 'bench', 'method', 'tours');
  ALTER TABLE "_home_v_version_sections" ALTER COLUMN "section" SET DATA TYPE "public"."enum__home_v_version_sections_section" USING "section"::"public"."enum__home_v_version_sections_section";
  DROP INDEX "home_portrait_drawing_idx";
  DROP INDEX "_home_v_version_version_portrait_drawing_idx";
  ALTER TABLE "projects" DROP COLUMN "standing";
  ALTER TABLE "_projects_v" DROP COLUMN "version_standing";
  ALTER TABLE "home" DROP COLUMN "portrait_drawing_id";
  ALTER TABLE "home" DROP COLUMN "sides_heading";
  ALTER TABLE "home" DROP COLUMN "sides_lede";
  ALTER TABLE "home" DROP COLUMN "record_heading";
  ALTER TABLE "_home_v" DROP COLUMN "version_portrait_drawing_id";
  ALTER TABLE "_home_v" DROP COLUMN "version_sides_heading";
  ALTER TABLE "_home_v" DROP COLUMN "version_sides_lede";
  ALTER TABLE "_home_v" DROP COLUMN "version_record_heading";
  DROP TYPE "public"."enum_projects_parts_standing";
  DROP TYPE "public"."enum_projects_standing";
  DROP TYPE "public"."enum__projects_v_version_parts_standing";
  DROP TYPE "public"."enum__projects_v_version_standing";`)
}
