import {
  index,
  integer,
  numeric,
  pgTable,
  text,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { user } from "./auth.schema";
import { productVariant } from "./product.schema";
import { sizeEnum } from "./enums";
import { primaryId, timestamps } from "./_helpers";

// Cart

export const cart = pgTable("cart", {
  ...primaryId,
  userId: uuid("user_id")
    .notNull()
    .unique()
    .references(() => user.id, { onDelete: "cascade" }),
  couponCode: text("coupon_code"),
  ...timestamps,
});

export type Cart = typeof cart.$inferSelect;
export type NewCart = typeof cart.$inferInsert;

// Cart Item

export const cartItem = pgTable(
  "cart_item",
  {
    ...primaryId,
    cartId: uuid("cart_id")
      .notNull()
      .references(() => cart.id, { onDelete: "cascade" }),
    productVariantId: uuid("product_variant_id")
      .notNull()
      .references(() => productVariant.id, { onDelete: "cascade" }),
    size: sizeEnum("size").notNull(),
    quantity: integer("quantity").notNull(),
    price: numeric("price", { precision: 12, scale: 2 }).notNull(),
  },
  (t) => [
    index("cart_item_cart_idx").on(t.cartId),
    uniqueIndex("cart_item_cart_product_size_uq").on(
      t.cartId,
      t.productVariantId,
      t.size,
    ),
  ],
);

export type CartItem = typeof cartItem.$inferSelect;
export type NewCartItem = typeof cartItem.$inferInsert;
