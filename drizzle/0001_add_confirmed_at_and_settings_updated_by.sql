ALTER TABLE "business_settings" ADD COLUMN "updated_by" uuid;--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "confirmed_at" timestamp;--> statement-breakpoint
ALTER TABLE "business_settings" ADD CONSTRAINT "business_settings_updated_by_users_id_fk" FOREIGN KEY ("updated_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;