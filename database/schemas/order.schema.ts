import {
  index,
  integer,
  numeric,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { user } from "./auth.schema";
import { productVariant } from "./product.schema";
import {
  discountTypeEnum,
  paymentMethodEnum,
  paymentStatusEnum,
  orderStatusEnum,
} from "./enums";
import { primaryId, timestamps, tsOpts } from "./_helpers";

// Shop Order

export const shopOrder = pgTable(
  "shop_order",
  {
    ...primaryId,
    orderNumber: text("order_number").notNull().unique(),
    userId: uuid("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "restrict" }),

    // Pricing snapshot
    subtotal: numeric("subtotal", { precision: 12, scale: 2 }).notNull(),
    shipping: numeric("shipping", { precision: 12, scale: 2 }).notNull(),
    discount: numeric("discount", { precision: 12, scale: 2 })
      .notNull()
      .default("0"),
    tax: numeric("tax", { precision: 12, scale: 2 }).notNull().default("0"),
    total: numeric("total", { precision: 12, scale: 2 }).notNull(),

    // Shipping address snapshot
    shippingFullName: text("shipping_full_name").notNull(),
    shippingPhone: text("shipping_phone").notNull(),
    shippingStreet: text("shipping_street").notNull(),
    shippingCity: text("shipping_city").notNull(),
    shippingState: text("shipping_state").notNull(),
    shippingPostalCode: text("shipping_postal_code").notNull(),
    shippingCountry: text("shipping_country").notNull(),
    shippingMethod: text("shipping_method").notNull().default("standard"),

    // Payment
    paymentMethod: paymentMethodEnum("payment_method").notNull(),
    paymentStatus: paymentStatusEnum("payment_status")
      .notNull()
      .default("pending"),
    stripePaymentIntentId: text("stripe_payment_intent_id"),
    paidAt: timestamp("paid_at", tsOpts), // ← withTimezone added

    // Status
    status: orderStatusEnum("status").notNull().default("pending"),

    // Coupon snapshot
    couponCode: text("coupon_code"),
    couponDiscountType: discountTypeEnum("coupon_discount_type"), // ← was text()
    couponDiscountValue: numeric("coupon_discount_value", {
      precision: 10,
      scale: 2,
    }),

    // Notes
    customerNote: text("customer_note"),
    adminNote: text("admin_note"),

    ...timestamps,
  },
  (t) => [
    index("shop_order_user_created_idx").on(t.userId, t.createdAt),
    index("shop_order_status_created_idx").on(t.status, t.createdAt),
    index("shop_order_payment_status_idx").on(t.paymentStatus, t.createdAt),
    index("shop_order_stripe_intent_idx").on(t.stripePaymentIntentId),
  ],
);

export type ShopOrder = typeof shopOrder.$inferSelect;
export type NewShopOrder = typeof shopOrder.$inferInsert;

// Order Item

export const orderItem = pgTable(
  "order_item",
  {
    ...primaryId,
    orderId: uuid("order_id")
      .notNull()
      .references(() => shopOrder.id, { onDelete: "cascade" }),
    productVariantId: uuid("product_variant_id").references(
      () => productVariant.id,
      {
        onDelete: "set null",
      },
    ),
    variantSku: text("variant_sku").notNull(),
    title: text("title").notNull(),
    sizeLabel: text("size_label").notNull(),
    imageUrl: text("image_url"),
    quantity: integer("quantity").notNull(),
    unitPrice: numeric("unit_price", { precision: 12, scale: 2 }).notNull(),
    totalPrice: numeric("total_price", { precision: 12, scale: 2 }).notNull(),
  },
  (t) => [index("order_item_order_idx").on(t.orderId)],
);

export type OrderItem = typeof orderItem.$inferSelect;
export type NewOrderItem = typeof orderItem.$inferInsert;

// Order Status History

export const orderStatusHistory = pgTable(
  "order_status_history",
  {
    ...primaryId,
    orderId: uuid("order_id")
      .notNull()
      .references(() => shopOrder.id, { onDelete: "cascade" }),
    status: orderStatusEnum("status").notNull(),
    note: text("note"),
    occurredAt: timestamp("occurred_at", tsOpts).notNull().defaultNow(), // ← withTimezone added
  },
  (t) => [index("order_status_history_order_idx").on(t.orderId)],
);

export type OrderStatusHistory = typeof orderStatusHistory.$inferSelect;
export type NewOrderStatusHistory = typeof orderStatusHistory.$inferInsert;
