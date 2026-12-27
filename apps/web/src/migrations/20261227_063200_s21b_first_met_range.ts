import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "skills" ADD COLUMN "met_until" numeric;
  ALTER TABLE "skills" ADD COLUMN "met_unknown" boolean;
  ALTER TABLE "_skills_v" ADD COLUMN "version_met_until" numeric;
  ALTER TABLE "_skills_v" ADD COLUMN "version_met_unknown" boolean;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "skills" DROP COLUMN "met_until";
  ALTER TABLE "skills" DROP COLUMN "met_unknown";
  ALTER TABLE "_skills_v" DROP COLUMN "version_met_until";
  ALTER TABLE "_skills_v" DROP COLUMN "version_met_unknown";`)
}
