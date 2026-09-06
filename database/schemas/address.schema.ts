import {
  boolean,
  index,
  pgTable,
  text,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { user } from "./auth.schema";
import { primaryId, timestamps } from "./_helpers";

export const address = pgTable(
  "address",
  {
    ...primaryId,
    userId: uuid("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    label: text("label").notNull(),
    fullName: text("full_name").notNull(),
    phone: text("phone").notNull(),
    street: text("street").notNull(),
    city: text("city").notNull(),
    state: text("state").notNull(),
    postalCode: text("postal_code").notNull(),
    country: text("country").notNull().default("SA"),
    isDefault: boolean("is_default").notNull().default(false),
    ...timestamps,
  },
  (t) => [
    index("address_user_idx").on(t.userId),
    uniqueIndex("address_one_default_per_user_uq")
      .on(t.userId)
      .where(sql`is_default = true`),
  ],
);

export type Address = typeof address.$inferSelect;
export type NewAddress = typeof address.$inferInsert;
