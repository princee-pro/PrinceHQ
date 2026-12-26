import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "wings" ADD COLUMN "skills_show_first_met" boolean DEFAULT false;
  ALTER TABLE "_wings_v" ADD COLUMN "version_skills_show_first_met" boolean DEFAULT false;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "wings" DROP COLUMN "skills_show_first_met";
  ALTER TABLE "_wings_v" DROP COLUMN "version_skills_show_first_met";`)
}
