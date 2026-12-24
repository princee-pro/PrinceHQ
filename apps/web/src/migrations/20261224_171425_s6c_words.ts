import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_words_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__words_v_version_status" AS ENUM('draft', 'published');
  ALTER TYPE "public"."enum_rooms_drawing" ADD VALUE 'shelf';
  ALTER TYPE "public"."enum_rooms_drawing" ADD VALUE 'pages';
  ALTER TYPE "public"."enum_rooms_drawing" ADD VALUE 'weight';
  ALTER TYPE "public"."enum_rooms_drawing" ADD VALUE 'turns';
  ALTER TYPE "public"."enum__rooms_v_version_drawing" ADD VALUE 'shelf';
  ALTER TYPE "public"."enum__rooms_v_version_drawing" ADD VALUE 'pages';
  ALTER TYPE "public"."enum__rooms_v_version_drawing" ADD VALUE 'weight';
  ALTER TYPE "public"."enum__rooms_v_version_drawing" ADD VALUE 'turns';
  ALTER TYPE "public"."enum_navigation_items_page" ADD VALUE 'exhibits';
  ALTER TYPE "public"."enum_navigation_items_page" ADD VALUE 'words';
  ALTER TYPE "public"."enum__navigation_v_version_items_page" ADD VALUE 'exhibits';
  ALTER TYPE "public"."enum__navigation_v_version_items_page" ADD VALUE 'words';
  CREATE TABLE "projects_blocks_turns_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"before" varchar,
  	"happened" varchar,
  	"after" varchar
  );
  
  CREATE TABLE "projects_blocks_turns" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "projects_blocks_questions_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"question" varchar,
  	"answer" varchar
  );
  
  CREATE TABLE "projects_blocks_questions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_projects_v_blocks_turns_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"before" varchar,
  	"happened" varchar,
  	"after" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_projects_v_blocks_turns" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_projects_v_blocks_questions_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"question" varchar,
  	"answer" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_projects_v_blocks_questions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "rooms_blocks_turns_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"before" varchar,
  	"happened" varchar,
  	"after" varchar
  );
  
  CREATE TABLE "rooms_blocks_turns" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "rooms_blocks_questions_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"question" varchar,
  	"answer" varchar
  );
  
  CREATE TABLE "rooms_blocks_questions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_rooms_v_blocks_turns_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"before" varchar,
  	"happened" varchar,
  	"after" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_rooms_v_blocks_turns" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_rooms_v_blocks_questions_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"question" varchar,
  	"answer" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_rooms_v_blocks_questions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"heading" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "words_words" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"word" varchar,
  	"also" varchar,
  	"plain" varchar
  );
  
  CREATE TABLE "words" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"_status" "enum_words_status" DEFAULT 'draft',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "_words_v_version_words" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"word" varchar,
  	"also" varchar,
  	"plain" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_words_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version__status" "enum__words_v_version_status" DEFAULT 'draft',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  ALTER TABLE "projects_blocks_turns_items" ADD CONSTRAINT "projects_blocks_turns_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects_blocks_turns"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_blocks_turns" ADD CONSTRAINT "projects_blocks_turns_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_blocks_questions_items" ADD CONSTRAINT "projects_blocks_questions_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects_blocks_questions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_blocks_questions" ADD CONSTRAINT "projects_blocks_questions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_blocks_turns_items" ADD CONSTRAINT "_projects_v_blocks_turns_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_v_blocks_turns"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_blocks_turns" ADD CONSTRAINT "_projects_v_blocks_turns_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_blocks_questions_items" ADD CONSTRAINT "_projects_v_blocks_questions_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_v_blocks_questions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_blocks_questions" ADD CONSTRAINT "_projects_v_blocks_questions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "rooms_blocks_turns_items" ADD CONSTRAINT "rooms_blocks_turns_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."rooms_blocks_turns"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "rooms_blocks_turns" ADD CONSTRAINT "rooms_blocks_turns_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."rooms"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "rooms_blocks_questions_items" ADD CONSTRAINT "rooms_blocks_questions_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."rooms_blocks_questions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "rooms_blocks_questions" ADD CONSTRAINT "rooms_blocks_questions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."rooms"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_rooms_v_blocks_turns_items" ADD CONSTRAINT "_rooms_v_blocks_turns_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_rooms_v_blocks_turns"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_rooms_v_blocks_turns" ADD CONSTRAINT "_rooms_v_blocks_turns_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_rooms_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_rooms_v_blocks_questions_items" ADD CONSTRAINT "_rooms_v_blocks_questions_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_rooms_v_blocks_questions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_rooms_v_blocks_questions" ADD CONSTRAINT "_rooms_v_blocks_questions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_rooms_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "words_words" ADD CONSTRAINT "words_words_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."words"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_words_v_version_words" ADD CONSTRAINT "_words_v_version_words_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_words_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "projects_blocks_turns_items_order_idx" ON "projects_blocks_turns_items" USING btree ("_order");
  CREATE INDEX "projects_blocks_turns_items_parent_id_idx" ON "projects_blocks_turns_items" USING btree ("_parent_id");
  CREATE INDEX "projects_blocks_turns_order_idx" ON "projects_blocks_turns" USING btree ("_order");
  CREATE INDEX "projects_blocks_turns_parent_id_idx" ON "projects_blocks_turns" USING btree ("_parent_id");
  CREATE INDEX "projects_blocks_turns_path_idx" ON "projects_blocks_turns" USING btree ("_path");
  CREATE INDEX "projects_blocks_questions_items_order_idx" ON "projects_blocks_questions_items" USING btree ("_order");
  CREATE INDEX "projects_blocks_questions_items_parent_id_idx" ON "projects_blocks_questions_items" USING btree ("_parent_id");
  CREATE INDEX "projects_blocks_questions_order_idx" ON "projects_blocks_questions" USING btree ("_order");
  CREATE INDEX "projects_blocks_questions_parent_id_idx" ON "projects_blocks_questions" USING btree ("_parent_id");
  CREATE INDEX "projects_blocks_questions_path_idx" ON "projects_blocks_questions" USING btree ("_path");
  CREATE INDEX "_projects_v_blocks_turns_items_order_idx" ON "_projects_v_blocks_turns_items" USING btree ("_order");
  CREATE INDEX "_projects_v_blocks_turns_items_parent_id_idx" ON "_projects_v_blocks_turns_items" USING btree ("_parent_id");
  CREATE INDEX "_projects_v_blocks_turns_order_idx" ON "_projects_v_blocks_turns" USING btree ("_order");
  CREATE INDEX "_projects_v_blocks_turns_parent_id_idx" ON "_projects_v_blocks_turns" USING btree ("_parent_id");
  CREATE INDEX "_projects_v_blocks_turns_path_idx" ON "_projects_v_blocks_turns" USING btree ("_path");
  CREATE INDEX "_projects_v_blocks_questions_items_order_idx" ON "_projects_v_blocks_questions_items" USING btree ("_order");
  CREATE INDEX "_projects_v_blocks_questions_items_parent_id_idx" ON "_projects_v_blocks_questions_items" USING btree ("_parent_id");
  CREATE INDEX "_projects_v_blocks_questions_order_idx" ON "_projects_v_blocks_questions" USING btree ("_order");
  CREATE INDEX "_projects_v_blocks_questions_parent_id_idx" ON "_projects_v_blocks_questions" USING btree ("_parent_id");
  CREATE INDEX "_projects_v_blocks_questions_path_idx" ON "_projects_v_blocks_questions" USING btree ("_path");
  CREATE INDEX "rooms_blocks_turns_items_order_idx" ON "rooms_blocks_turns_items" USING btree ("_order");
  CREATE INDEX "rooms_blocks_turns_items_parent_id_idx" ON "rooms_blocks_turns_items" USING btree ("_parent_id");
  CREATE INDEX "rooms_blocks_turns_order_idx" ON "rooms_blocks_turns" USING btree ("_order");
  CREATE INDEX "rooms_blocks_turns_parent_id_idx" ON "rooms_blocks_turns" USING btree ("_parent_id");
  CREATE INDEX "rooms_blocks_turns_path_idx" ON "rooms_blocks_turns" USING btree ("_path");
  CREATE INDEX "rooms_blocks_questions_items_order_idx" ON "rooms_blocks_questions_items" USING btree ("_order");
  CREATE INDEX "rooms_blocks_questions_items_parent_id_idx" ON "rooms_blocks_questions_items" USING btree ("_parent_id");
  CREATE INDEX "rooms_blocks_questions_order_idx" ON "rooms_blocks_questions" USING btree ("_order");
  CREATE INDEX "rooms_blocks_questions_parent_id_idx" ON "rooms_blocks_questions" USING btree ("_parent_id");
  CREATE INDEX "rooms_blocks_questions_path_idx" ON "rooms_blocks_questions" USING btree ("_path");
  CREATE INDEX "_rooms_v_blocks_turns_items_order_idx" ON "_rooms_v_blocks_turns_items" USING btree ("_order");
  CREATE INDEX "_rooms_v_blocks_turns_items_parent_id_idx" ON "_rooms_v_blocks_turns_items" USING btree ("_parent_id");
  CREATE INDEX "_rooms_v_blocks_turns_order_idx" ON "_rooms_v_blocks_turns" USING btree ("_order");
  CREATE INDEX "_rooms_v_blocks_turns_parent_id_idx" ON "_rooms_v_blocks_turns" USING btree ("_parent_id");
  CREATE INDEX "_rooms_v_blocks_turns_path_idx" ON "_rooms_v_blocks_turns" USING btree ("_path");
  CREATE INDEX "_rooms_v_blocks_questions_items_order_idx" ON "_rooms_v_blocks_questions_items" USING btree ("_order");
  CREATE INDEX "_rooms_v_blocks_questions_items_parent_id_idx" ON "_rooms_v_blocks_questions_items" USING btree ("_parent_id");
  CREATE INDEX "_rooms_v_blocks_questions_order_idx" ON "_rooms_v_blocks_questions" USING btree ("_order");
  CREATE INDEX "_rooms_v_blocks_questions_parent_id_idx" ON "_rooms_v_blocks_questions" USING btree ("_parent_id");
  CREATE INDEX "_rooms_v_blocks_questions_path_idx" ON "_rooms_v_blocks_questions" USING btree ("_path");
  CREATE INDEX "words_words_order_idx" ON "words_words" USING btree ("_order");
  CREATE INDEX "words_words_parent_id_idx" ON "words_words" USING btree ("_parent_id");
  CREATE INDEX "words__status_idx" ON "words" USING btree ("_status");
  CREATE INDEX "_words_v_version_words_order_idx" ON "_words_v_version_words" USING btree ("_order");
  CREATE INDEX "_words_v_version_words_parent_id_idx" ON "_words_v_version_words" USING btree ("_parent_id");
  CREATE INDEX "_words_v_version_version__status_idx" ON "_words_v" USING btree ("version__status");
  CREATE INDEX "_words_v_created_at_idx" ON "_words_v" USING btree ("created_at");
  CREATE INDEX "_words_v_updated_at_idx" ON "_words_v" USING btree ("updated_at");
  CREATE INDEX "_words_v_latest_idx" ON "_words_v" USING btree ("latest");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "projects_blocks_turns_items" CASCADE;
  DROP TABLE "projects_blocks_turns" CASCADE;
  DROP TABLE "projects_blocks_questions_items" CASCADE;
  DROP TABLE "projects_blocks_questions" CASCADE;
  DROP TABLE "_projects_v_blocks_turns_items" CASCADE;
  DROP TABLE "_projects_v_blocks_turns" CASCADE;
  DROP TABLE "_projects_v_blocks_questions_items" CASCADE;
  DROP TABLE "_projects_v_blocks_questions" CASCADE;
  DROP TABLE "rooms_blocks_turns_items" CASCADE;
  DROP TABLE "rooms_blocks_turns" CASCADE;
  DROP TABLE "rooms_blocks_questions_items" CASCADE;
  DROP TABLE "rooms_blocks_questions" CASCADE;
  DROP TABLE "_rooms_v_blocks_turns_items" CASCADE;
  DROP TABLE "_rooms_v_blocks_turns" CASCADE;
  DROP TABLE "_rooms_v_blocks_questions_items" CASCADE;
  DROP TABLE "_rooms_v_blocks_questions" CASCADE;
  DROP TABLE "words_words" CASCADE;
  DROP TABLE "words" CASCADE;
  DROP TABLE "_words_v_version_words" CASCADE;
  DROP TABLE "_words_v" CASCADE;
  ALTER TABLE "rooms" ALTER COLUMN "drawing" SET DATA TYPE text;
  ALTER TABLE "rooms" ALTER COLUMN "drawing" SET DEFAULT 'project'::text;
  DROP TYPE "public"."enum_rooms_drawing";
  CREATE TYPE "public"."enum_rooms_drawing" AS ENUM('project', 'requests', 'quotes', 'chain', 'tries', 'field', 'orders', 'fork', 'memory', 'boundary', 'parts', 'split', 'none');
  ALTER TABLE "rooms" ALTER COLUMN "drawing" SET DEFAULT 'project'::"public"."enum_rooms_drawing";
  ALTER TABLE "rooms" ALTER COLUMN "drawing" SET DATA TYPE "public"."enum_rooms_drawing" USING "drawing"::"public"."enum_rooms_drawing";
  ALTER TABLE "_rooms_v" ALTER COLUMN "version_drawing" SET DATA TYPE text;
  ALTER TABLE "_rooms_v" ALTER COLUMN "version_drawing" SET DEFAULT 'project'::text;
  DROP TYPE "public"."enum__rooms_v_version_drawing";
  CREATE TYPE "public"."enum__rooms_v_version_drawing" AS ENUM('project', 'requests', 'quotes', 'chain', 'tries', 'field', 'orders', 'fork', 'memory', 'boundary', 'parts', 'split', 'none');
  ALTER TABLE "_rooms_v" ALTER COLUMN "version_drawing" SET DEFAULT 'project'::"public"."enum__rooms_v_version_drawing";
  ALTER TABLE "_rooms_v" ALTER COLUMN "version_drawing" SET DATA TYPE "public"."enum__rooms_v_version_drawing" USING "version_drawing"::"public"."enum__rooms_v_version_drawing";
  ALTER TABLE "navigation_items" ALTER COLUMN "page" SET DATA TYPE text;
  DROP TYPE "public"."enum_navigation_items_page";
  CREATE TYPE "public"."enum_navigation_items_page" AS ENUM('projects', 'research', 'experience', 'education', 'skills', 'credentials', 'writing', 'about', 'cv', 'colophon');
  ALTER TABLE "navigation_items" ALTER COLUMN "page" SET DATA TYPE "public"."enum_navigation_items_page" USING "page"::"public"."enum_navigation_items_page";
  ALTER TABLE "_navigation_v_version_items" ALTER COLUMN "page" SET DATA TYPE text;
  DROP TYPE "public"."enum__navigation_v_version_items_page";
  CREATE TYPE "public"."enum__navigation_v_version_items_page" AS ENUM('projects', 'research', 'experience', 'education', 'skills', 'credentials', 'writing', 'about', 'cv', 'colophon');
  ALTER TABLE "_navigation_v_version_items" ALTER COLUMN "page" SET DATA TYPE "public"."enum__navigation_v_version_items_page" USING "page"::"public"."enum__navigation_v_version_items_page";
  DROP TYPE "public"."enum_words_status";
  DROP TYPE "public"."enum__words_v_version_status";`)
}
