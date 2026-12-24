import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "projects" ADD COLUMN "cv_line" varchar;
  ALTER TABLE "_projects_v" ADD COLUMN "version_cv_line" varchar;
  ALTER TABLE "profile" ADD COLUMN "cv_summary" varchar;
  ALTER TABLE "_profile_v" ADD COLUMN "version_cv_summary" varchar;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "projects" DROP COLUMN "cv_line";
  ALTER TABLE "_projects_v" DROP COLUMN "version_cv_line";
  ALTER TABLE "profile" DROP COLUMN "cv_summary";
  ALTER TABLE "_profile_v" DROP COLUMN "version_cv_summary";`)
}
