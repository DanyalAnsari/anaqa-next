import {
  boolean,
  index,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { user } from "./auth.schema";
import { product } from "./product.schema";
import { sizeEnum } from "./enums";
import { primaryId, tsOpts } from "./_helpers";

export const waitlist = pgTable(
  "waitlist",
  {
    ...primaryId,
    email: text("email").notNull(),
    userId: uuid("user_id").references(() => user.id, {
      onDelete: "set null",
    }),
    productId: uuid("product_id")
      .notNull()
      .references(() => product.id, { onDelete: "cascade" }),
    variantSize: sizeEnum("variant_size").notNull(),
    notified: boolean("notified").notNull().default(false),
    notifiedAt: timestamp("notified_at", tsOpts), // ← withTimezone added
    createdAt: timestamp("created_at", tsOpts).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("waitlist_email_product_size_uq").on(
      t.email,
      t.productId,
      t.variantSize,
    ),
    index("waitlist_product_size_notified_idx").on(
      t.productId,
      t.variantSize,
      t.notified,
    ),
  ],
);

export type Waitlist = typeof waitlist.$inferSelect;
export type NewWaitlist = typeof waitlist.$inferInsert;
