import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_skills_kind" AS ENUM('skill', 'tool');
  CREATE TYPE "public"."enum__skills_v_version_kind" AS ENUM('skill', 'tool');
  ALTER TYPE "public"."enum_education_record_status" ADD VALUE 'attended';
  ALTER TABLE "skills" ADD COLUMN "kind" "enum_skills_kind" DEFAULT 'skill';
  ALTER TABLE "_skills_v" ADD COLUMN "version_kind" "enum__skills_v_version_kind" DEFAULT 'skill';
  ALTER TABLE "projects" ADD COLUMN "order" numeric;
  ALTER TABLE "_projects_v" ADD COLUMN "version_order" numeric;
  ALTER TABLE "education" ADD COLUMN "order" numeric;
  ALTER TABLE "_education_v" ADD COLUMN "version_order" numeric;
  ALTER TABLE "experience" ADD COLUMN "order" numeric;
  ALTER TABLE "_experience_v" ADD COLUMN "version_order" numeric;
  ALTER TABLE "inquiries" ADD COLUMN "handled" boolean DEFAULT false;
  CREATE INDEX "projects_order_idx" ON "projects" USING btree ("order");
  CREATE INDEX "_projects_v_version_version_order_idx" ON "_projects_v" USING btree ("version_order");
  CREATE INDEX "education_order_idx" ON "education" USING btree ("order");
  CREATE INDEX "_education_v_version_version_order_idx" ON "_education_v" USING btree ("version_order");
  CREATE INDEX "experience_order_idx" ON "experience" USING btree ("order");
  CREATE INDEX "_experience_v_version_version_order_idx" ON "_experience_v" USING btree ("version_order");
  CREATE INDEX "inquiries_handled_idx" ON "inquiries" USING btree ("handled");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "education" ALTER COLUMN "status" SET DATA TYPE text;
  ALTER TABLE "education" ALTER COLUMN "status" SET DEFAULT 'in-progress'::text;
  ALTER TABLE "_education_v" ALTER COLUMN "version_status" SET DATA TYPE text;
  ALTER TABLE "_education_v" ALTER COLUMN "version_status" SET DEFAULT 'in-progress'::text;
  DROP TYPE "public"."enum_education_record_status";
  CREATE TYPE "public"."enum_education_record_status" AS ENUM('in-progress', 'coursework-completed', 'graduated', 'discontinued');
  ALTER TABLE "education" ALTER COLUMN "status" SET DEFAULT 'in-progress'::"public"."enum_education_record_status";
  ALTER TABLE "education" ALTER COLUMN "status" SET DATA TYPE "public"."enum_education_record_status" USING "status"::"public"."enum_education_record_status";
  ALTER TABLE "_education_v" ALTER COLUMN "version_status" SET DEFAULT 'in-progress'::"public"."enum_education_record_status";
  ALTER TABLE "_education_v" ALTER COLUMN "version_status" SET DATA TYPE "public"."enum_education_record_status" USING "version_status"::"public"."enum_education_record_status";
  DROP INDEX "projects_order_idx";
  DROP INDEX "_projects_v_version_version_order_idx";
  DROP INDEX "education_order_idx";
  DROP INDEX "_education_v_version_version_order_idx";
  DROP INDEX "experience_order_idx";
  DROP INDEX "_experience_v_version_version_order_idx";
  DROP INDEX "inquiries_handled_idx";
  ALTER TABLE "projects" DROP COLUMN "order";
  ALTER TABLE "_projects_v" DROP COLUMN "version_order";
  ALTER TABLE "education" DROP COLUMN "order";
  ALTER TABLE "_education_v" DROP COLUMN "version_order";
  ALTER TABLE "experience" DROP COLUMN "order";
  ALTER TABLE "_experience_v" DROP COLUMN "version_order";
  ALTER TABLE "skills" DROP COLUMN "kind";
  ALTER TABLE "_skills_v" DROP COLUMN "version_kind";
  ALTER TABLE "inquiries" DROP COLUMN "handled";
  DROP TYPE "public"."enum_skills_kind";
  DROP TYPE "public"."enum__skills_v_version_kind";`)
}
