import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "skills" ADD COLUMN "met_year" numeric;
  ALTER TABLE "skills" ADD COLUMN "met_about" boolean DEFAULT true;
  ALTER TABLE "skills" ADD COLUMN "met_how" varchar;
  ALTER TABLE "_skills_v" ADD COLUMN "version_met_year" numeric;
  ALTER TABLE "_skills_v" ADD COLUMN "version_met_about" boolean DEFAULT true;
  ALTER TABLE "_skills_v" ADD COLUMN "version_met_how" varchar;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "skills" DROP COLUMN "met_year";
  ALTER TABLE "skills" DROP COLUMN "met_about";
  ALTER TABLE "skills" DROP COLUMN "met_how";
  ALTER TABLE "_skills_v" DROP COLUMN "version_met_year";
  ALTER TABLE "_skills_v" DROP COLUMN "version_met_about";
  ALTER TABLE "_skills_v" DROP COLUMN "version_met_how";`)
}
