import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_projects_climate" AS ENUM('museum', 'axiis', 'fxil', 'princehq');
  CREATE TYPE "public"."enum__projects_v_version_climate" AS ENUM('museum', 'axiis', 'fxil', 'princehq');
  CREATE TABLE "projects_blocks_lineage_stages" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"name" varchar,
  	"superseded" boolean DEFAULT false
  );
  
  CREATE TABLE "projects_blocks_lineage" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_projects_v_blocks_lineage_stages" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"name" varchar,
  	"superseded" boolean DEFAULT false,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_projects_v_blocks_lineage" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "notes_blocks_lineage_stages" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"name" varchar,
  	"superseded" boolean DEFAULT false
  );
  
  CREATE TABLE "notes_blocks_lineage" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_notes_v_blocks_lineage_stages" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"name" varchar,
  	"superseded" boolean DEFAULT false,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_notes_v_blocks_lineage" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  ALTER TABLE "projects" ADD COLUMN "climate" "enum_projects_climate" DEFAULT 'museum';
  ALTER TABLE "_projects_v" ADD COLUMN "version_climate" "enum__projects_v_version_climate" DEFAULT 'museum';
  ALTER TABLE "projects_blocks_lineage_stages" ADD CONSTRAINT "projects_blocks_lineage_stages_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects_blocks_lineage"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_blocks_lineage" ADD CONSTRAINT "projects_blocks_lineage_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_blocks_lineage_stages" ADD CONSTRAINT "_projects_v_blocks_lineage_stages_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_v_blocks_lineage"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_blocks_lineage" ADD CONSTRAINT "_projects_v_blocks_lineage_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "notes_blocks_lineage_stages" ADD CONSTRAINT "notes_blocks_lineage_stages_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."notes_blocks_lineage"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "notes_blocks_lineage" ADD CONSTRAINT "notes_blocks_lineage_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."notes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_notes_v_blocks_lineage_stages" ADD CONSTRAINT "_notes_v_blocks_lineage_stages_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_notes_v_blocks_lineage"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_notes_v_blocks_lineage" ADD CONSTRAINT "_notes_v_blocks_lineage_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_notes_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "projects_blocks_lineage_stages_order_idx" ON "projects_blocks_lineage_stages" USING btree ("_order");
  CREATE INDEX "projects_blocks_lineage_stages_parent_id_idx" ON "projects_blocks_lineage_stages" USING btree ("_parent_id");
  CREATE INDEX "projects_blocks_lineage_order_idx" ON "projects_blocks_lineage" USING btree ("_order");
  CREATE INDEX "projects_blocks_lineage_parent_id_idx" ON "projects_blocks_lineage" USING btree ("_parent_id");
  CREATE INDEX "projects_blocks_lineage_path_idx" ON "projects_blocks_lineage" USING btree ("_path");
  CREATE INDEX "_projects_v_blocks_lineage_stages_order_idx" ON "_projects_v_blocks_lineage_stages" USING btree ("_order");
  CREATE INDEX "_projects_v_blocks_lineage_stages_parent_id_idx" ON "_projects_v_blocks_lineage_stages" USING btree ("_parent_id");
  CREATE INDEX "_projects_v_blocks_lineage_order_idx" ON "_projects_v_blocks_lineage" USING btree ("_order");
  CREATE INDEX "_projects_v_blocks_lineage_parent_id_idx" ON "_projects_v_blocks_lineage" USING btree ("_parent_id");
  CREATE INDEX "_projects_v_blocks_lineage_path_idx" ON "_projects_v_blocks_lineage" USING btree ("_path");
  CREATE INDEX "notes_blocks_lineage_stages_order_idx" ON "notes_blocks_lineage_stages" USING btree ("_order");
  CREATE INDEX "notes_blocks_lineage_stages_parent_id_idx" ON "notes_blocks_lineage_stages" USING btree ("_parent_id");
  CREATE INDEX "notes_blocks_lineage_order_idx" ON "notes_blocks_lineage" USING btree ("_order");
  CREATE INDEX "notes_blocks_lineage_parent_id_idx" ON "notes_blocks_lineage" USING btree ("_parent_id");
  CREATE INDEX "notes_blocks_lineage_path_idx" ON "notes_blocks_lineage" USING btree ("_path");
  CREATE INDEX "_notes_v_blocks_lineage_stages_order_idx" ON "_notes_v_blocks_lineage_stages" USING btree ("_order");
  CREATE INDEX "_notes_v_blocks_lineage_stages_parent_id_idx" ON "_notes_v_blocks_lineage_stages" USING btree ("_parent_id");
  CREATE INDEX "_notes_v_blocks_lineage_order_idx" ON "_notes_v_blocks_lineage" USING btree ("_order");
  CREATE INDEX "_notes_v_blocks_lineage_parent_id_idx" ON "_notes_v_blocks_lineage" USING btree ("_parent_id");
  CREATE INDEX "_notes_v_blocks_lineage_path_idx" ON "_notes_v_blocks_lineage" USING btree ("_path");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "projects_blocks_lineage_stages" CASCADE;
  DROP TABLE "projects_blocks_lineage" CASCADE;
  DROP TABLE "_projects_v_blocks_lineage_stages" CASCADE;
  DROP TABLE "_projects_v_blocks_lineage" CASCADE;
  DROP TABLE "notes_blocks_lineage_stages" CASCADE;
  DROP TABLE "notes_blocks_lineage" CASCADE;
  DROP TABLE "_notes_v_blocks_lineage_stages" CASCADE;
  DROP TABLE "_notes_v_blocks_lineage" CASCADE;
  ALTER TABLE "projects" DROP COLUMN "climate";
  ALTER TABLE "_projects_v" DROP COLUMN "version_climate";
  DROP TYPE "public"."enum_projects_climate";
  DROP TYPE "public"."enum__projects_v_version_climate";`)
}
