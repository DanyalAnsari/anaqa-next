import {
  boolean,
  index,
  integer,
  numeric,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { user } from "./auth.schema";
import { discountTypeEnum } from "./enums";
import { primaryId, timestamps, tsOpts } from "./_helpers";

// Coupon

export const coupon = pgTable(
  "coupon",
  {
    ...primaryId,
    code: text("code").notNull().unique(),
    description: text("description"),
    discountType: discountTypeEnum("discount_type").notNull(),
    discountValue: numeric("discount_value", {
      precision: 10,
      scale: 2,
    }).notNull(),
    minimumPurchase: numeric("minimum_purchase", { precision: 10, scale: 2 }),
    maximumDiscount: numeric("maximum_discount", { precision: 10, scale: 2 }),
    usageLimit: integer("usage_limit").notNull(),
    usedCount: integer("used_count").notNull().default(0),
    perUserLimit: integer("per_user_limit").notNull().default(1),
    validFrom: timestamp("valid_from", tsOpts).notNull(), // ← withTimezone added
    validUntil: timestamp("valid_until", tsOpts).notNull(), // ← withTimezone added
    isActive: boolean("is_active").notNull().default(true),
    ...timestamps,
  },
  (t) => [
    index("coupon_active_dates_idx").on(t.isActive, t.validFrom, t.validUntil),
  ],
);

export type Coupon = typeof coupon.$inferSelect;
export type NewCoupon = typeof coupon.$inferInsert;

// Coupon Usage

export const couponUsage = pgTable(
  "coupon_usage",
  {
    ...primaryId,
    couponId: uuid("coupon_id")
      .notNull()
      .references(() => coupon.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    usedAt: timestamp("used_at", tsOpts).notNull().defaultNow(), // ← withTimezone added
  },
  (t) => [
    index("coupon_usage_coupon_user_idx").on(t.couponId, t.userId),
    index("coupon_usage_user_idx").on(t.userId),
  ],
);

export type CouponUsage = typeof couponUsage.$inferSelect;
export type NewCouponUsage = typeof couponUsage.$inferInsert;
