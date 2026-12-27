import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "site_settings_shares" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"address" varchar,
  	"title" varchar,
  	"sentence" varchar
  );
  
  CREATE TABLE "_site_settings_v_version_shares" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"address" varchar,
  	"title" varchar,
  	"sentence" varchar,
  	"_uuid" varchar
  );
  
  ALTER TABLE "site_settings_shares" ADD CONSTRAINT "site_settings_shares_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_site_settings_v_version_shares" ADD CONSTRAINT "_site_settings_v_version_shares_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_site_settings_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "site_settings_shares_order_idx" ON "site_settings_shares" USING btree ("_order");
  CREATE INDEX "site_settings_shares_parent_id_idx" ON "site_settings_shares" USING btree ("_parent_id");
  CREATE INDEX "_site_settings_v_version_shares_order_idx" ON "_site_settings_v_version_shares" USING btree ("_order");
  CREATE INDEX "_site_settings_v_version_shares_parent_id_idx" ON "_site_settings_v_version_shares" USING btree ("_parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "site_settings_shares" CASCADE;
  DROP TABLE "_site_settings_v_version_shares" CASCADE;`)
}
