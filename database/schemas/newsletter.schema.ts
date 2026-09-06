import { boolean, pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { primaryId, tsOpts } from "./_helpers";

export const newsletter = pgTable("newsletter", {
  ...primaryId,
  email: text("email").notNull().unique(),
  isActive: boolean("is_active").notNull().default(true),
  subscribedAt: timestamp("subscribed_at", tsOpts).notNull().defaultNow(), // ← updated
  unsubscribedAt: timestamp("unsubscribed_at", tsOpts), // ← withTimezone added
});

export type Newsletter = typeof newsletter.$inferSelect;
export type NewNewsletter = typeof newsletter.$inferInsert;
