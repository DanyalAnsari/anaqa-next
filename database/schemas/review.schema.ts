import {
  boolean,
  check,
  index,
  integer,
  pgTable,
  text,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { user } from "./auth.schema";
import { product } from "./product.schema";
import { shopOrder } from "./order.schema";
import { primaryId, timestamps } from "./_helpers";

// Review

export const review = pgTable(
  "review",
  {
    ...primaryId,
    userId: uuid("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    productId: uuid("product_id")
      .notNull()
      .references(() => product.id, { onDelete: "cascade" }),
    orderId: uuid("order_id").references(() => shopOrder.id, {
      onDelete: "set null",
    }),
    rating: integer("rating").notNull(),
    title: text("title").notNull(),
    comment: text("comment").notNull(),
    isVerifiedPurchase: boolean("is_verified_purchase")
      .notNull()
      .default(false),
    isApproved: boolean("is_approved").notNull().default(false),
    ...timestamps,
  },
  (t) => [
    uniqueIndex("review_user_product_uq").on(t.userId, t.productId),
    index("review_product_created_idx").on(t.productId, t.createdAt),
    check("review_rating_check", sql`rating BETWEEN 1 AND 5`),
  ],
);

export type Review = typeof review.$inferSelect;
export type NewReview = typeof review.$inferInsert;
