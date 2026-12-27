import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TYPE "public"."enum_navigation_items_page" ADD VALUE 'numbers';
  ALTER TYPE "public"."enum__navigation_v_version_items_page" ADD VALUE 'numbers';
  CREATE TABLE "projects_blocks_history_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"was" varchar,
  	"changed" varchar
  );
  
  CREATE TABLE "projects_blocks_history_parts" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"first" numeric,
  	"turns" varchar,
  	"last" numeric
  );
  
  CREATE TABLE "projects_blocks_history" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"basis" varchar,
  	"look" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_projects_v_blocks_history_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"was" varchar,
  	"changed" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_projects_v_blocks_history_parts" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"first" numeric,
  	"turns" varchar,
  	"last" numeric,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_projects_v_blocks_history" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"basis" varchar,
  	"look" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "rooms_blocks_history_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"was" varchar,
  	"changed" varchar
  );
  
  CREATE TABLE "rooms_blocks_history_parts" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"first" numeric,
  	"turns" varchar,
  	"last" numeric
  );
  
  CREATE TABLE "rooms_blocks_history" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"basis" varchar,
  	"look" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_rooms_v_blocks_history_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"was" varchar,
  	"changed" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_rooms_v_blocks_history_parts" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"first" numeric,
  	"turns" varchar,
  	"last" numeric,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_rooms_v_blocks_history" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"basis" varchar,
  	"look" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_history_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"was" varchar,
  	"changed" varchar
  );
  
  CREATE TABLE "pages_blocks_history_parts" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"first" numeric,
  	"turns" varchar,
  	"last" numeric
  );
  
  CREATE TABLE "pages_blocks_history" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"basis" varchar,
  	"look" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_history_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"was" varchar,
  	"changed" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_history_parts" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"first" numeric,
  	"turns" varchar,
  	"last" numeric,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_history" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"basis" varchar,
  	"look" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "wings_uncounted" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"what" varchar,
  	"why" varchar
  );
  
  CREATE TABLE "_wings_v_version_uncounted" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"what" varchar,
  	"why" varchar,
  	"_uuid" varchar
  );
  
  ALTER TABLE "projects_blocks_metrics_items" ADD COLUMN "link" varchar;
  ALTER TABLE "projects_blocks_metrics_items" ADD COLUMN "counted_on" timestamp(3) with time zone;
  ALTER TABLE "_projects_v_blocks_metrics_items" ADD COLUMN "link" varchar;
  ALTER TABLE "_projects_v_blocks_metrics_items" ADD COLUMN "counted_on" timestamp(3) with time zone;
  ALTER TABLE "rooms_blocks_metrics_items" ADD COLUMN "link" varchar;
  ALTER TABLE "rooms_blocks_metrics_items" ADD COLUMN "counted_on" timestamp(3) with time zone;
  ALTER TABLE "_rooms_v_blocks_metrics_items" ADD COLUMN "link" varchar;
  ALTER TABLE "_rooms_v_blocks_metrics_items" ADD COLUMN "counted_on" timestamp(3) with time zone;
  ALTER TABLE "pages_blocks_metrics_items" ADD COLUMN "link" varchar;
  ALTER TABLE "pages_blocks_metrics_items" ADD COLUMN "counted_on" timestamp(3) with time zone;
  ALTER TABLE "_pages_v_blocks_metrics_items" ADD COLUMN "link" varchar;
  ALTER TABLE "_pages_v_blocks_metrics_items" ADD COLUMN "counted_on" timestamp(3) with time zone;
  ALTER TABLE "notes_blocks_metrics_items" ADD COLUMN "link" varchar;
  ALTER TABLE "notes_blocks_metrics_items" ADD COLUMN "counted_on" timestamp(3) with time zone;
  ALTER TABLE "_notes_v_blocks_metrics_items" ADD COLUMN "link" varchar;
  ALTER TABLE "_notes_v_blocks_metrics_items" ADD COLUMN "counted_on" timestamp(3) with time zone;
  ALTER TABLE "experience_blocks_metrics_items" ADD COLUMN "link" varchar;
  ALTER TABLE "experience_blocks_metrics_items" ADD COLUMN "counted_on" timestamp(3) with time zone;
  ALTER TABLE "_experience_v_blocks_metrics_items" ADD COLUMN "link" varchar;
  ALTER TABLE "_experience_v_blocks_metrics_items" ADD COLUMN "counted_on" timestamp(3) with time zone;
  ALTER TABLE "about_blocks_metrics_items" ADD COLUMN "link" varchar;
  ALTER TABLE "about_blocks_metrics_items" ADD COLUMN "counted_on" timestamp(3) with time zone;
  ALTER TABLE "_about_v_blocks_metrics_items" ADD COLUMN "link" varchar;
  ALTER TABLE "_about_v_blocks_metrics_items" ADD COLUMN "counted_on" timestamp(3) with time zone;
  ALTER TABLE "projects_blocks_history_steps" ADD CONSTRAINT "projects_blocks_history_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects_blocks_history"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_blocks_history_parts" ADD CONSTRAINT "projects_blocks_history_parts_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects_blocks_history"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_blocks_history" ADD CONSTRAINT "projects_blocks_history_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_blocks_history_steps" ADD CONSTRAINT "_projects_v_blocks_history_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_v_blocks_history"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_blocks_history_parts" ADD CONSTRAINT "_projects_v_blocks_history_parts_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_v_blocks_history"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_blocks_history" ADD CONSTRAINT "_projects_v_blocks_history_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "rooms_blocks_history_steps" ADD CONSTRAINT "rooms_blocks_history_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."rooms_blocks_history"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "rooms_blocks_history_parts" ADD CONSTRAINT "rooms_blocks_history_parts_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."rooms_blocks_history"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "rooms_blocks_history" ADD CONSTRAINT "rooms_blocks_history_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."rooms"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_rooms_v_blocks_history_steps" ADD CONSTRAINT "_rooms_v_blocks_history_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_rooms_v_blocks_history"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_rooms_v_blocks_history_parts" ADD CONSTRAINT "_rooms_v_blocks_history_parts_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_rooms_v_blocks_history"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_rooms_v_blocks_history" ADD CONSTRAINT "_rooms_v_blocks_history_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_rooms_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_history_steps" ADD CONSTRAINT "pages_blocks_history_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_history"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_history_parts" ADD CONSTRAINT "pages_blocks_history_parts_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_history"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_history" ADD CONSTRAINT "pages_blocks_history_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_history_steps" ADD CONSTRAINT "_pages_v_blocks_history_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_history"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_history_parts" ADD CONSTRAINT "_pages_v_blocks_history_parts_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_history"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_history" ADD CONSTRAINT "_pages_v_blocks_history_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "wings_uncounted" ADD CONSTRAINT "wings_uncounted_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."wings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_wings_v_version_uncounted" ADD CONSTRAINT "_wings_v_version_uncounted_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_wings_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "projects_blocks_history_steps_order_idx" ON "projects_blocks_history_steps" USING btree ("_order");
  CREATE INDEX "projects_blocks_history_steps_parent_id_idx" ON "projects_blocks_history_steps" USING btree ("_parent_id");
  CREATE INDEX "projects_blocks_history_parts_order_idx" ON "projects_blocks_history_parts" USING btree ("_order");
  CREATE INDEX "projects_blocks_history_parts_parent_id_idx" ON "projects_blocks_history_parts" USING btree ("_parent_id");
  CREATE INDEX "projects_blocks_history_order_idx" ON "projects_blocks_history" USING btree ("_order");
  CREATE INDEX "projects_blocks_history_parent_id_idx" ON "projects_blocks_history" USING btree ("_parent_id");
  CREATE INDEX "projects_blocks_history_path_idx" ON "projects_blocks_history" USING btree ("_path");
  CREATE INDEX "_projects_v_blocks_history_steps_order_idx" ON "_projects_v_blocks_history_steps" USING btree ("_order");
  CREATE INDEX "_projects_v_blocks_history_steps_parent_id_idx" ON "_projects_v_blocks_history_steps" USING btree ("_parent_id");
  CREATE INDEX "_projects_v_blocks_history_parts_order_idx" ON "_projects_v_blocks_history_parts" USING btree ("_order");
  CREATE INDEX "_projects_v_blocks_history_parts_parent_id_idx" ON "_projects_v_blocks_history_parts" USING btree ("_parent_id");
  CREATE INDEX "_projects_v_blocks_history_order_idx" ON "_projects_v_blocks_history" USING btree ("_order");
  CREATE INDEX "_projects_v_blocks_history_parent_id_idx" ON "_projects_v_blocks_history" USING btree ("_parent_id");
  CREATE INDEX "_projects_v_blocks_history_path_idx" ON "_projects_v_blocks_history" USING btree ("_path");
  CREATE INDEX "rooms_blocks_history_steps_order_idx" ON "rooms_blocks_history_steps" USING btree ("_order");
  CREATE INDEX "rooms_blocks_history_steps_parent_id_idx" ON "rooms_blocks_history_steps" USING btree ("_parent_id");
  CREATE INDEX "rooms_blocks_history_parts_order_idx" ON "rooms_blocks_history_parts" USING btree ("_order");
  CREATE INDEX "rooms_blocks_history_parts_parent_id_idx" ON "rooms_blocks_history_parts" USING btree ("_parent_id");
  CREATE INDEX "rooms_blocks_history_order_idx" ON "rooms_blocks_history" USING btree ("_order");
  CREATE INDEX "rooms_blocks_history_parent_id_idx" ON "rooms_blocks_history" USING btree ("_parent_id");
  CREATE INDEX "rooms_blocks_history_path_idx" ON "rooms_blocks_history" USING btree ("_path");
  CREATE INDEX "_rooms_v_blocks_history_steps_order_idx" ON "_rooms_v_blocks_history_steps" USING btree ("_order");
  CREATE INDEX "_rooms_v_blocks_history_steps_parent_id_idx" ON "_rooms_v_blocks_history_steps" USING btree ("_parent_id");
  CREATE INDEX "_rooms_v_blocks_history_parts_order_idx" ON "_rooms_v_blocks_history_parts" USING btree ("_order");
  CREATE INDEX "_rooms_v_blocks_history_parts_parent_id_idx" ON "_rooms_v_blocks_history_parts" USING btree ("_parent_id");
  CREATE INDEX "_rooms_v_blocks_history_order_idx" ON "_rooms_v_blocks_history" USING btree ("_order");
  CREATE INDEX "_rooms_v_blocks_history_parent_id_idx" ON "_rooms_v_blocks_history" USING btree ("_parent_id");
  CREATE INDEX "_rooms_v_blocks_history_path_idx" ON "_rooms_v_blocks_history" USING btree ("_path");
  CREATE INDEX "pages_blocks_history_steps_order_idx" ON "pages_blocks_history_steps" USING btree ("_order");
  CREATE INDEX "pages_blocks_history_steps_parent_id_idx" ON "pages_blocks_history_steps" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_history_parts_order_idx" ON "pages_blocks_history_parts" USING btree ("_order");
  CREATE INDEX "pages_blocks_history_parts_parent_id_idx" ON "pages_blocks_history_parts" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_history_order_idx" ON "pages_blocks_history" USING btree ("_order");
  CREATE INDEX "pages_blocks_history_parent_id_idx" ON "pages_blocks_history" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_history_path_idx" ON "pages_blocks_history" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_history_steps_order_idx" ON "_pages_v_blocks_history_steps" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_history_steps_parent_id_idx" ON "_pages_v_blocks_history_steps" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_history_parts_order_idx" ON "_pages_v_blocks_history_parts" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_history_parts_parent_id_idx" ON "_pages_v_blocks_history_parts" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_history_order_idx" ON "_pages_v_blocks_history" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_history_parent_id_idx" ON "_pages_v_blocks_history" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_history_path_idx" ON "_pages_v_blocks_history" USING btree ("_path");
  CREATE INDEX "wings_uncounted_order_idx" ON "wings_uncounted" USING btree ("_order");
  CREATE INDEX "wings_uncounted_parent_id_idx" ON "wings_uncounted" USING btree ("_parent_id");
  CREATE INDEX "_wings_v_version_uncounted_order_idx" ON "_wings_v_version_uncounted" USING btree ("_order");
  CREATE INDEX "_wings_v_version_uncounted_parent_id_idx" ON "_wings_v_version_uncounted" USING btree ("_parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "projects_blocks_history_steps" CASCADE;
  DROP TABLE "projects_blocks_history_parts" CASCADE;
  DROP TABLE "projects_blocks_history" CASCADE;
  DROP TABLE "_projects_v_blocks_history_steps" CASCADE;
  DROP TABLE "_projects_v_blocks_history_parts" CASCADE;
  DROP TABLE "_projects_v_blocks_history" CASCADE;
  DROP TABLE "rooms_blocks_history_steps" CASCADE;
  DROP TABLE "rooms_blocks_history_parts" CASCADE;
  DROP TABLE "rooms_blocks_history" CASCADE;
  DROP TABLE "_rooms_v_blocks_history_steps" CASCADE;
  DROP TABLE "_rooms_v_blocks_history_parts" CASCADE;
  DROP TABLE "_rooms_v_blocks_history" CASCADE;
  DROP TABLE "pages_blocks_history_steps" CASCADE;
  DROP TABLE "pages_blocks_history_parts" CASCADE;
  DROP TABLE "pages_blocks_history" CASCADE;
  DROP TABLE "_pages_v_blocks_history_steps" CASCADE;
  DROP TABLE "_pages_v_blocks_history_parts" CASCADE;
  DROP TABLE "_pages_v_blocks_history" CASCADE;
  DROP TABLE "wings_uncounted" CASCADE;
  DROP TABLE "_wings_v_version_uncounted" CASCADE;
  ALTER TABLE "navigation_items" ALTER COLUMN "page" SET DATA TYPE text;
  DROP TYPE "public"."enum_navigation_items_page";
  CREATE TYPE "public"."enum_navigation_items_page" AS ENUM('projects', 'research', 'experience', 'education', 'skills', 'credentials', 'writing', 'about', 'cv', 'colophon', 'exhibits', 'words', 'tours');
  ALTER TABLE "navigation_items" ALTER COLUMN "page" SET DATA TYPE "public"."enum_navigation_items_page" USING "page"::"public"."enum_navigation_items_page";
  ALTER TABLE "_navigation_v_version_items" ALTER COLUMN "page" SET DATA TYPE text;
  DROP TYPE "public"."enum__navigation_v_version_items_page";
  CREATE TYPE "public"."enum__navigation_v_version_items_page" AS ENUM('projects', 'research', 'experience', 'education', 'skills', 'credentials', 'writing', 'about', 'cv', 'colophon', 'exhibits', 'words', 'tours');
  ALTER TABLE "_navigation_v_version_items" ALTER COLUMN "page" SET DATA TYPE "public"."enum__navigation_v_version_items_page" USING "page"::"public"."enum__navigation_v_version_items_page";
  ALTER TABLE "projects_blocks_metrics_items" DROP COLUMN "link";
  ALTER TABLE "projects_blocks_metrics_items" DROP COLUMN "counted_on";
  ALTER TABLE "_projects_v_blocks_metrics_items" DROP COLUMN "link";
  ALTER TABLE "_projects_v_blocks_metrics_items" DROP COLUMN "counted_on";
  ALTER TABLE "rooms_blocks_metrics_items" DROP COLUMN "link";
  ALTER TABLE "rooms_blocks_metrics_items" DROP COLUMN "counted_on";
  ALTER TABLE "_rooms_v_blocks_metrics_items" DROP COLUMN "link";
  ALTER TABLE "_rooms_v_blocks_metrics_items" DROP COLUMN "counted_on";
  ALTER TABLE "pages_blocks_metrics_items" DROP COLUMN "link";
  ALTER TABLE "pages_blocks_metrics_items" DROP COLUMN "counted_on";
  ALTER TABLE "_pages_v_blocks_metrics_items" DROP COLUMN "link";
  ALTER TABLE "_pages_v_blocks_metrics_items" DROP COLUMN "counted_on";
  ALTER TABLE "notes_blocks_metrics_items" DROP COLUMN "link";
  ALTER TABLE "notes_blocks_metrics_items" DROP COLUMN "counted_on";
  ALTER TABLE "_notes_v_blocks_metrics_items" DROP COLUMN "link";
  ALTER TABLE "_notes_v_blocks_metrics_items" DROP COLUMN "counted_on";
  ALTER TABLE "experience_blocks_metrics_items" DROP COLUMN "link";
  ALTER TABLE "experience_blocks_metrics_items" DROP COLUMN "counted_on";
  ALTER TABLE "_experience_v_blocks_metrics_items" DROP COLUMN "link";
  ALTER TABLE "_experience_v_blocks_metrics_items" DROP COLUMN "counted_on";
  ALTER TABLE "about_blocks_metrics_items" DROP COLUMN "link";
  ALTER TABLE "about_blocks_metrics_items" DROP COLUMN "counted_on";
  ALTER TABLE "_about_v_blocks_metrics_items" DROP COLUMN "link";
  ALTER TABLE "_about_v_blocks_metrics_items" DROP COLUMN "counted_on";`)
}
