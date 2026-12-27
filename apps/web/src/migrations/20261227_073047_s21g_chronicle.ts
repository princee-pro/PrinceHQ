import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_chronicle_what" AS ENUM('shown', 'changed', 'withdrawn');
  CREATE TABLE "chronicle" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"record" varchar NOT NULL,
  	"title" varchar NOT NULL,
  	"what" "enum_chronicle_what" NOT NULL,
  	"at" timestamp(3) with time zone NOT NULL,
  	"said" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "chronicle_id" integer;
  CREATE INDEX "chronicle_at_idx" ON "chronicle" USING btree ("at");
  CREATE INDEX "chronicle_updated_at_idx" ON "chronicle" USING btree ("updated_at");
  CREATE INDEX "chronicle_created_at_idx" ON "chronicle" USING btree ("created_at");
  CREATE INDEX "record_at_idx" ON "chronicle" USING btree ("record","at");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_chronicle_fk" FOREIGN KEY ("chronicle_id") REFERENCES "public"."chronicle"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_chronicle_id_idx" ON "payload_locked_documents_rels" USING btree ("chronicle_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "chronicle" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "chronicle" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_chronicle_fk";
  
  DROP INDEX "payload_locked_documents_rels_chronicle_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "chronicle_id";
  DROP TYPE "public"."enum_chronicle_what";`)
}
