import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "wings" ADD COLUMN "work_heading" varchar;
  ALTER TABLE "_wings_v" ADD COLUMN "version_work_heading" varchar;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "wings" DROP COLUMN "work_heading";
  ALTER TABLE "_wings_v" DROP COLUMN "version_work_heading";`)
}
