CREATE TEMP TABLE "cart_keep" ON COMMIT DROP AS
SELECT "id", FIRST_VALUE("id") OVER (
  PARTITION BY "user_id"
  ORDER BY ("shipping_address_id" IS NULL), "created_at" DESC, "id"
) AS "keep_id"
FROM "cart";--> statement-breakpoint
UPDATE "cart_item" SET "cart_id" = "cart_keep"."keep_id"
FROM "cart_keep"
WHERE "cart_item"."cart_id" = "cart_keep"."id" AND "cart_keep"."id" <> "cart_keep"."keep_id";--> statement-breakpoint
DELETE FROM "cart" USING "cart_keep"
WHERE "cart"."id" = "cart_keep"."id" AND "cart_keep"."id" <> "cart_keep"."keep_id";--> statement-breakpoint
CREATE TEMP TABLE "cart_item_keep" ON COMMIT DROP AS
SELECT "cart_id", "product_variant_id",
  (ARRAY_AGG("id" ORDER BY "created_at", "id"))[1] AS "keep_id",
  SUM("quantity")::integer AS "total_quantity"
FROM "cart_item"
GROUP BY "cart_id", "product_variant_id"
HAVING COUNT(*) > 1;--> statement-breakpoint
UPDATE "cart_item" SET "quantity" = "cart_item_keep"."total_quantity"
FROM "cart_item_keep"
WHERE "cart_item"."id" = "cart_item_keep"."keep_id";--> statement-breakpoint
DELETE FROM "cart_item" USING "cart_item_keep"
WHERE "cart_item"."cart_id" = "cart_item_keep"."cart_id"
  AND "cart_item"."product_variant_id" = "cart_item_keep"."product_variant_id"
  AND "cart_item"."id" <> "cart_item_keep"."keep_id";--> statement-breakpoint
ALTER TABLE "order" ALTER COLUMN "zipCode" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "shipping_address" ALTER COLUMN "zipCode" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "cart_item" ADD CONSTRAINT "cart_item_cart_id_product_variant_id_unique" UNIQUE("cart_id","product_variant_id");--> statement-breakpoint
ALTER TABLE "cart" ADD CONSTRAINT "cart_user_id_unique" UNIQUE("user_id");