ALTER TABLE "cart_item" RENAME COLUMN "product_id" TO "product_variant_id";--> statement-breakpoint
ALTER TABLE "order_item" RENAME COLUMN "product_id" TO "product_variant_id";--> statement-breakpoint
ALTER TABLE "cart_item" DROP CONSTRAINT "cart_item_product_id_product_id_fk";
--> statement-breakpoint
ALTER TABLE "order_item" DROP CONSTRAINT "order_item_product_id_product_id_fk";
--> statement-breakpoint
ALTER TABLE "shop_order" DROP CONSTRAINT "shop_order_user_id_user_id_fk";
--> statement-breakpoint
DROP INDEX "cart_item_cart_product_size_uq";--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN "deleted_at" timestamp (3) with time zone;--> statement-breakpoint
ALTER TABLE "cart_item" ADD CONSTRAINT "cart_item_product_variant_id_product_variant_id_fk" FOREIGN KEY ("product_variant_id") REFERENCES "public"."product_variant"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "order_item" ADD CONSTRAINT "order_item_product_variant_id_product_variant_id_fk" FOREIGN KEY ("product_variant_id") REFERENCES "public"."product_variant"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "shop_order" ADD CONSTRAINT "shop_order_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "waitlist_user_product_size_uq" ON "waitlist" USING btree ("user_id","product_id","variant_size") WHERE user_id IS NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX "cart_item_cart_product_size_uq" ON "cart_item" USING btree ("cart_id","product_variant_id","size");--> statement-breakpoint
ALTER TABLE "review" ADD CONSTRAINT "review_rating_check" CHECK (rating BETWEEN 1 AND 5);